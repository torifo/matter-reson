package main

import (
	"context"
	"fmt"
	"log"
	"net/http"
	"os"
	"os/signal"
	"syscall"
	"time"

	"github.com/matter-reson/backend/config"
	"github.com/matter-reson/backend/handlers"
	"github.com/matter-reson/backend/middleware"
	"github.com/matter-reson/backend/services"
)

func main() {
	cfg := config.Load()

	db, err := config.NewDB(cfg)
	if err != nil {
		log.Fatalf("failed to connect to database: %v", err)
	}
	defer db.Close()

	// Initialize services / サービスの初期化
	gsiLocationService := services.NewGSILocationService() // 国土地理院 reverse geocoder
	authService := services.NewAuthService(db, cfg.SessionDuration)
	postService := services.NewPostService(db, gsiLocationService.LocationService)
	reactionService := services.NewReactionService(db)
	moderationService := services.NewModerationService(db, nil) // AI client injected via env
	analyticsService := services.NewAnalyticsService(db)
	impressionService := services.NewImpressionService() // in-memory aggregated ad impressions

	// Initialize handlers / ハンドラの初期化
	authHandler := handlers.NewAuthHandler(authService)
	postHandler := handlers.NewPostHandler(postService)
	reactionHandler := handlers.NewReactionHandler(reactionService)
	moderationHandler := handlers.NewModerationHandler(moderationService)
	locationHandler := handlers.NewLocationHandler(gsiLocationService)
	analyticsHandler := handlers.NewAnalyticsHandler(analyticsService)
	impressionHandler := handlers.NewImpressionHandler(impressionService)

	// Auth middleware / 認証ミドルウェア
	authMW := middleware.Auth(authService)

	mux := http.NewServeMux()

	// Auth routes (no auth required for guest/register/login)
	mux.HandleFunc("POST /api/v1/auth/guest", authHandler.CreateGuestSession)
	mux.HandleFunc("POST /api/v1/auth/register", authHandler.RegisterUser)
	mux.HandleFunc("POST /api/v1/auth/login", authHandler.Login)
	mux.Handle("GET /api/v1/auth/session", authMW(http.HandlerFunc(authHandler.GetSession)))

	// Post routes (auth required)
	mux.Handle("POST /api/v1/posts", authMW(http.HandlerFunc(postHandler.CreatePost)))
	mux.Handle("GET /api/v1/posts", authMW(http.HandlerFunc(postHandler.ListPosts)))
	mux.Handle("GET /api/v1/posts/{id}", authMW(http.HandlerFunc(postHandler.GetPost)))
	mux.Handle("PUT /api/v1/posts/{id}", authMW(http.HandlerFunc(postHandler.UpdatePost)))
	mux.Handle("DELETE /api/v1/posts/{id}", authMW(http.HandlerFunc(postHandler.DeletePost)))

	// Reaction routes
	mux.Handle("POST /api/v1/posts/{id}/reactions", authMW(http.HandlerFunc(reactionHandler.AddReaction)))
	mux.Handle("GET /api/v1/posts/{id}/reactions", authMW(http.HandlerFunc(reactionHandler.ListReactions)))
	mux.Handle("DELETE /api/v1/reactions/{id}", authMW(http.HandlerFunc(reactionHandler.DeleteReaction)))

	// Moderation routes
	mux.Handle("POST /api/v1/moderation/queue", authMW(http.HandlerFunc(moderationHandler.SubmitForModeration)))
	mux.Handle("GET /api/v1/moderation/status/{id}", authMW(http.HandlerFunc(moderationHandler.GetModerationStatus)))

	// Location routes
	mux.Handle("POST /api/v1/location/convert", authMW(http.HandlerFunc(locationHandler.ConvertCoordinates)))
	mux.Handle("GET /api/v1/location/municipality/{jis}", authMW(http.HandlerFunc(locationHandler.GetMunicipalityInfo)))

	// Analytics routes
	mux.Handle("GET /api/v1/analytics/aggregated", authMW(http.HandlerFunc(analyticsHandler.GetAggregatedData)))

	// Ad impression logging — Req: 9.6 (no user identity stored)
	mux.Handle("POST /api/v1/ads/impression", authMW(http.HandlerFunc(impressionHandler.RecordImpression)))

	// Apply global middleware: SecurityHeaders + CORS + Logging
	handler := middleware.Logging(
		middleware.CORS(cfg.AllowedOrigins)(
			middleware.SecurityHeaders(cfg.AdNetworkDomains)(mux),
		),
	)

	addr := fmt.Sprintf("%s:%s", cfg.ServerHost, cfg.ServerPort)
	server := &http.Server{
		Addr:         addr,
		Handler:      handler,
		ReadTimeout:  15 * time.Second,
		WriteTimeout: 15 * time.Second,
		IdleTimeout:  60 * time.Second,
	}

	// Graceful shutdown
	go func() {
		log.Printf("Matter-Reson API server listening on %s", addr)
		if err := server.ListenAndServe(); err != nil && err != http.ErrServerClosed {
			log.Fatalf("server error: %v", err)
		}
	}()

	quit := make(chan os.Signal, 1)
	signal.Notify(quit, syscall.SIGINT, syscall.SIGTERM)
	<-quit

	log.Println("Shutting down server...")
	ctx, cancel := context.WithTimeout(context.Background(), 30*time.Second)
	defer cancel()
	if err := server.Shutdown(ctx); err != nil {
		log.Fatalf("forced shutdown: %v", err)
	}
	log.Println("Server stopped")
}
