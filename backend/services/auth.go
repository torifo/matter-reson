package services

import (
	"context"
	"crypto/rand"
	"database/sql"
	"encoding/hex"
	"fmt"
	"time"

	"github.com/google/uuid"
	apperrors "github.com/matter-reson/backend/errors"
	"github.com/matter-reson/backend/models"
	"golang.org/x/crypto/bcrypt"
)

// AuthService handles authentication operations / 認証操作サービス
type AuthService struct {
	db              *sql.DB
	sessionDuration time.Duration
}

// NewAuthService creates a new AuthService
func NewAuthService(db *sql.DB, sessionDurationHours int) *AuthService {
	return &AuthService{
		db:              db,
		sessionDuration: time.Duration(sessionDurationHours) * time.Hour,
	}
}

// CreateGuestSession creates a guest user and session
// Req: 2.1, 2.4
func (s *AuthService) CreateGuestSession(ctx context.Context) (*models.User, *models.Session, error) {
	userID := uuid.New().String()
	uid := generateGuestUID()
	sessionID := generateSessionID()
	expiresAt := time.Now().Add(s.sessionDuration)

	tx, err := s.db.BeginTx(ctx, nil)
	if err != nil {
		return nil, nil, apperrors.Internal("failed to begin transaction")
	}
	defer tx.Rollback()

	// Create guest user
	_, err = tx.ExecContext(ctx, `
		INSERT INTO users (user_id, uid, is_guest, created_at, last_login)
		VALUES ($1, $2, true, NOW(), NOW())
	`, userID, uid)
	if err != nil {
		return nil, nil, apperrors.FromPostgres(err)
	}

	// Create session
	_, err = tx.ExecContext(ctx, `
		INSERT INTO sessions (session_id, user_id, expires_at, created_at)
		VALUES ($1, $2, $3, NOW())
	`, sessionID, userID, expiresAt)
	if err != nil {
		return nil, nil, apperrors.FromPostgres(err)
	}

	if err := tx.Commit(); err != nil {
		return nil, nil, apperrors.Internal("failed to commit transaction")
	}

	user := &models.User{
		UserID:    userID,
		UID:       uid,
		IsGuest:   true,
		CreatedAt: time.Now(),
		LastLogin: time.Now(),
	}
	session := &models.Session{
		SessionID: sessionID,
		UserID:    userID,
		ExpiresAt: expiresAt,
		CreatedAt: time.Now(),
	}

	return user, session, nil
}

// RegisterUser creates a new registered user account
// Req: 3.4, 3.5, 3.6, 4.2, 4.3, 4.4
func (s *AuthService) RegisterUser(ctx context.Context, uid, password string, securityLevel models.SecurityLevel) (*models.User, *models.Session, error) {
	// Check UID uniqueness
	var exists bool
	err := s.db.QueryRowContext(ctx, `SELECT EXISTS(SELECT 1 FROM users WHERE uid = $1)`, uid).Scan(&exists)
	if err != nil {
		return nil, nil, apperrors.Internal("failed to check UID uniqueness")
	}
	if exists {
		return nil, nil, apperrors.Conflict(fmt.Sprintf("UID '%s' is already taken", uid))
	}

	// Hash password
	hash, err := bcrypt.GenerateFromPassword([]byte(password), bcrypt.DefaultCost)
	if err != nil {
		return nil, nil, apperrors.Internal("failed to hash password")
	}
	hashStr := string(hash)

	userID := uuid.New().String()
	sessionID := generateSessionID()
	expiresAt := time.Now().Add(s.sessionDuration)

	tx, err := s.db.BeginTx(ctx, nil)
	if err != nil {
		return nil, nil, apperrors.Internal("failed to begin transaction")
	}
	defer tx.Rollback()

	_, err = tx.ExecContext(ctx, `
		INSERT INTO users (user_id, uid, password_hash, security_level, is_guest, created_at, last_login)
		VALUES ($1, $2, $3, $4, false, NOW(), NOW())
	`, userID, uid, hashStr, string(securityLevel))
	if err != nil {
		return nil, nil, apperrors.FromPostgres(err)
	}

	_, err = tx.ExecContext(ctx, `
		INSERT INTO sessions (session_id, user_id, expires_at, created_at)
		VALUES ($1, $2, $3, NOW())
	`, sessionID, userID, expiresAt)
	if err != nil {
		return nil, nil, apperrors.FromPostgres(err)
	}

	if err := tx.Commit(); err != nil {
		return nil, nil, apperrors.Internal("failed to commit transaction")
	}

	sl := securityLevel
	user := &models.User{
		UserID:        userID,
		UID:           uid,
		SecurityLevel: &sl,
		IsGuest:       false,
		CreatedAt:     time.Now(),
		LastLogin:     time.Now(),
	}
	session := &models.Session{
		SessionID: sessionID,
		UserID:    userID,
		ExpiresAt: expiresAt,
		CreatedAt: time.Now(),
	}

	return user, session, nil
}

