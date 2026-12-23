package handlers

import (
	"errors"
	"math"
	"net/http"
	"strconv"
	"strings"

	"e-perpus/backend/internal/models"
	"e-perpus/backend/internal/repositories"

	"github.com/go-chi/chi/v5"
	"github.com/google/uuid"
)

type CatalogHandler struct {
	catalog *repositories.CatalogRepository
}

func NewCatalogHandler(catalog *repositories.CatalogRepository) *CatalogHandler {
	return &CatalogHandler{catalog: catalog}
}

func (h *CatalogHandler) ListThemes(w http.ResponseWriter, r *http.Request) {
	themes, err := h.catalog.ListThemes(r.Context())
	if err != nil {
		WriteError(w, http.StatusInternalServerError, "")
		return
	}
	WriteJSON(w, http.StatusOK, map[string]any{
		"data": themes,
	})
}

func (h *CatalogHandler) ListBooks(w http.ResponseWriter, r *http.Request) {
	q := strings.TrimSpace(r.URL.Query().Get("q"))
	themeSlug := strings.TrimSpace(r.URL.Query().Get("theme"))
	sortParam := strings.TrimSpace(r.URL.Query().Get("sort"))
	onlyAvailable := r.URL.Query().Get("include_unavailable") != "true"

	page := parsePositiveInt(r.URL.Query().Get("page"), 1)
	limit := parsePositiveInt(r.URL.Query().Get("limit"), 12)
	if limit > 50 {
		limit = 50
	}

	books, total, err := h.catalog.ListBooks(r.Context(), repositories.BookFilter{
		Query:         q,
		ThemeSlug:     themeSlug,
		OnlyAvailable: onlyAvailable,
		Sort:          sortParam,
		Page:          page,
		Limit:         limit,
	})
	if err != nil {
		WriteError(w, http.StatusInternalServerError, "")
		return
	}

	totalPages := int(math.Ceil(float64(total) / float64(limit)))
	if totalPages < 1 {
		totalPages = 1
	}

	WriteJSON(w, http.StatusOK, models.PaginatedResponse[models.Book]{
		Data: books,
		Meta: models.PaginationMeta{
			Page:       page,
			Limit:      limit,
			Total:      total,
			TotalPages: totalPages,
		},
	})
}

func (h *CatalogHandler) GetBookByID(w http.ResponseWriter, r *http.Request) {
	id := chi.URLParam(r, "id")
	if _, err := uuid.Parse(id); err != nil {
		WriteError(w, http.StatusBadRequest, "ID buku tidak valid.")
		return
	}

	book, err := h.catalog.GetBookByID(r.Context(), id)
	if err != nil {
		if errors.Is(err, repositories.ErrBookNotFound) {
			WriteError(w, http.StatusNotFound, "Buku tidak ditemukan.")
			return
		}
		WriteError(w, http.StatusInternalServerError, "")
		return
	}
	WriteJSON(w, http.StatusOK, map[string]any{
		"data": book,
	})
}

func (h *CatalogHandler) ListRacks(w http.ResponseWriter, r *http.Request) {
	racks, err := h.catalog.ListRacks(r.Context())
	if err != nil {
		WriteError(w, http.StatusInternalServerError, "")
		return
	}
	WriteJSON(w, http.StatusOK, map[string]any{
		"data": racks,
	})
}

func (h *CatalogHandler) GetRackByCode(w http.ResponseWriter, r *http.Request) {
	code := strings.TrimSpace(chi.URLParam(r, "code"))
	if code == "" || len(code) > 20 {
		WriteError(w, http.StatusBadRequest, "Kode rak tidak valid.")
		return
	}

	detail, err := h.catalog.GetRackDetailByCode(r.Context(), code)
	if err != nil {
		if errors.Is(err, repositories.ErrRackNotFound) {
			WriteError(w, http.StatusNotFound, "Denah rak tidak ditemukan.")
			return
		}
		WriteError(w, http.StatusInternalServerError, "")
		return
	}
	WriteJSON(w, http.StatusOK, map[string]any{
		"data": detail,
	})
}

func parsePositiveInt(raw string, fallback int) int {
	if raw == "" {
		return fallback
	}
	v, err := strconv.Atoi(raw)
	if err != nil || v < 1 {
		return fallback
	}
	return v
}
