package services

import (
	"context"
	"fmt"
	"strings"

	apperrors "github.com/matter-reson/backend/errors"
	"github.com/matter-reson/backend/models"
)

// GeocodingClient is the interface for coordinate-to-JIS conversion
// ジオコーディングクライアントのインターフェース（外部APIを抽象化）
type GeocodingClient interface {
	// CoordinatesToJISCode converts lat/lon to a 5-digit JIS municipality code
	// 緯度経度を5桁JIS市区町村コードに変換
	CoordinatesToJISCode(ctx context.Context, lat, lon float64) (string, error)
}

// LocationService handles geographic data processing / 地理データ処理サービス
type LocationService struct {
	geocodingClient GeocodingClient
}

// NewLocationService creates a new LocationService
func NewLocationService(client GeocodingClient) *LocationService {
	return &LocationService{geocodingClient: client}
}

// ConvertToJISCode converts coordinates to a zero-padded 5-digit JIS code
// Req: 6.3, 6.5, 6.6, 6.7, 14.6, 14.7
func (s *LocationService) ConvertToJISCode(ctx context.Context, lat, lon float64) (string, error) {
	raw, err := s.geocodingClient.CoordinatesToJISCode(ctx, lat, lon)
	if err != nil {
		// Fallback: return empty string rather than hard failing
		// 外部API失敗時はフォールバックとして空文字を返す
		return "", apperrors.Internal(fmt.Sprintf("geocoding failed: %v", err))
	}

	normalized := NormalizeJISCode(raw)
	if !IsValidJISCode(normalized) {
		return "", apperrors.Internal(fmt.Sprintf("invalid JIS code returned: %q", raw))
	}

	return normalized, nil
}

// NormalizeJISCode ensures a JIS code is exactly 5 digits with zero-padding
// Req: 14.6, 14.7
func NormalizeJISCode(code string) string {
	// Remove whitespace
	code = strings.TrimSpace(code)
	// Zero-pad to 5 digits
	if len(code) < 5 {
		code = fmt.Sprintf("%05s", code)
		code = strings.ReplaceAll(code, " ", "0")
	}
	// Truncate if longer than 5
	if len(code) > 5 {
		code = code[:5]
	}
	return code
}

// IsValidJISCode validates the JIS code format (exactly 5 numeric digits)
// Req: 14.6
func IsValidJISCode(code string) bool {
	if len(code) != 5 {
		return false
	}
	for _, c := range code {
		if c < '0' || c > '9' {
			return false
		}
	}
	return true
}

// LookupMunicipalityName returns the municipality name for a 5-digit JIS code.
// Contains major cities; returns empty string for unknown codes.
// Req: 6.14, 6.15
func LookupMunicipalityName(jisCode string) string {
	return municipalityNames[jisCode]
}

