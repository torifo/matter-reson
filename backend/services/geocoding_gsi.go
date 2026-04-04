package services

import (
	"context"
	"encoding/json"
	"fmt"
	"net/http"
	"time"
)

// GSIReverseGeocodeResult holds the result of a GSI reverse geocode
type GSIReverseGeocodeResult struct {
	JISCode          string
	MunicipalityName string
}

// gsiGeocodingClient implements GeocodingClient using the 国土地理院 (GSI) reverse geocoder API
// 国土地理院リバースジオコーダーAPI: https://mreversegeocoder.gsi.go.jp
type gsiGeocodingClient struct {
	httpClient *http.Client
	apiBaseURL string
}

// NewGSIGeocodingClient creates a GeocodingClient backed by the 国土地理院 API
func NewGSIGeocodingClient() GeocodingClient {
	return &gsiGeocodingClient{
		httpClient: &http.Client{
			Timeout: 10 * time.Second,
		},
		apiBaseURL: "https://mreversegeocoder.gsi.go.jp",
	}
}

// gsiResponse is the JSON structure returned by the GSI reverse geocoder
// Example: {"results":{"muniCd":"13101","lv01Nm":"千代田区"}}
type gsiResponse struct {
	Results *struct {
		MuniCd string `json:"muniCd"` // 5-digit JIS municipality code
		Lv01Nm string `json:"lv01Nm"` // Municipality name / 市区町村名
	} `json:"results"`
}

// CoordinatesToJISCode implements GeocodingClient
// Req: 6.3, 6.14, 6.15, 14.6, 14.7
func (c *gsiGeocodingClient) CoordinatesToJISCode(ctx context.Context, lat, lon float64) (string, error) {
	result, err := c.reverseGeocode(ctx, lat, lon)
	if err != nil {
		return "", err
	}
	return result.JISCode, nil
}

// reverseGeocode calls the GSI API and returns both JIS code and municipality name
func (c *gsiGeocodingClient) reverseGeocode(ctx context.Context, lat, lon float64) (*GSIReverseGeocodeResult, error) {
	url := fmt.Sprintf(
		"%s/reverse-geocoder/LonLatToAddress?lat=%f&lon=%f",
		c.apiBaseURL, lat, lon,
	)

	req, err := http.NewRequestWithContext(ctx, http.MethodGet, url, nil)
	if err != nil {
		return nil, fmt.Errorf("failed to create GSI request: %w", err)
	}
	req.Header.Set("Accept", "application/json")

	resp, err := c.httpClient.Do(req)
	if err != nil {
		return nil, fmt.Errorf("GSI API request failed: %w", err)
	}
	defer resp.Body.Close()

	if resp.StatusCode != http.StatusOK {
		return nil, fmt.Errorf("GSI API returned status %d", resp.StatusCode)
	}

	var body gsiResponse
	if err := json.NewDecoder(resp.Body).Decode(&body); err != nil {
		return nil, fmt.Errorf("failed to decode GSI response: %w", err)
	}

	if body.Results == nil || body.Results.MuniCd == "" {
		return nil, fmt.Errorf("GSI API returned no results for lat=%f lon=%f", lat, lon)
	}

	// Normalize to exactly 5 zero-padded digits — Req: 14.6, 14.7
	jisCode := NormalizeJISCode(body.Results.MuniCd)

	return &GSIReverseGeocodeResult{
		JISCode:          jisCode,
		MunicipalityName: body.Results.Lv01Nm,
	}, nil
}

// GSILocationService wraps LocationService with municipality name lookup support
type GSILocationService struct {
	*LocationService
	gsiClient *gsiGeocodingClient
}

// NewGSILocationService creates a LocationService with municipality name support
func NewGSILocationService() *GSILocationService {
	client := &gsiGeocodingClient{
		httpClient: &http.Client{Timeout: 10 * time.Second},
		apiBaseURL: "https://mreversegeocoder.gsi.go.jp",
	}
	return &GSILocationService{
		LocationService: NewLocationService(client),
		gsiClient:       client,
	}
}

// ConvertWithName converts coordinates to JIS code and municipality name
func (s *GSILocationService) ConvertWithName(ctx context.Context, lat, lon float64) (*GSIReverseGeocodeResult, error) {
	return s.gsiClient.reverseGeocode(ctx, lat, lon)
}
