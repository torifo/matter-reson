package models

import (
	"encoding/json"
	"time"
)

// SecurityLevel represents password complexity tier / パスワード複雑度レベル
type SecurityLevel string

const (
	SecurityLevelLv1 SecurityLevel = "lv1"
	SecurityLevelLv2 SecurityLevel = "lv2"
	SecurityLevelLv3 SecurityLevel = "lv3"
)

// ModerationStatus represents content review state / コンテンツレビュー状態
type ModerationStatus string

const (
	ModerationPending  ModerationStatus = "pending"
	ModerationApproved ModerationStatus = "approved"
	ModerationRejected ModerationStatus = "rejected"
)

// PostCategory represents post classification / 投稿分類
type PostCategory string

const (
	CategorySocialIssue     PostCategory = "social_issue"
	CategoryPersonalConcern PostCategory = "personal_concern"
)

// LocationDetailLevel represents precision of location data / 位置情報の精度レベル
type LocationDetailLevel string

const (
	LocationDetailMunicipality LocationDetailLevel = "municipality"
	LocationDetailDetailed     LocationDetailLevel = "detailed"
)

// ReactionType represents reaction classification / リアクション分類
type ReactionType string

const (
	ReactionPredefined ReactionType = "predefined"
	ReactionCustom     ReactionType = "custom"
)

// TagType represents tag classification / タグ分類
type TagType string

const (
	TagSystem TagType = "system"
	TagCustom TagType = "custom"
)

// User represents a platform user (guest or registered) / プラットフォームユーザー
type User struct {
	UserID        string         `json:"userId"        db:"user_id"`
	UID           string         `json:"uid"           db:"uid"`
	PasswordHash  *string        `json:"-"             db:"password_hash"`
	SecurityLevel *SecurityLevel `json:"securityLevel" db:"security_level"`
	IsGuest       bool           `json:"isGuest"       db:"is_guest"`
	CreatedAt     time.Time      `json:"createdAt"     db:"created_at"`
	LastLogin     time.Time      `json:"lastLogin"     db:"last_login"`
}

// FlaggedRange represents an AI-flagged text range in post content
// AI がフラグを立てた投稿コンテンツ内のテキスト範囲
type FlaggedRange struct {
	StartIndex int    `json:"startIndex"`
	EndIndex   int    `json:"endIndex"`
	Reason     string `json:"reason"`
}

// Post represents user-generated content / ユーザー生成コンテンツ
type Post struct {
	PostID              string               `json:"postId"             db:"post_id"`
	UserID              string               `json:"userId"             db:"user_id"`
	Content             string               `json:"content"            db:"content"`
	Category            PostCategory         `json:"category"           db:"category"`
	LocationJISCode     *string              `json:"locationJisCode"    db:"location_jis_code"`
	LocationStoreName   *string              `json:"locationStoreName"  db:"location_store_name"`
	LocationLatitude    *float64             `json:"locationLatitude"   db:"location_latitude"`
	LocationLongitude   *float64             `json:"locationLongitude"  db:"location_longitude"`
	LocationDetailLevel *LocationDetailLevel `json:"locationDetailLevel" db:"location_detail_level"`
	ModerationStatus    ModerationStatus     `json:"moderationStatus"   db:"moderation_status"`
	FlaggedRanges       []FlaggedRange       `json:"flaggedRanges,omitempty"`
	CreatedAt           time.Time            `json:"createdAt"          db:"created_at"`
	UpdatedAt           time.Time            `json:"updatedAt"          db:"updated_at"`
}

// FlaggedRangesJSON is a helper for scanning JSONB from DB
type FlaggedRangesJSON []FlaggedRange

func (f *FlaggedRangesJSON) Scan(src interface{}) error {
	if src == nil {
		*f = nil
		return nil
	}
	b, ok := src.([]byte)
	if !ok {
		return nil
	}
	return json.Unmarshal(b, f)
}

// Reaction represents a user response to a post / 投稿に対するユーザーの反応
type Reaction struct {
	ReactionID            string           `json:"reactionId"            db:"reaction_id"`
	PostID                string           `json:"postId"                db:"post_id"`
	UserID                string           `json:"userId"                db:"user_id"`
	ReactionType          ReactionType     `json:"reactionType"          db:"reaction_type"`
	CustomReactionContent *string          `json:"customContent,omitempty" db:"custom_reaction_content"`
	ModerationStatus      ModerationStatus `json:"moderationStatus"      db:"moderation_status"`
	CreatedAt             time.Time        `json:"createdAt"             db:"created_at"`
}

// Tag represents a content label / コンテンツラベル
type Tag struct {
	TagID             string           `json:"tagId"             db:"tag_id"`
	TagName           string           `json:"tagName"           db:"tag_name"`
	TagType           TagType          `json:"tagType"           db:"tag_type"`
	ModerationStatus  ModerationStatus `json:"moderationStatus"  db:"moderation_status"`
	CreatedByUserID   *string          `json:"createdByUserId"   db:"created_by_user_id"`
	CreatedAt         time.Time        `json:"createdAt"         db:"created_at"`
}

// Session represents an authentication session / 認証セッション
type Session struct {
	SessionID   string          `json:"sessionId"   db:"session_id"`
	UserID      string          `json:"userId"      db:"user_id"`
	SessionData json.RawMessage `json:"sessionData" db:"session_data"`
	ExpiresAt   time.Time       `json:"expiresAt"   db:"expires_at"`
	CreatedAt   time.Time       `json:"createdAt"   db:"created_at"`
}

// LocationInput is the request structure for location data / 位置データのリクエスト構造
type LocationInput struct {
	Latitude    float64             `json:"latitude"`
	Longitude   float64             `json:"longitude"`
	DetailLevel LocationDetailLevel `json:"detailLevel"`
	StoreName   *string             `json:"storeName,omitempty"`
}

// AggregatedPostData is the response structure for analytics / 分析用レスポンス構造
type AggregatedPostData struct {
	Category    PostCategory `json:"category"`
	JISCode     string       `json:"jisCode"`
	Period      string       `json:"period"`
	PostCount   int          `json:"postCount"`
}
