package handlers

import (
	"net/http"

	"github.com/matter-reson/backend/middleware"
	"github.com/matter-reson/backend/models"
	"github.com/matter-reson/backend/services"
)

// AnalyticsHandler handles analytics endpoints / 分析エンドポイントハンドラ
type AnalyticsHandler struct {
	analyticsService *services.AnalyticsService
}

// NewAnalyticsHandler creates a new AnalyticsHandler
func NewAnalyticsHandler(analyticsService *services.AnalyticsService) *AnalyticsHandler {
	return &AnalyticsHandler{analyticsService: analyticsService}
}

// GetAggregatedData handles GET /api/v1/analytics/aggregated
// Req: 9.1, 9.2 — no user IDs exposed
func (h *AnalyticsHandler) GetAggregatedData(w http.ResponseWriter, r *http.Request) {
	q := r.URL.Query()
	filter := services.AggregateFilter{}

	if jis := q.Get("jisCode"); jis != "" {
		filter.JISCode = &jis
	}
	if cat := q.Get("category"); cat != "" {
		c := models.PostCategory(cat)
		filter.Category = &c
	}
	if period := q.Get("period"); period != "" {
		filter.Period = &period
	}

	data, err := h.analyticsService.GetAggregatedData(r.Context(), filter)
	if err != nil {
		middleware.WriteError(w, err)
		return
	}
	middleware.WriteJSON(w, http.StatusOK, data)
}