// Login authenticates a user and creates a new session
// Req: 2.1, 2.2, 2.3
func (s *AuthService) Login(ctx context.Context, uid, password string) (*models.User, *models.Session, error) {
	var user models.User
	var passwordHash string
	var securityLevel string

	err := s.db.QueryRowContext(ctx, `
		SELECT user_id, uid, password_hash, security_level, is_guest, created_at, last_login
		FROM users WHERE uid = $1 AND is_guest = false
	`, uid).Scan(
		&user.UserID, &user.UID, &passwordHash, &securityLevel,
		&user.IsGuest, &user.CreatedAt, &user.LastLogin,
	)
	if err == sql.ErrNoRows {
		return nil, nil, apperrors.Unauthorized("invalid UID or password")
	}
	if err != nil {
		return nil, nil, apperrors.Internal("failed to query user")
	}

	if err := bcrypt.CompareHashAndPassword([]byte(passwordHash), []byte(password)); err != nil {
		return nil, nil, apperrors.Unauthorized("invalid UID or password")
	}

	sl := models.SecurityLevel(securityLevel)
	user.SecurityLevel = &sl

	// Update last_login
	_, err = s.db.ExecContext(ctx, `UPDATE users SET last_login = NOW() WHERE user_id = $1`, user.UserID)
	if err != nil {
		return nil, nil, apperrors.Internal("failed to update last_login")
	}

	sessionID := generateSessionID()
	expiresAt := time.Now().Add(s.sessionDuration)

	_, err = s.db.ExecContext(ctx, `
		INSERT INTO sessions (session_id, user_id, expires_at, created_at)
		VALUES ($1, $2, $3, NOW())
	`, sessionID, user.UserID, expiresAt)
	if err != nil {
		return nil, nil, apperrors.FromPostgres(err)
	}

	session := &models.Session{
		SessionID: sessionID,
		UserID:    user.UserID,
		ExpiresAt: expiresAt,
		CreatedAt: time.Now(),
	}

	return &user, session, nil
}

// GetSession retrieves and validates a session by ID
// Req: 2.2, 2.3
func (s *AuthService) GetSession(ctx context.Context, sessionID string) (*models.Session, *models.User, error) {
	var session models.Session
	err := s.db.QueryRowContext(ctx, `
		SELECT session_id, user_id, expires_at, created_at
		FROM sessions WHERE session_id = $1
	`, sessionID).Scan(&session.SessionID, &session.UserID, &session.ExpiresAt, &session.CreatedAt)
	if err == sql.ErrNoRows {
		return nil, nil, apperrors.Unauthorized("session not found")
	}
	if err != nil {
		return nil, nil, apperrors.Internal("failed to query session")
	}

	// Check expiration
	if time.Now().After(session.ExpiresAt) {
		// Clean up expired session
		s.db.ExecContext(ctx, `DELETE FROM sessions WHERE session_id = $1`, sessionID)
		return nil, nil, apperrors.Unauthorized("session expired")
	}

	var user models.User
	var securityLevel sql.NullString
	err = s.db.QueryRowContext(ctx, `
		SELECT user_id, uid, security_level, is_guest, created_at, last_login
		FROM users WHERE user_id = $1
	`, session.UserID).Scan(
		&user.UserID, &user.UID, &securityLevel,
		&user.IsGuest, &user.CreatedAt, &user.LastLogin,
	)
	if err != nil {
		return nil, nil, apperrors.Internal("failed to query user for session")
	}

	if securityLevel.Valid {
		sl := models.SecurityLevel(securityLevel.String)
		user.SecurityLevel = &sl
	}

	return &session, &user, nil
}

// CleanupExpiredSessions removes expired sessions from the database
func (s *AuthService) CleanupExpiredSessions(ctx context.Context) error {
	_, err := s.db.ExecContext(ctx, `DELETE FROM sessions WHERE expires_at < NOW()`)
	if err != nil {
		return apperrors.Internal("failed to cleanup expired sessions")
	}
	return nil
}

// generateGuestUID creates a readable guest identifier
func generateGuestUID() string {
	b := make([]byte, 6)
	rand.Read(b)
	return "GUEST_" + hex.EncodeToString(b)[:8]
}

// generateSessionID creates a cryptographically secure session ID
func generateSessionID() string {
	b := make([]byte, 32)
	rand.Read(b)
	return hex.EncodeToString(b)
}
