package services

import (
	"context"
	"database/sql"
	"encoding/json"
	"fmt"

	apperrors "github.com/matter-reson/backend/errors"
	"github.com/matter-reson/backend/models"
)

// PostService handles post CRUD operations / 投稿CRUDサービス
type PostService struct {
	db              *sql.DB
	locationService *LocationService
}

// NewPostService creates a new PostService
func NewPostService(db *sql.DB, locationService *LocationService) *PostService {
	return &PostService{db: db, locationService: locationService}
}

// CreatePostInput is the request data for post creation
type CreatePostInput struct {
	Content   string               `json:"content"`
	Category  models.PostCategory  `json:"category"`
	Location  *models.LocationInput `json:"location,omitempty"`
}

// ListPostsFilter provides filtering options for post listing
type ListPostsFilter struct {
	Category         *models.PostCategory
	JISCode          *string
	IncludePending   bool   // true for the post author
	UserID           string // used to show pending posts only to their authors
}

// CreatePost creates a new post with location handling
// Req: 5.1, 6.1-6.8, 7.1
func (s *PostService) CreatePost(ctx context.Context, userID string, input CreatePostInput) (*models.Post, error) {
	// Validate location data per category
	if err := s.locationService.ValidateLocationData(input.Category, input.Location); err != nil {
		return nil, err
	}

	var jisCode *string
	var storeName *string
	var lat, lon *float64
	var detailLevel *string

	if input.Location != nil {
		// Convert coordinates to JIS code
		code, err := s.locationService.ConvertToJISCode(ctx, input.Location.Latitude, input.Location.Longitude)
		if err != nil {
			// Non-fatal: store without JIS code rather than failing the post
			code = ""
		}
		if code != "" {
			jisCode = &code
		}

		dl := string(input.Location.DetailLevel)
		detailLevel = &dl

		// Only store precise coordinates for social_issue / detailed
		// Req: 6.2, 6.5, 6.6 — personal_concern cannot store lat/lon (DB constraint also enforces this)
		if input.Category == models.CategorySocialIssue && input.Location.DetailLevel == models.LocationDetailDetailed {
			lat = &input.Location.Latitude
			lon = &input.Location.Longitude
			storeName = input.Location.StoreName
		}
	}

	var post models.Post
	err := s.db.QueryRowContext(ctx, `
		INSERT INTO posts (
			user_id, content, category,
			location_jis_code, location_store_name,
			location_latitude, location_longitude, location_detail_level,
			moderation_status
		) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,'pending')
		RETURNING post_id, user_id, content, category,
			location_jis_code, location_store_name,
			location_latitude, location_longitude, location_detail_level,
			moderation_status, flagged_ranges, created_at, updated_at
	`, userID, input.Content, string(input.Category),
		jisCode, storeName, lat, lon, detailLevel,
	).Scan(
		&post.PostID, &post.UserID, &post.Content, &post.Category,
		&post.LocationJISCode, &post.LocationStoreName,
		&post.LocationLatitude, &post.LocationLongitude, &post.LocationDetailLevel,
		&post.ModerationStatus, (*models.FlaggedRangesJSON)(&post.FlaggedRanges),
		&post.CreatedAt, &post.UpdatedAt,
	)
	if err != nil {
		return nil, apperrors.FromPostgres(err)
	}

	return &post, nil
}

// GetPostByID retrieves a single post
// Req: 7.2, 7.3
func (s *PostService) GetPostByID(ctx context.Context, postID, requestingUserID string) (*models.Post, error) {
	var post models.Post
	var flaggedRaw []byte

	err := s.db.QueryRowContext(ctx, `
		SELECT post_id, user_id, content, category,
			location_jis_code, location_store_name,
			location_latitude, location_longitude, location_detail_level,
			moderation_status, flagged_ranges, created_at, updated_at
		FROM posts WHERE post_id = $1
	`, postID).Scan(
		&post.PostID, &post.UserID, &post.Content, &post.Category,
		&post.LocationJISCode, &post.LocationStoreName,
		&post.LocationLatitude, &post.LocationLongitude, &post.LocationDetailLevel,
		&post.ModerationStatus, &flaggedRaw,
		&post.CreatedAt, &post.UpdatedAt,
	)
	if err == sql.ErrNoRows {
		return nil, apperrors.NotFound("post")
	}
	if err != nil {
		return nil, apperrors.Internal("failed to query post")
	}

	if flaggedRaw != nil {
		json.Unmarshal(flaggedRaw, &post.FlaggedRanges)
	}

	// Only expose flagged ranges and pending status to the post author
	// Req: 5.11, 5.12
	if post.UserID != requestingUserID {
		if post.ModerationStatus == models.ModerationPending {
			// Hide detailed flagged ranges from non-authors
			post.FlaggedRanges = nil
		}
	}

	return &post, nil
}

