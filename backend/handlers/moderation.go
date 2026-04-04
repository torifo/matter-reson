package handlers

import (
	"encoding/json"
	"net/http"
	"strings"

	apperrors "github.com/matter-reson/backend/errors"
	"github.com/matter-reson/backend/middleware"
	"github.com/matter-reson/backend/models"
	"github.com/matter-reson/backend/services"
)

// ModerationHandler handles moderation endpoints / モデレーションエンドポイントハンドラ
type ModerationHandler struct {
	moderationService *services.ModerationService
}

// NewModerationHandler creates a new ModerationHandler
func NewModerationHandler(moderationService *services.ModerationService) *ModerationHandler {
	return &ModerationHandler{moderationService: moderationService}
}

// SubmitForModeration handles POST /api/v1/moderation/queue
// Req: 5.3, 5.6, 5.9
func (h *ModerationHandler) SubmitForModeration(w http.ResponseWriter, r *http.Request) {
	var req struct {
		PostID  string `json:"postId"`
		Content string `json:"content"`
	}
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		middleware.WriteError(w, apperrors.Validation("invalid request body"))
		return
	}

	if err := h.moderationService.SubmitPostForModeration(r.Context(), req.PostID, req.Content); err != nil {
		middleware.WriteError(w, err)
		return
	}
	middleware.WriteJSON(w, http.StatusAccepted, map[string]string{"status": "submitted"})
}

// GetModerationStatus handles GET /api/v1/moderation/status/:id
func (h *ModerationHandler) GetModerationStatus(w http.ResponseWriter, r *http.Request) {
	postID := strings.TrimPrefix(r.URL.Path, "/api/v1/moderation/status/")

	status, err := h.moderationService.GetModerationStatus(r.Context(), postID)
	if err != nil {
		middleware.WriteError(w, err)
		return
	}
	middleware.WriteJSON(w, http.StatusOK, map[string]string{"moderationStatus": string(status)})
}

// UpdateModerationStatus handles internal moderation updates (admin use)
func (h *ModerationHandler) UpdateModerationStatus(w http.ResponseWriter, r *http.Request) {
	postID := strings.TrimPrefix(r.URL.Path, "/api/v1/moderation/status/")

	var req struct {
		Status models.ModerationStatus `json:"status"`
	}
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		middleware.WriteError(w, apperrors.Validation("invalid request body"))
		return
	}

	if req.Status != models.ModerationPending && req.Status != models.ModerationApproved && req.Status != models.ModerationRejected {
		middleware.WriteError(w, apperrors.Validation("status must be pending, approved, or rejected"))
		return
	}

	if err := h.moderationService.UpdatePostModerationStatus(r.Context(), postID, req.Status); err != nil {
		middleware.WriteError(w, err)
		return
	}
	middleware.WriteJSON(w, http.StatusOK, map[string]string{"moderationStatus": string(req.Status)})
}
