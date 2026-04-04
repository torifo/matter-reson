// impression.go — Task 20.3
// Req: 9.6 — Aggregate ad impression data without tracking individual users.
// No user_id, session_id, or IP is stored; only placement + date bucket counts.

package services

import (
	"sync"
	"time"
)

// ImpressionKey identifies an aggregated bucket — no user identity.
// Req: 9.6
type ImpressionKey struct {
	Placement string // e.g. "feed_top", "feed_between", "post_bottom"
	DateBucket string // YYYY-MM-DD (day granularity only)
}

// ImpressionCount holds the aggregated count for one bucket.
type ImpressionCount struct {
	ImpressionKey
	Count int64
}

// ImpressionService aggregates ad impression events in-memory.
// For production, counts would be flushed periodically to the database.
type ImpressionService struct {
	mu     sync.Mutex
	counts map[ImpressionKey]int64
}

func NewImpressionService() *ImpressionService {
	return &ImpressionService{
		counts: make(map[ImpressionKey]int64),
	}
}

// RecordImpression increments the counter for the given placement on today's date.
// No user identity is accepted or stored — Req: 9.6.
func (s *ImpressionService) RecordImpression(placement string) {
	key := ImpressionKey{
		Placement:  placement,
		DateBucket: time.Now().UTC().Format("2006-01-02"),
	}
	s.mu.Lock()
	s.counts[key]++
	s.mu.Unlock()
}

// GetCounts returns a snapshot of all aggregated impression counts.
func (s *ImpressionService) GetCounts() []ImpressionCount {
	s.mu.Lock()
	defer s.mu.Unlock()

	result := make([]ImpressionCount, 0, len(s.counts))
	for k, v := range s.counts {
		result = append(result, ImpressionCount{ImpressionKey: k, Count: v})
	}
	return result
}