// GetPosts retrieves posts with optional filtering
// Req: 7.2, 7.3, 7.4
func (s *PostService) GetPosts(ctx context.Context, filter ListPostsFilter) ([]*models.Post, error) {
	query := `
		SELECT post_id, user_id, content, category,
			location_jis_code, location_store_name,
			location_latitude, location_longitude, location_detail_level,
			moderation_status, flagged_ranges, created_at, updated_at
		FROM posts
		WHERE (moderation_status = 'approved' OR user_id = $1)
	`
	args := []interface{}{filter.UserID}
	argN := 2

	if filter.Category != nil {
		query += ` AND category = $` + itoa(argN)
		args = append(args, string(*filter.Category))
		argN++
	}
	if filter.JISCode != nil {
		query += ` AND location_jis_code = $` + itoa(argN)
		args = append(args, *filter.JISCode)
		argN++
	}

	query += ` ORDER BY created_at DESC LIMIT 100`

	rows, err := s.db.QueryContext(ctx, query, args...)
	if err != nil {
		return nil, apperrors.Internal("failed to query posts")
	}
	defer rows.Close()

	var posts []*models.Post
	for rows.Next() {
		var post models.Post
		var flaggedRaw []byte

		if err := rows.Scan(
			&post.PostID, &post.UserID, &post.Content, &post.Category,
			&post.LocationJISCode, &post.LocationStoreName,
			&post.LocationLatitude, &post.LocationLongitude, &post.LocationDetailLevel,
			&post.ModerationStatus, &flaggedRaw,
			&post.CreatedAt, &post.UpdatedAt,
		); err != nil {
			return nil, apperrors.Internal("failed to scan post")
		}

		if flaggedRaw != nil {
			json.Unmarshal(flaggedRaw, &post.FlaggedRanges)
		}

		// Non-authors don't see flagged ranges
		if post.UserID != filter.UserID {
			post.FlaggedRanges = nil
		}

		posts = append(posts, &post)
	}

	return posts, rows.Err()
}

// DeletePost deletes a post with ownership validation
// Req: 7.1
func (s *PostService) DeletePost(ctx context.Context, postID, userID string) error {
	res, err := s.db.ExecContext(ctx, `
		DELETE FROM posts WHERE post_id = $1 AND user_id = $2
	`, postID, userID)
	if err != nil {
		return apperrors.FromPostgres(err)
	}
	n, _ := res.RowsAffected()
	if n == 0 {
		return apperrors.NotFound("post")
	}
	return nil
}

// UpdatePost updates post content with ownership validation
// Req: 7.1
func (s *PostService) UpdatePost(ctx context.Context, postID, userID, content string) (*models.Post, error) {
	var post models.Post
	err := s.db.QueryRowContext(ctx, `
		UPDATE posts SET content = $1, moderation_status = 'pending'
		WHERE post_id = $2 AND user_id = $3
		RETURNING post_id, user_id, content, category,
			location_jis_code, location_store_name,
			location_latitude, location_longitude, location_detail_level,
			moderation_status, flagged_ranges, created_at, updated_at
	`, content, postID, userID).Scan(
		&post.PostID, &post.UserID, &post.Content, &post.Category,
		&post.LocationJISCode, &post.LocationStoreName,
		&post.LocationLatitude, &post.LocationLongitude, &post.LocationDetailLevel,
		&post.ModerationStatus, (*models.FlaggedRangesJSON)(&post.FlaggedRanges),
		&post.CreatedAt, &post.UpdatedAt,
	)
	if err == sql.ErrNoRows {
		return nil, apperrors.NotFound("post")
	}
	if err != nil {
		return nil, apperrors.FromPostgres(err)
	}
	return &post, nil
}

func itoa(n int) string {
	return fmt.Sprintf("%d", n)
}
