package services

import (
	"context"
	"database/sql"

	apperrors "github.com/matter-reson/backend/errors"
	"github.com/matter-reson/backend/models"
)

// ReactionService handles reaction operations / リアクションサービス
type ReactionService struct {
	db *sql.DB
}

// NewReactionService creates a new ReactionService
func NewReactionService(db *sql.DB) *ReactionService {
	return &ReactionService{db: db}
}

// AddReactionInput is the request data for adding a reaction
type AddReactionInput struct {
	ReactionType          models.ReactionType `json:"reactionType"`
	CustomReactionContent *string             `json:"customContent,omitempty"`
}

// AddReaction adds a reaction to a post
// Req: 2.6, 2.7, 5.6, 8.1, 8.6, 8.7, 12.5, 12.6
func (s *ReactionService) AddReaction(ctx context.Context, postID, userID string, isGuest bool, input AddReactionInput) (*models.Reaction, error) {
	// Validate custom reaction content requirement
	if input.ReactionType == models.ReactionCustom {
		if input.CustomReactionContent == nil || *input.CustomReactionContent == "" {
			return nil, apperrors.Validation("custom reaction requires content")
		}
	}

	// Determine initial moderation status:
	// predefined reactions are auto-approved; custom reactions go to pending
	// Req: 5.6, 8.7
	moderationStatus := models.ModerationApproved
	if input.ReactionType == models.ReactionCustom {
		moderationStatus = models.ModerationPending
	}

	var reaction models.Reaction
	err := s.db.QueryRowContext(ctx, `
		INSERT INTO reactions (post_id, user_id, reaction_type, custom_reaction_content, moderation_status)
		VALUES ($1, $2, $3, $4, $5)
		RETURNING reaction_id, post_id, user_id, reaction_type, custom_reaction_content, moderation_status, created_at
	`, postID, userID, string(input.ReactionType), input.CustomReactionContent, string(moderationStatus),
	).Scan(
		&reaction.ReactionID, &reaction.PostID, &reaction.UserID,
		&reaction.ReactionType, &reaction.CustomReactionContent,
		&reaction.ModerationStatus, &reaction.CreatedAt,
	)
	if err != nil {
		appErr := apperrors.FromPostgres(err)
		// Unique constraint violation means guest already reacted with this type
		// Req: 2.6
		if appErr.Code == "CONFLICT" {
			return nil, apperrors.Conflict("guest users can only add one reaction per type per post")
		}
		return nil, appErr
	}

	return &reaction, nil
}

// ReactionCount aggregates reaction counts without exposing user IDs
// Req: 8.2, 8.5
type ReactionCount struct {
	ReactionType          string `json:"reactionType"`
	CustomReactionContent string `json:"customContent,omitempty"`
	Count                 int    `json:"count"`
}

// GetReactions returns aggregated reaction counts for a post
// Req: 8.2, 8.5
func (s *ReactionService) GetReactions(ctx context.Context, postID, requestingUserID string) ([]ReactionCount, error) {
	// Return approved reactions (and pending ones only to their creator)
	rows, err := s.db.QueryContext(ctx, `
		SELECT reaction_type, COALESCE(custom_reaction_content, ''), COUNT(*) as cnt
		FROM reactions
		WHERE post_id = $1
		  AND (moderation_status = 'approved' OR user_id = $2)
		GROUP BY reaction_type, custom_reaction_content
		ORDER BY cnt DESC
	`, postID, requestingUserID)
	if err != nil {
		return nil, apperrors.Internal("failed to query reactions")
	}
	defer rows.Close()

	var counts []ReactionCount
	for rows.Next() {
		var rc ReactionCount
		if err := rows.Scan(&rc.ReactionType, &rc.CustomReactionContent, &rc.Count); err != nil {
			return nil, apperrors.Internal("failed to scan reaction count")
		}
		counts = append(counts, rc)
	}
	return counts, rows.Err()
}

// DeleteReaction removes a reaction with ownership validation
// Req: 8.4
func (s *ReactionService) DeleteReaction(ctx context.Context, reactionID, userID string) error {
	res, err := s.db.ExecContext(ctx, `
		DELETE FROM reactions WHERE reaction_id = $1 AND user_id = $2
	`, reactionID, userID)
	if err != nil {
		return apperrors.FromPostgres(err)
	}
	n, _ := res.RowsAffected()
	if n == 0 {
		return apperrors.NotFound("reaction")
	}
	return nil
}
