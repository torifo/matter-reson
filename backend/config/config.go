package config

import (
	"os"
	"strings"
)

// Config holds all application configuration / アプリケーション設定を保持
type Config struct {
	// Database
	DatabaseURL string

	// Server
	ServerPort string
	ServerHost string

	// CORS
	AllowedOrigins []string

	// Session
	SessionDuration int // hours

	// AI Moderation
	AIModerationAPIURL string
	AIModerationAPIKey string

	// Geocoding
	GeocodingAPIURL string
	GeocodingAPIKey string

	// CSP — ad network domains to permit in Content-Security-Policy
	// Space-separated, e.g. "*.googlesyndication.com pagead2.googlesyndication.com"
	AdNetworkDomains []string
}

// Load reads configuration from environment variables / 環境変数から設定を読み込む
func Load() *Config {
	return &Config{
		DatabaseURL:        getEnv("DATABASE_URL", "postgres://localhost:5432/matter_reson?sslmode=disable"),
		ServerPort:         getEnv("SERVER_PORT", "8080"),
		ServerHost:         getEnv("SERVER_HOST", "0.0.0.0"),
		AllowedOrigins:     []string{getEnv("CORS_ORIGIN", "http://localhost:3000")},
		SessionDuration:    168, // 7 days
		AIModerationAPIURL: getEnv("AI_MODERATION_API_URL", ""),
		AIModerationAPIKey: getEnv("AI_MODERATION_API_KEY", ""),
		GeocodingAPIURL:    getEnv("GEOCODING_API_URL", ""),
		GeocodingAPIKey:    getEnv("GEOCODING_API_KEY", ""),
		AdNetworkDomains:   splitEnv("AD_NETWORK_DOMAINS"),
	}
}

// splitEnv parses a space-separated environment variable into a slice.
func splitEnv(key string) []string {
	v := os.Getenv(key)
	if v == "" {
		return nil
	}
	return strings.Fields(v)
}

func getEnv(key, defaultValue string) string {
	if v := os.Getenv(key); v != "" {
		return v
	}
	return defaultValue
}
