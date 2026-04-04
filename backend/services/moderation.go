package services

import (
	"context"
	"database/sql"
	"encoding/json"
	"fmt"

	apperrors "github.com/matter-reson/backend/errors"
	"github.com/matter-reson/backend/models"
)

// AIClient is the interface for the external AI moderation API
// 外部AIモデレーションAPIのインターフェース
type AIClient interface {
	// ReviewContent sends content for AI review and returns flagged ranges
	ReviewContent(ctx context.Context, contentID, content string) ([]models.FlaggedRange, error)
}

// ModerationService handles content review / モデレーションサービス
type ModerationService struct {
	db       *sql.DB
	aiClient AIClient
}

// NewModerationService creates a new ModerationService
func NewModerationService(db *sql.DB, aiClient AIClient) *ModerationService {
	return &ModerationService{db: db, aiClient: aiClient}
}

// SubmitForModeration sends content to the AI moderation queue
// Req: 5.3, 5.6, 5.9, 5.11, 5.12
func (s *ModerationService) SubmitPostForModeration(ctx context.Context, postID, content string) error {
	if s.aiClient == nil {
		// No AI client configured — skip AI moderation
		return nil
	}

	flaggedRanges, err := s.aiClient.ReviewContent(ctx, postID, content)
	if err != nil {
		// Non-fatal: log and continue; human moderators will review
		fmt.Printf("AI moderation error for post %s: %v\n", postID, err)
		return nil
	}

	if len(flaggedRanges) == 0 {
		// No issues found — auto-approve
		_, err = s.db.ExecContext(ctx, `
			UPDATE posts SET moderation_status = 'approved', flagged_ranges = NULL
			WHERE post_id = $1
		`, postID)
		return err
	}

	// Store flagged ranges for wavy underline display
	// Req: 5.11
	rangesJSON, err := json.Marshal(flaggedRanges)
	if err != nil {
		return apperrors.Internal("failed to marshal flagged ranges")
	}

	_, err = s.db.ExecContext(ctx, `
		UPDATE posts SET flagged_ranges = $1
		WHERE post_id = $2
	`, string(rangesJSON), postID)
	if err != nil {
		return apperrors.FromPostgres(err)
	}

	return nil
}

// GetModerationStatus returns the current moderation status of a post
// Req: 5.9
func (s *ModerationService) GetModerationStatus(ctx context.Context, postID string) (models.ModerationStatus, error) {
	var status string
	err := s.db.QueryRowContext(ctx, `
		SELECT moderation_status FROM posts WHERE post_id = $1
	`, postID).Scan(&status)
	if err == sql.ErrNoRows {
		return "", apperrors.NotFound("post")
	}
	if err != nil {
		return "", apperrors.Internal("failed to query moderation status")
	}
	return models.ModerationStatus(status), nil
}

// UpdateModerationStatus updates the moderation status of a post or reaction
// Req: 5.9, 5.10
func (s *ModerationService) UpdatePostModerationStatus(ctx context.Context, postID string, status models.ModerationStatus) error {
	res, err := s.db.ExecContext(ctx, `
		UPDATE posts SET moderation_status = $1 WHERE post_id = $2
	`, string(status), postID)
	if err != nil {
		return apperrors.FromPostgres(err)
	}
	n, _ := res.RowsAffected()
	if n == 0 {
		return apperrors.NotFound("post")
	}
	return nil
}
