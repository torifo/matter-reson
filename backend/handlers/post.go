package handlers

import (
	"encoding/json"
	"net/http"
	"strings"

	apperrors "github.com/matter-reson/backend/errors"
	"github.com/matter-reson/backend/middleware"
	"github.com/matter-reson/backend/models"
	"github.com/matter-reson/backend/services"
)

// PostHandler handles post endpoints / 投稿エンドポイントハンドラ
type PostHandler struct {
	postService *services.PostService
}

// NewPostHandler creates a new PostHandler
func NewPostHandler(postService *services.PostService) *PostHandler {
	return &PostHandler{postService: postService}
}

// CreatePost handles POST /api/v1/posts
// Req: 5.1, 6.1-6.8, 7.1
func (h *PostHandler) CreatePost(w http.ResponseWriter, r *http.Request) {
	userID := middleware.GetUserID(r.Context())

	var input services.CreatePostInput
	if err := json.NewDecoder(r.Body).Decode(&input); err != nil {
		middleware.WriteError(w, apperrors.Validation("invalid request body"))
		return
	}

	if strings.TrimSpace(input.Content) == "" {
		middleware.WriteError(w, apperrors.Validation("content is required"))
		return
	}
	if input.Category != models.CategorySocialIssue && input.Category != models.CategoryPersonalConcern {
		middleware.WriteError(w, apperrors.Validation("category must be social_issue or personal_concern"))
		return
	}

	post, err := h.postService.CreatePost(r.Context(), userID, input)
	if err != nil {
		middleware.WriteError(w, err)
		return
	}
	middleware.WriteJSON(w, http.StatusCreated, post)
}

// ListPosts handles GET /api/v1/posts
// Req: 7.2, 7.3, 7.4
func (h *PostHandler) ListPosts(w http.ResponseWriter, r *http.Request) {
	userID := middleware.GetUserID(r.Context())
	q := r.URL.Query()

	filter := services.ListPostsFilter{UserID: userID}

	if cat := q.Get("category"); cat != "" {
		c := models.PostCategory(cat)
		filter.Category = &c
	}
	if jis := q.Get("jisCode"); jis != "" {
		filter.JISCode = &jis
	}

	posts, err := h.postService.GetPosts(r.Context(), filter)
	if err != nil {
		middleware.WriteError(w, err)
		return
	}
	middleware.WriteJSON(w, http.StatusOK, posts)
}

// GetPost handles GET /api/v1/posts/:id
func (h *PostHandler) GetPost(w http.ResponseWriter, r *http.Request) {
	postID := extractPathParam(r.URL.Path, "/api/v1/posts/")
	userID := middleware.GetUserID(r.Context())

	post, err := h.postService.GetPostByID(r.Context(), postID, userID)
	if err != nil {
		middleware.WriteError(w, err)
		return
	}
	middleware.WriteJSON(w, http.StatusOK, post)
}

// UpdatePost handles PUT /api/v1/posts/:id
func (h *PostHandler) UpdatePost(w http.ResponseWriter, r *http.Request) {
	postID := extractPathParam(r.URL.Path, "/api/v1/posts/")
	userID := middleware.GetUserID(r.Context())

	var req struct {
		Content string `json:"content"`
	}
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		middleware.WriteError(w, apperrors.Validation("invalid request body"))
		return
	}

	post, err := h.postService.UpdatePost(r.Context(), postID, userID, req.Content)
	if err != nil {
		middleware.WriteError(w, err)
		return
	}
	middleware.WriteJSON(w, http.StatusOK, post)
}

// DeletePost handles DELETE /api/v1/posts/:id
func (h *PostHandler) DeletePost(w http.ResponseWriter, r *http.Request) {
	postID := extractPathParam(r.URL.Path, "/api/v1/posts/")
	userID := middleware.GetUserID(r.Context())

	if err := h.postService.DeletePost(r.Context(), postID, userID); err != nil {
		middleware.WriteError(w, err)
		return
	}
	w.WriteHeader(http.StatusNoContent)
}

// extractPathParam extracts the last path segment after the given prefix
func extractPathParam(path, prefix string) string {
	return strings.TrimPrefix(path, prefix)
}
