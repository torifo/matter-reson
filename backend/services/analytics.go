package services

import (
	"context"
	"database/sql"

	apperrors "github.com/matter-reson/backend/errors"
	"github.com/matter-reson/backend/models"
)

// AnalyticsService handles data aggregation / データ集約サービス
type AnalyticsService struct {
	db *sql.DB
}

// NewAnalyticsService creates a new AnalyticsService
func NewAnalyticsService(db *sql.DB) *AnalyticsService {
	return &AnalyticsService{db: db}
}

// AggregateFilter provides filtering for analytics queries
type AggregateFilter struct {
	JISCode  *string
	Category *models.PostCategory
	Period   *string // e.g. "2024-01" for monthly grouping
}

// GetAggregatedData returns post counts grouped by category/location/period
// Req: 7.6, 9.1, 9.2 — no individual user_ids are exposed
func (s *AnalyticsService) GetAggregatedData(ctx context.Context, filter AggregateFilter) ([]models.AggregatedPostData, error) {
	query := `
		SELECT
			category,
			COALESCE(location_jis_code, '') as jis_code,
			TO_CHAR(created_at, 'YYYY-MM') as period,
			COUNT(*) as post_count
		FROM posts
		WHERE moderation_status = 'approved'
	`
	args := []interface{}{}
	argN := 1

	if filter.JISCode != nil {
		query += ` AND location_jis_code = $` + itoa(argN)
		args = append(args, *filter.JISCode)
		argN++
	}
	if filter.Category != nil {
		query += ` AND category = $` + itoa(argN)
		args = append(args, string(*filter.Category))
		argN++
	}
	if filter.Period != nil {
		query += ` AND TO_CHAR(created_at, 'YYYY-MM') = $` + itoa(argN)
		args = append(args, *filter.Period)
		argN++
	}

	query += ` GROUP BY category, location_jis_code, period ORDER BY period DESC, post_count DESC`

	rows, err := s.db.QueryContext(ctx, query, args...)
	if err != nil {
		return nil, apperrors.Internal("failed to query aggregated data")
	}
	defer rows.Close()

	var results []models.AggregatedPostData
	for rows.Next() {
		var d models.AggregatedPostData
		var category string
		if err := rows.Scan(&category, &d.JISCode, &d.Period, &d.PostCount); err != nil {
			return nil, apperrors.Internal("failed to scan aggregated data")
		}
		d.Category = models.PostCategory(category)
		results = append(results, d)
	}
	if err := rows.Err(); err != nil {
		return nil, apperrors.Internal("row iteration error")
	}

	// Ensure nil slice becomes empty array in JSON response
	if results == nil {
		results = []models.AggregatedPostData{}
	}

	return results, nil
}

// ExportAggregatedData is an alias for GetAggregatedData with export context
// Req: 9.2
func (s *AnalyticsService) ExportAggregatedData(ctx context.Context, filter AggregateFilter) ([]models.AggregatedPostData, error) {
	return s.GetAggregatedData(ctx, filter)
}

// ensure sql package reference
var _ *sql.DB
