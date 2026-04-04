package services

import (
	"testing"

	"github.com/matter-reson/backend/models"
)

// ============================================================
// Property 32: Wavy Underline Display for Post Author
// Validates: Req 5.11
// ============================================================

func TestProperty32_PostAuthorSeesFlaggedRanges(t *testing.T) {
	post := &models.Post{
		PostID:           "post-1",
		UserID:           "author-user",
		Content:          "This is inappropriate content.",
		ModerationStatus: models.ModerationPending,
		FlaggedRanges: []models.FlaggedRange{
			{StartIndex: 8, EndIndex: 20, Reason: "inappropriate language"},
		},
	}

	result := FilterPostForUser(post, "author-user") // requesting as author
	if result == nil {
		t.Fatal("expected non-nil result")
	}
	if len(result.FlaggedRanges) == 0 {
		t.Error("author should see flagged ranges, got empty slice")
	}
}

// ============================================================
// Property 33: Flagged Content Hidden from Other Users
// Validates: Req 5.12
// ============================================================

func TestProperty33_NonAuthorCannotSeeFlaggedRangesOnPendingPost(t *testing.T) {
	post := &models.Post{
		PostID:           "post-1",
		UserID:           "author-user",
		Content:          "This is inappropriate content.",
		ModerationStatus: models.ModerationPending,
		FlaggedRanges: []models.FlaggedRange{
			{StartIndex: 8, EndIndex: 20, Reason: "inappropriate language"},
		},
	}

	result := FilterPostForUser(post, "other-user") // requesting as non-author
	if result == nil {
		t.Fatal("expected non-nil result")
	}
	if len(result.FlaggedRanges) != 0 {
		t.Errorf("non-author should not see flagged ranges on pending post, got %d ranges", len(result.FlaggedRanges))
	}
}

func TestProperty33_NonAuthorCanSeeApprovedPostFlaggedRanges(t *testing.T) {
	// If post is approved (no longer pending), flagged ranges may be nil already
	post := &models.Post{
		PostID:           "post-1",
		UserID:           "author-user",
		Content:          "Clean content.",
		ModerationStatus: models.ModerationApproved,
		FlaggedRanges:    nil,
	}

	result := FilterPostForUser(post, "other-user")
	// Approved post with no flagged ranges — no restriction needed
	if result.ModerationStatus != models.ModerationApproved {
		t.Error("expected approved status to be preserved")
	}
}

func TestProperty32_AuthorSeesOwnPendingPost(t *testing.T) {
	post := &models.Post{
		PostID:           "post-1",
		UserID:           "author-user",
		ModerationStatus: models.ModerationPending,
		FlaggedRanges: []models.FlaggedRange{
			{StartIndex: 0, EndIndex: 5, Reason: "test"},
		},
	}

	result := FilterPostForUser(post, "author-user")
	if len(result.FlaggedRanges) == 0 {
		t.Error("author should still see their own pending post's flagged ranges")
	}
}

func TestFilterPostForUser_NilPost(t *testing.T) {
	if result := FilterPostForUser(nil, "any-user"); result != nil {
		t.Error("expected nil for nil input")
	}
}

func TestFilterPostForUser_DoesNotMutateOriginal(t *testing.T) {
	original := &models.Post{
		PostID:           "post-1",
		UserID:           "author-user",
		ModerationStatus: models.ModerationPending,
		FlaggedRanges:    []models.FlaggedRange{{StartIndex: 0, EndIndex: 5, Reason: "test"}},
	}

	// Request as non-author — should hide ranges
	FilterPostForUser(original, "other-user")

	// Original must not be mutated
	if len(original.FlaggedRanges) == 0 {
		t.Error("FilterPostForUser must not mutate the original post")
	}
}