// municipalityNames is a static lookup table for major Japanese municipalities.
// Source: 総務省 市区町村コード (subset)
var municipalityNames = map[string]string{
	// 東京都
	"13101": "千代田区", "13102": "中央区", "13103": "港区", "13104": "新宿区",
	"13105": "文京区", "13106": "台東区", "13107": "墨田区", "13108": "江東区",
	"13109": "品川区", "13110": "目黒区", "13111": "大田区", "13112": "世田谷区",
	"13113": "渋谷区", "13114": "中野区", "13115": "杉並区", "13116": "豊島区",
	"13117": "北区", "13118": "荒川区", "13119": "板橋区", "13120": "練馬区",
	"13121": "足立区", "13122": "葛飾区", "13123": "江戸川区",
	// 大阪府
	"27100": "大阪市", "27102": "都島区", "27103": "福島区", "27104": "此花区",
	"27106": "西区", "27107": "港区", "27108": "大正区", "27109": "天王寺区",
	"27111": "浪速区", "27113": "西淀川区", "27114": "淀川区", "27115": "東淀川区",
	"27116": "東成区", "27117": "生野区", "27118": "旭区", "27119": "城東区",
	"27120": "鶴見区", "27121": "阿倍野区", "27122": "住之江区", "27123": "住吉区",
	"27124": "東住吉区", "27125": "平野区", "27126": "西成区",
	// 神奈川県
	"14100": "横浜市", "14101": "鶴見区", "14102": "神奈川区", "14103": "西区",
	"14104": "中区", "14105": "南区", "14106": "保土ケ谷区", "14107": "磯子区",
	"14108": "金沢区", "14109": "港北区", "14110": "戸塚区", "14111": "港南区",
	"14112": "旭区", "14113": "緑区", "14114": "瀬谷区", "14115": "栄区",
	"14116": "泉区", "14117": "青葉区", "14118": "都筑区",
	"14130": "川崎市", "14131": "川崎区", "14132": "幸区", "14133": "中原区",
	"14134": "高津区", "14135": "多摩区", "14136": "宮前区", "14137": "麻生区",
	// 愛知県
	"23100": "名古屋市", "23101": "千種区", "23102": "東区", "23103": "北区",
	"23104": "西区", "23105": "中村区", "23106": "中区", "23107": "昭和区",
	"23108": "瑞穂区", "23109": "熱田区", "23110": "中川区", "23111": "港区",
	"23112": "南区", "23113": "守山区", "23114": "緑区", "23115": "名東区",
	"23116": "天白区",
	// 北海道
	"01100": "札幌市", "01101": "中央区", "01102": "北区", "01103": "東区",
	"01104": "白石区", "01105": "豊平区", "01106": "南区", "01107": "西区",
	"01108": "厚別区", "01109": "手稲区", "01110": "清田区",
	// 宮城県
	"04100": "仙台市", "04101": "青葉区", "04102": "宮城野区", "04103": "若林区",
	"04104": "太白区", "04105": "泉区",
	// 広島県
	"34100": "広島市", "34101": "中区", "34102": "東区", "34103": "南区",
	"34104": "西区", "34105": "安佐南区", "34106": "安佐北区", "34107": "安芸区",
	"34108": "佐伯区",
	// 福岡県
	"40100": "福岡市", "40101": "東区", "40102": "博多区", "40103": "中央区",
	"40104": "南区", "40105": "西区", "40106": "城南区", "40107": "早良区",
	"40130": "北九州市", "40131": "門司区", "40133": "若松区", "40135": "戸畑区",
	"40136": "小倉北区", "40137": "小倉南区", "40139": "八幡東区", "40140": "八幡西区",
	"40141": "折尾区",
	// 京都府
	"26100": "京都市", "26101": "北区", "26102": "上京区", "26103": "左京区",
	"26104": "中京区", "26105": "東山区", "26106": "山科区", "26107": "下京区",
	"26108": "南区", "26109": "右京区", "26110": "西京区", "26111": "伏見区",
}

// ValidateLocationData checks location constraints based on post category
// Req: 6.3, 6.5, 6.6, 6.7, 6.8
func (s *LocationService) ValidateLocationData(category models.PostCategory, input *models.LocationInput) error {
	if input == nil {
		// Location is optional for all categories
		return nil
	}

	switch category {
	case models.CategoryPersonalConcern:
		// personal_concern: only municipality-level allowed, no coordinates/store name
		// Req: 6.8
		if input.DetailLevel == models.LocationDetailDetailed {
			return apperrors.Validation(
				"personal_concern posts can only use municipality-level location",
			)
		}
		if input.StoreName != nil && *input.StoreName != "" {
			return apperrors.Validation(
				"personal_concern posts cannot include store name",
			)
		}

	case models.CategorySocialIssue:
		// social_issue: both municipality and detailed are allowed
		// Req: 6.5, 6.6
		if input.DetailLevel == models.LocationDetailDetailed && (input.StoreName == nil || *input.StoreName == "") {
			return apperrors.Validation(
				"detailed location for social_issue posts requires a store name",
			)
		}
	}

	return nil
}
