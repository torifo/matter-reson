package handlers

import (
	"encoding/json"
	"net/http"
	"strings"

	apperrors "github.com/matter-reson/backend/errors"
	"github.com/matter-reson/backend/middleware"
	"github.com/matter-reson/backend/services"
)

// LocationHandler handles location endpoints / 位置情報エンドポイントハンドラ
type LocationHandler struct {
	gsiLocationService *services.GSILocationService
}

// NewLocationHandler creates a new LocationHandler
func NewLocationHandler(svc *services.GSILocationService) *LocationHandler {
	return &LocationHandler{gsiLocationService: svc}
}

// ConvertCoordinates handles POST /api/v1/location/convert
// Returns JIS code + municipality name via 国土地理院 API
// Req: 6.3, 6.7, 6.14, 6.15
func (h *LocationHandler) ConvertCoordinates(w http.ResponseWriter, r *http.Request) {
	var req struct {
		Latitude  float64 `json:"latitude"`
		Longitude float64 `json:"longitude"`
	}
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		middleware.WriteError(w, apperrors.Validation("invalid request body"))
		return
	}

	result, err := h.gsiLocationService.ConvertWithName(r.Context(), req.Latitude, req.Longitude)
	if err != nil {
		middleware.WriteError(w, err)
		return
	}
	middleware.WriteJSON(w, http.StatusOK, map[string]string{
		"jisCode":          result.JISCode,
		"municipalityName": result.MunicipalityName,
	})
}

// GetMunicipalityInfo handles GET /api/v1/location/municipality/:jis
// Req: 6.14, 6.15
func (h *LocationHandler) GetMunicipalityInfo(w http.ResponseWriter, r *http.Request) {
	jisCode := strings.TrimPrefix(r.URL.Path, "/api/v1/location/municipality/")

	if !services.IsValidJISCode(jisCode) {
		middleware.WriteError(w, apperrors.Validation("invalid JIS code format (must be 5 digits)"))
		return
	}

	name := services.LookupMunicipalityName(jisCode)
	middleware.WriteJSON(w, http.StatusOK, map[string]string{
		"jisCode":          jisCode,
		"municipalityName": name,
	})
}
