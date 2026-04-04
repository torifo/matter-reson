package services

import (
	"strings"
	"testing"

	"github.com/matter-reson/backend/models"
)

// ============================================================
// Property 21: Personal Concern Location Privacy
// Validates: Req 6.3, 6.8, 11.9
// ============================================================

func TestProperty21_PersonalConcernCannotHaveDetailedLocation(t *testing.T) {
	svc := NewLocationService(nil)
	storeName := "Some Store"

	cases := []struct {
		name  string
		input *models.LocationInput
	}{
		{
			name: "detailed level rejected",
			input: &models.LocationInput{
				Latitude: 35.68, Longitude: 139.76,
				DetailLevel: models.LocationDetailDetailed,
			},
		},
		{
			name: "store name rejected",
			input: &models.LocationInput{
				Latitude: 35.68, Longitude: 139.76,
				DetailLevel: models.LocationDetailMunicipality,
				StoreName:   &storeName,
			},
		},
	}

	for _, tc := range cases {
		t.Run(tc.name, func(t *testing.T) {
			err := svc.ValidateLocationData(models.CategoryPersonalConcern, tc.input)
			if err == nil {
				t.Errorf("expected error for personal_concern with %s, got nil", tc.name)
			}
		})
	}
}

func TestProperty21_PersonalConcernMunicipalityLevelIsAccepted(t *testing.T) {
	svc := NewLocationService(nil)
	input := &models.LocationInput{
		Latitude:    35.68,
		Longitude:   139.76,
		DetailLevel: models.LocationDetailMunicipality,
	}
	if err := svc.ValidateLocationData(models.CategoryPersonalConcern, input); err != nil {
		t.Errorf("expected no error for personal_concern municipality-level, got: %v", err)
	}
}

func TestProperty21_PersonalConcernNilLocationIsAccepted(t *testing.T) {
	svc := NewLocationService(nil)
	if err := svc.ValidateLocationData(models.CategoryPersonalConcern, nil); err != nil {
		t.Errorf("expected nil location to be accepted, got: %v", err)
	}
}

// ============================================================
// Property 22: Social Issue Detailed Location Storage
// Validates: Req 6.5, 6.6
// ============================================================

func TestProperty22_SocialIssueAcceptsDetailedLocationWithStoreName(t *testing.T) {
	svc := NewLocationService(nil)
	storeName := "Example Store"
	input := &models.LocationInput{
		Latitude:    35.68,
		Longitude:   139.76,
		DetailLevel: models.LocationDetailDetailed,
		StoreName:   &storeName,
	}
	if err := svc.ValidateLocationData(models.CategorySocialIssue, input); err != nil {
		t.Errorf("expected no error for social_issue detailed location, got: %v", err)
	}
}

func TestProperty22_SocialIssueDetailedLocationRequiresStoreName(t *testing.T) {
	svc := NewLocationService(nil)
	input := &models.LocationInput{
		Latitude:    35.68,
		Longitude:   139.76,
		DetailLevel: models.LocationDetailDetailed,
	}
	if err := svc.ValidateLocationData(models.CategorySocialIssue, input); err == nil {
		t.Error("expected error for social_issue detailed without store name, got nil")
	}
}

// ============================================================
// Property 23: Social Issue Municipality-Only Location Storage
// Validates: Req 6.7
// ============================================================

func TestProperty23_SocialIssueMunicipalityLevelIsAccepted(t *testing.T) {
	svc := NewLocationService(nil)
	input := &models.LocationInput{
		Latitude:    35.68,
		Longitude:   139.76,
		DetailLevel: models.LocationDetailMunicipality,
	}
	if err := svc.ValidateLocationData(models.CategorySocialIssue, input); err != nil {
		t.Errorf("expected no error for social_issue municipality, got: %v", err)
	}
}

// ============================================================
// Property 36: JIS Code Format Consistency
// Validates: Req 14.6, 14.7
// ============================================================

func TestProperty36_NormalizeJISCode_AlwaysProducesFiveDigits(t *testing.T) {
	cases := []struct {
		input    string
		expected string
	}{
		{"13101", "13101"},  // already 5 digits
		{"1310", "01310"},   // 4 digits -> zero-pad
		{"101", "00101"},    // 3 digits -> zero-pad
		{"1", "00001"},      // 1 digit -> zero-pad
		{"131010", "13101"}, // 6 digits -> truncate
		{" 13101 ", "13101"}, // whitespace stripped
	}

	for _, tc := range cases {
		got := NormalizeJISCode(tc.input)
		if got != tc.expected {
			t.Errorf("NormalizeJISCode(%q) = %q, want %q", tc.input, got, tc.expected)
		}
		if len(got) != 5 {
			t.Errorf("NormalizeJISCode(%q) length = %d, want 5", tc.input, len(got))
		}
	}
}

func TestProperty36_IsValidJISCode_OnlyAcceptsFiveNumericDigits(t *testing.T) {
	valid := []string{"13101", "00001", "99999", "01234"}
	for _, c := range valid {
		if !IsValidJISCode(c) {
			t.Errorf("IsValidJISCode(%q) = false, want true", c)
		}
	}

	invalid := []string{"1310", "131010", "1310A", "", "ABCDE", "1 101"}
	for _, c := range invalid {
		if IsValidJISCode(c) {
			t.Errorf("IsValidJISCode(%q) = true, want false", c)
		}
	}
}

func TestProperty36_NormalizeJISCode_OutputAlwaysPassesIsValidJISCode(t *testing.T) {
	// Property: for any numeric input, NormalizeJISCode output is always valid
	inputs := []string{"1", "12", "123", "1234", "12345", "123456", "0", "00000"}
	for _, input := range inputs {
		normalized := NormalizeJISCode(input)
		if !IsValidJISCode(normalized) {
			t.Errorf("NormalizeJISCode(%q) = %q is not valid JIS code", input, normalized)
		}
	}
}

func TestLookupMunicipalityName_KnownCodes(t *testing.T) {
	cases := map[string]string{
		"13101": "千代田区",
		"27100": "大阪市",
		"14100": "横浜市",
	}
	for code, want := range cases {
		if got := LookupMunicipalityName(code); got != want {
			t.Errorf("LookupMunicipalityName(%q) = %q, want %q", code, got, want)
		}
	}
}

func TestLookupMunicipalityName_UnknownCodeReturnsEmpty(t *testing.T) {
	if got := LookupMunicipalityName("99999"); got != "" {
		t.Errorf("expected empty string for unknown JIS code, got %q", got)
	}
}

// helper to check error messages contain a keyword
func containsAny(err error, keywords ...string) bool {
	if err == nil {
		return false
	}
	msg := err.Error()
	for _, kw := range keywords {
		if strings.Contains(msg, kw) {
			return true
		}
	}
	return false
}
