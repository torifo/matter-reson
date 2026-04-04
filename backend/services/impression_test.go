// Property 31: Ad Impression Logging Anonymity — Req 9.6
// Validates that the impression service stores NO user-identifying fields.

package services

import (
	"reflect"
	"strings"
	"testing"
)

// ── Property 31 ───────────────────────────────────────────────────────────────

func TestProperty31_ImpressionKeyHasNoUserIdentity(t *testing.T) {
	// The ImpressionKey struct must not contain any user-identifying fields.
	// Req: 9.6 — log aggregated impressions without tracking individual users.
	key := ImpressionKey{}
	keyType := reflect.TypeOf(key)

	forbidden := []string{"userid", "user_id", "sessionid", "session_id", "ip", "address"}
	for i := 0; i < keyType.NumField(); i++ {
		fieldName := strings.ToLower(keyType.Field(i).Name)
		for _, banned := range forbidden {
			if strings.Contains(fieldName, banned) {
				t.Errorf("ImpressionKey must not contain user-identifying field: %s", keyType.Field(i).Name)
			}
		}
	}
}

func TestProperty31_ImpressionCountHasNoUserIdentity(t *testing.T) {
	// ImpressionCount (which embeds ImpressionKey) must also have no user fields.
	count := ImpressionCount{}
	countType := reflect.TypeOf(count)

	forbidden := []string{"userid", "user_id", "sessionid", "session_id", "ip", "address"}
	for i := 0; i < countType.NumField(); i++ {
		fieldName := strings.ToLower(countType.Field(i).Name)
		for _, banned := range forbidden {
			if strings.Contains(fieldName, banned) {
				t.Errorf("ImpressionCount must not contain user-identifying field: %s", countType.Field(i).Name)
			}
		}
	}
}

func TestProperty31_RecordImpressionAggregatesWithoutUserID(t *testing.T) {
	// RecordImpression takes only placement (no user arg) and aggregates counts.
	svc := NewImpressionService()
	svc.RecordImpression("feed_top")
	svc.RecordImpression("feed_top")
	svc.RecordImpression("feed_between")

	counts := svc.GetCounts()

	var feedTopCount int64
	for _, c := range counts {
		if c.Placement == "feed_top" {
			feedTopCount = c.Count
		}
	}
	if feedTopCount != 2 {
		t.Errorf("expected feed_top count=2, got %d", feedTopCount)
	}

	// Verify no user-identifying information is present in any count record
	for _, c := range counts {
		countType := reflect.TypeOf(c)
		forbidden := []string{"userid", "user_id", "sessionid", "session_id", "ip"}
		for i := 0; i < countType.NumField(); i++ {
			fieldName := strings.ToLower(countType.Field(i).Name)
			for _, banned := range forbidden {
				if strings.Contains(fieldName, banned) {
					t.Errorf("impression count record must not have user field: %s", fieldName)
				}
			}
		}
	}
}
