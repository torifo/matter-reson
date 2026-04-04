package handlers

import (
	"encoding/json"
	"net/http"

	apperrors "github.com/matter-reson/backend/errors"
	"github.com/matter-reson/backend/middleware"
	"github.com/matter-reson/backend/models"
	"github.com/matter-reson/backend/services"
)

// AuthHandler handles authentication endpoints / 認証エンドポイントハンドラ
type AuthHandler struct {
	authService *services.AuthService
}

// NewAuthHandler creates a new AuthHandler
func NewAuthHandler(authService *services.AuthService) *AuthHandler {
	return &AuthHandler{authService: authService}
}

// CreateGuestSession handles POST /api/v1/auth/guest
// Req: 2.1, 2.4
func (h *AuthHandler) CreateGuestSession(w http.ResponseWriter, r *http.Request) {
	user, session, err := h.authService.CreateGuestSession(r.Context())
	if err != nil {
		middleware.WriteError(w, err)
		return
	}
	middleware.WriteJSON(w, http.StatusCreated, map[string]interface{}{
		"user":    user,
		"session": session,
	})
}

// RegisterUser handles POST /api/v1/auth/register
// Req: 3.4, 3.5, 3.6, 4.2, 4.3, 4.4
func (h *AuthHandler) RegisterUser(w http.ResponseWriter, r *http.Request) {
	var req struct {
		UID           string               `json:"uid"`
		Password      string               `json:"password"`
		SecurityLevel models.SecurityLevel `json:"securityLevel"`
	}
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		middleware.WriteError(w, apperrors.Validation("invalid request body"))
		return
	}

	if req.UID == "" || req.Password == "" {
		middleware.WriteError(w, apperrors.Validation("uid and password are required"))
		return
	}

	switch req.SecurityLevel {
	case models.SecurityLevelLv1, models.SecurityLevelLv2, models.SecurityLevelLv3:
		// valid
	default:
		middleware.WriteError(w, apperrors.Validation("securityLevel must be lv1, lv2, or lv3"))
		return
	}

	user, session, err := h.authService.RegisterUser(r.Context(), req.UID, req.Password, req.SecurityLevel)
	if err != nil {
		middleware.WriteError(w, err)
		return
	}
	middleware.WriteJSON(w, http.StatusCreated, map[string]interface{}{
		"user":    user,
		"session": session,
	})
}

// Login handles POST /api/v1/auth/login
// Req: 2.1, 2.2, 2.3
func (h *AuthHandler) Login(w http.ResponseWriter, r *http.Request) {
	var req struct {
		UID      string `json:"uid"`
		Password string `json:"password"`
	}
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		middleware.WriteError(w, apperrors.Validation("invalid request body"))
		return
	}

	user, session, err := h.authService.Login(r.Context(), req.UID, req.Password)
	if err != nil {
		middleware.WriteError(w, err)
		return
	}
	middleware.WriteJSON(w, http.StatusOK, map[string]interface{}{
		"user":    user,
		"session": session,
	})
}

// GetSession handles GET /api/v1/auth/session
// Req: 2.2, 2.3
func (h *AuthHandler) GetSession(w http.ResponseWriter, r *http.Request) {
	userID := middleware.GetUserID(r.Context())
	isGuest := middleware.GetIsGuest(r.Context())

	middleware.WriteJSON(w, http.StatusOK, map[string]interface{}{
		"userId":  userID,
		"isGuest": isGuest,
	})
}
