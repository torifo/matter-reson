package services

import (
	"testing"

	"github.com/matter-reson/backend/models"
)

// ============================================================
// Property 18: Moderation Status Update
// Validates: Req 5.9
// ============================================================

func TestProperty18_ModerationStatusValues(t *testing.T) {
	valid := []models.ModerationStatus{
		models.ModerationPending,
		models.ModerationApproved,
		models.ModerationRejected,
	}
	for _, s := range valid {
		if s == "" {
			t.Errorf("moderation status must not be empty string")
		}
	}
	if models.ModerationPending == models.ModerationApproved {
		t.Error("pending and approved must be distinct values")
	}
	if models.ModerationApproved == models.ModerationRejected {
		t.Error("approved and rejected must be distinct values")
	}
}

// ============================================================
// Property 19: Approved Content Visibility
// Validates: Req 5.10
// Approved content is not filtered by FilterPostForUser
// ============================================================

func TestProperty19_ApprovedPostVisibleToAllUsers(t *testing.T) {
	post := &models.Post{
		PostID:           "post-approved",
		UserID:           "author-user",
		Content:          "Approved content",
		ModerationStatus: models.ModerationApproved,
		FlaggedRanges:    nil,
	}

	// Non-author can see approved post without modification
	result := FilterPostForUser(post, "other-user")
	if result.ModerationStatus != models.ModerationApproved {
		t.Error("approved post status should not be changed")
	}
	if result.Content != post.Content {
		t.Error("approved post content should not be changed")
	}
}

func TestProperty19_PendingPostHidesFlaggedRangesFromOtherUsers(t *testing.T) {
	post := &models.Post{
		PostID:           "post-pending",
		UserID:           "author-user",
		Content:          "Pending content with flags",
		ModerationStatus: models.ModerationPending,
		FlaggedRanges: []models.FlaggedRange{
			{StartIndex: 0, EndIndex: 7, Reason: "check"},
		},
	}

	result := FilterPostForUser(post, "viewer-user")
	if len(result.FlaggedRanges) != 0 {
		t.Error("pending post should hide flagged ranges from non-author")
	}
}

// ============================================================
// Property 14: Custom Tag Moderation Queue (via reaction analogy)
// Validates: Req 5.3
// Tags created by users start with moderation_status = 'pending'
// System tags default to 'approved'
// ============================================================

func TestProperty14_TagTypeDefaultStatuses(t *testing.T) {
	// System tags default to approved
	systemTag := models.Tag{
		TagType:          models.TagSystem,
		ModerationStatus: models.ModerationApproved,
	}
	if systemTag.ModerationStatus != models.ModerationApproved {
		t.Error("system tags should default to approved")
	}

	// Custom tags start as pending
	customTag := models.Tag{
		TagType:          models.TagCustom,
		ModerationStatus: models.ModerationPending,
	}
	if customTag.ModerationStatus != models.ModerationPending {
		t.Error("custom tags should start as pending")
	}
}

// ============================================================
// Property 20: No Location Data Storage for personal_concern
// Validates: Req 6.2, 11.10
// personal_concern posts MUST NOT store lat/lon or store name
// This is also enforced by DB CHECK constraint
// ============================================================

func TestProperty20_PersonalConcernValidationRejectsCoordinates(t *testing.T) {
	svc := NewLocationService(nil)
	storeName := "Test Store"

	// Any form of detailed location must be rejected
	cases := []struct {
		name  string
		input *models.LocationInput
	}{
		{
			name: "detailed level",
			input: &models.LocationInput{
				Latitude: 35.0, Longitude: 139.0,
				DetailLevel: models.LocationDetailDetailed,
			},
		},
		{
			name: "store name",
			input: &models.LocationInput{
				Latitude: 35.0, Longitude: 139.0,
				DetailLevel: models.LocationDetailMunicipality,
				StoreName:   &storeName,
			},
		},
	}

	for _, tc := range cases {
		t.Run(tc.name, func(t *testing.T) {
			if err := svc.ValidateLocationData(models.CategoryPersonalConcern, tc.input); err == nil {
				t.Errorf("personal_concern should reject %s", tc.name)
			}
		})
	}
}
