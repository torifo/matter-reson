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

// ReactionHandler handles reaction endpoints / リアクションエンドポイントハンドラ
type ReactionHandler struct {
	reactionService *services.ReactionService
}

// NewReactionHandler creates a new ReactionHandler
func NewReactionHandler(reactionService *services.ReactionService) *ReactionHandler {
	return &ReactionHandler{reactionService: reactionService}
}

// AddReaction handles POST /api/v1/posts/:id/reactions
// Req: 2.6, 2.7, 5.6, 8.1
func (h *ReactionHandler) AddReaction(w http.ResponseWriter, r *http.Request) {
	// Extract postID from path: /api/v1/posts/{postID}/reactions
	path := strings.TrimPrefix(r.URL.Path, "/api/v1/posts/")
	postID := strings.TrimSuffix(path, "/reactions")

	userID := middleware.GetUserID(r.Context())
	isGuest := middleware.GetIsGuest(r.Context())

	var input services.AddReactionInput
	if err := json.NewDecoder(r.Body).Decode(&input); err != nil {
		middleware.WriteError(w, apperrors.Validation("invalid request body"))
		return
	}

	if input.ReactionType != models.ReactionPredefined && input.ReactionType != models.ReactionCustom {
		middleware.WriteError(w, apperrors.Validation("reactionType must be predefined or custom"))
		return
	}

	reaction, err := h.reactionService.AddReaction(r.Context(), postID, userID, isGuest, input)
	if err != nil {
		middleware.WriteError(w, err)
		return
	}
	middleware.WriteJSON(w, http.StatusCreated, reaction)
}

// ListReactions handles GET /api/v1/posts/:id/reactions
// Req: 8.2, 8.5
func (h *ReactionHandler) ListReactions(w http.ResponseWriter, r *http.Request) {
	path := strings.TrimPrefix(r.URL.Path, "/api/v1/posts/")
	postID := strings.TrimSuffix(path, "/reactions")
	userID := middleware.GetUserID(r.Context())

	counts, err := h.reactionService.GetReactions(r.Context(), postID, userID)
	if err != nil {
		middleware.WriteError(w, err)
		return
	}
	middleware.WriteJSON(w, http.StatusOK, counts)
}

// DeleteReaction handles DELETE /api/v1/reactions/:id
// Req: 8.4
func (h *ReactionHandler) DeleteReaction(w http.ResponseWriter, r *http.Request) {
	reactionID := strings.TrimPrefix(r.URL.Path, "/api/v1/reactions/")
	userID := middleware.GetUserID(r.Context())

	if err := h.reactionService.DeleteReaction(r.Context(), reactionID, userID); err != nil {
		middleware.WriteError(w, err)
		return
	}
	w.WriteHeader(http.StatusNoContent)
}
