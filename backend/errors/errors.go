package errors

import (
	"fmt"
	"net/http"

	"github.com/lib/pq"
)

// AppError represents a structured application error / 構造化アプリケーションエラー
type AppError struct {
	Code       string `json:"code"`
	Message    string `json:"message"`
	StatusCode int    `json:"-"`
}

func (e *AppError) Error() string {
	return fmt.Sprintf("[%s] %s", e.Code, e.Message)
}

// Error constructors / エラーコンストラクタ

func Validation(message string) *AppError {
	return &AppError{
		Code:       "VALIDATION_ERROR",
		Message:    message,
		StatusCode: http.StatusBadRequest,
	}
}

func NotFound(resource string) *AppError {
	return &AppError{
		Code:       "NOT_FOUND",
		Message:    fmt.Sprintf("%s not found", resource),
		StatusCode: http.StatusNotFound,
	}
}

func Unauthorized(message string) *AppError {
	return &AppError{
		Code:       "UNAUTHORIZED",
		Message:    message,
		StatusCode: http.StatusUnauthorized,
	}
}

func Forbidden(message string) *AppError {
	return &AppError{
		Code:       "FORBIDDEN",
		Message:    message,
		StatusCode: http.StatusForbidden,
	}
}

func Conflict(message string) *AppError {
	return &AppError{
		Code:       "CONFLICT",
		Message:    message,
		StatusCode: http.StatusConflict,
	}
}

func Internal(message string) *AppError {
	return &AppError{
		Code:       "INTERNAL_ERROR",
		Message:    message,
		StatusCode: http.StatusInternalServerError,
	}
}

// PostgreSQL error code constants
const (
	pgErrUniqueViolation     = "23505"
	pgErrForeignKeyViolation = "23503"
	pgErrCheckViolation      = "23514"
)

// FromPostgres maps PostgreSQL errors to AppError / PostgreSQLエラーをAppErrorにマッピング
func FromPostgres(err error) *AppError {
	if pqErr, ok := err.(*pq.Error); ok {
		switch pqErr.Code {
		case pgErrUniqueViolation:
			return Conflict(fmt.Sprintf("duplicate value: %s", pqErr.Constraint))
		case pgErrForeignKeyViolation:
			return Validation(fmt.Sprintf("referenced record not found: %s", pqErr.Constraint))
		case pgErrCheckViolation:
			return Validation(fmt.Sprintf("constraint violation: %s", pqErr.Constraint))
		}
	}
	return Internal(err.Error())
}
