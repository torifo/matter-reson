package services

import "github.com/matter-reson/backend/models"

// FilterPostForUser applies visibility rules based on who is requesting the post.
// This pure function is extracted from GetPostByID for testability.
// Req: 5.11, 5.12
func FilterPostForUser(post *models.Post, requestingUserID string) *models.Post {
	if post == nil {
		return nil
	}

	// Make a shallow copy so we don't mutate the original
	p := *post

	isAuthor := p.UserID == requestingUserID

	if !isAuthor && p.ModerationStatus == models.ModerationPending {
		// Non-authors cannot see flagged ranges for pending posts — Req: 5.12
		p.FlaggedRanges = nil
	}

	return &p
}
