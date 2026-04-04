// impression.go — Task 20.3 handler
// Req: 9.6

package handlers

import (
	"encoding/json"
	"net/http"

	apperrors "github.com/matter-reson/backend/errors"
	"github.com/matter-reson/backend/middleware"
	"github.com/matter-reson/backend/services"
)

type ImpressionHandler struct {
	svc *services.ImpressionService
}

func NewImpressionHandler(svc *services.ImpressionService) *ImpressionHandler {
	return &ImpressionHandler{svc: svc}
}

// RecordImpression handles POST /api/v1/ads/impression
// Accepts only { placement } — no user identity is stored.
func (h *ImpressionHandler) RecordImpression(w http.ResponseWriter, r *http.Request) {
	var req struct {
		Placement string `json:"placement"`
	}
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil || req.Placement == "" {
		middleware.WriteError(w, apperrors.Validation("placement is required"))
		return
	}

	h.svc.RecordImpression(req.Placement)
	w.WriteHeader(http.StatusNoContent)
}
