package handlers

import (
	"errors"
	"math"
	"net/http"
	"regexp"
	"strings"

	"e-perpus/backend/internal/middleware"
	"e-perpus/backend/internal/models"
	"e-perpus/backend/internal/repositories"
	"e-perpus/backend/internal/services"

	"github.com/go-chi/chi/v5"
	"github.com/google/uuid"
)

var hexColorRegex = regexp.MustCompile(`^#[0-9A-Fa-f]{6}$`)

type AdminHandler struct {
	catalog *repositories.CatalogRepository
	loans   *repositories.LoanRepository
	users   *repositories.UserRepository
	loanSvc *services.LoanService
}

func NewAdminHandler(
	catalog *repositories.CatalogRepository,
	loans *repositories.LoanRepository,
	users *repositories.UserRepository,
	loanSvc *services.LoanService,
) *AdminHandler {
	return &AdminHandler{
		catalog: catalog,
		loans:   loans,
		users:   users,
		loanSvc: loanSvc,
	}
}

func (h *AdminHandler) DashboardSummary(w http.ResponseWriter, r *http.Request) {
	summary, err := h.loans.GetDashboardSummary(r.Context())
	if err != nil {
		WriteError(w, http.StatusInternalServerError, "")
		return
	}
	WriteJSON(w, http.StatusOK, map[string]any{
		"data": summary,
	})
}

func (h *AdminHandler) CreateBook(w http.ResponseWriter, r *http.Request) {
	claims, ok := middleware.GetClaims(r.Context())
	if !ok {
		WriteError(w, http.StatusUnauthorized, "Silakan login terlebih dahulu.")
		return
	}

	var req models.CreateBookRequest
	if err := DecodeJSON(r, &req); err != nil {
		WriteError(w, http.StatusBadRequest, "Format data buku tidak valid.")
		return
	}

	if err := validateCreateBook(req); err != nil {
		WriteError(w, http.StatusBadRequest, err.Error())
		return
	}

	book, err := h.catalog.CreateBook(r.Context(), req, claims.UserID)
	if err != nil {
		if errors.Is(err, repositories.ErrISBNExists) {
			WriteError(w, http.StatusConflict, "ISBN tersebut sudah terdaftar di katalog.")
			return
		}
		WriteError(w, http.StatusInternalServerError, "")
		return
	}

	WriteJSON(w, http.StatusCreated, map[string]any{
		"data": book,
	})
}

func (h *AdminHandler) ListLoans(w http.ResponseWriter, r *http.Request) {
	status := strings.TrimSpace(r.URL.Query().Get("status"))
	if status == "" {
		status = "active"
	}
	sortParam := strings.TrimSpace(r.URL.Query().Get("sort"))
	page := parsePositiveInt(r.URL.Query().Get("page"), 1)
	limit := parsePositiveInt(r.URL.Query().Get("limit"), 5)
	if limit > 50 {
		limit = 50
	}

	loans, total, err := h.loans.ListLoans(r.Context(), repositories.LoanFilter{
		Status: status,
		Sort:   sortParam,
		Page:   page,
		Limit:  limit,
	})
	if err != nil {
		WriteError(w, http.StatusInternalServerError, "")
		return
	}

	totalPages := int(math.Ceil(float64(total) / float64(limit)))
	if totalPages < 1 {
		totalPages = 1
	}

	WriteJSON(w, http.StatusOK, models.PaginatedResponse[models.Loan]{
		Data: loans,
		Meta: models.PaginationMeta{
			Page:       page,
			Limit:      limit,
			Total:      total,
			TotalPages: totalPages,
		},
	})
}

func (h *AdminHandler) GetLoanDetail(w http.ResponseWriter, r *http.Request) {
	id := chi.URLParam(r, "id")
	if _, err := uuid.Parse(id); err != nil {
		WriteError(w, http.StatusBadRequest, "ID peminjaman tidak valid.")
		return
	}

	detail, err := h.loans.GetLoanDetailByID(r.Context(), id)
	if err != nil {
		if errors.Is(err, repositories.ErrLoanNotFound) {
			WriteError(w, http.StatusNotFound, "Data peminjaman tidak ditemukan.")
			return
		}
		WriteError(w, http.StatusInternalServerError, "")
		return
	}
	WriteJSON(w, http.StatusOK, map[string]any{
		"data": detail,
	})
}

func (h *AdminHandler) CreateLoan(w http.ResponseWriter, r *http.Request) {
	claims, ok := middleware.GetClaims(r.Context())
	if !ok {
		WriteError(w, http.StatusUnauthorized, "Silakan login terlebih dahulu.")
		return
	}

	var req models.CreateLoanRequest
	if err := DecodeJSON(r, &req); err != nil {
		WriteError(w, http.StatusBadRequest, "Format data peminjaman tidak valid.")
		return
	}

	detail, err := h.loanSvc.CreateLoan(r.Context(), req, claims.UserID)
	if err != nil {
		var valErr services.ValidationError
		if errors.As(err, &valErr) {
			WriteError(w, http.StatusBadRequest, valErr.Message)
			return
		}
		if errors.Is(err, repositories.ErrBookNotFound) {
			WriteError(w, http.StatusNotFound, "Buku yang dipilih tidak ditemukan.")
			return
		}
		if errors.Is(err, repositories.ErrBookOutOfStock) {
			WriteError(w, http.StatusConflict, "Stok buku sedang habis dan belum dapat dipinjam.")
			return
		}
		WriteError(w, http.StatusInternalServerError, "")
		return
	}

	WriteJSON(w, http.StatusCreated, map[string]any{
		"data": detail,
	})
}

func (h *AdminHandler) RemindLoan(w http.ResponseWriter, r *http.Request) {
	claims, ok := middleware.GetClaims(r.Context())
	if !ok {
		WriteError(w, http.StatusUnauthorized, "Silakan login terlebih dahulu.")
		return
	}

	id := chi.URLParam(r, "id")
	if _, err := uuid.Parse(id); err != nil {
		WriteError(w, http.StatusBadRequest, "ID peminjaman tidak valid.")
		return
	}

	detail, err := h.loanSvc.SendManualReminder(r.Context(), id, claims.UserID)
	if err != nil {
		var valErr services.ValidationError
		if errors.As(err, &valErr) {
			WriteError(w, http.StatusBadRequest, valErr.Message)
			return
		}
		if errors.Is(err, repositories.ErrLoanNotFound) {
			WriteError(w, http.StatusNotFound, "Data peminjaman tidak ditemukan.")
			return
		}
		WriteError(w, http.StatusBadGateway, "Pengingat email belum berhasil dikirim. Periksa konfigurasi SMTP server.")
		return
	}

	WriteJSON(w, http.StatusOK, map[string]any{
		"message": "Pengingat pengembalian buku telah dikirim ke email peminjam.",
		"data":    detail,
	})
}

func (h *AdminHandler) MarkReturned(w http.ResponseWriter, r *http.Request) {
	id := chi.URLParam(r, "id")
	if _, err := uuid.Parse(id); err != nil {
		WriteError(w, http.StatusBadRequest, "ID peminjaman tidak valid.")
		return
	}

	detail, err := h.loans.MarkReturnedTx(r.Context(), id)
	if err != nil {
		if errors.Is(err, repositories.ErrLoanNotFound) {
			WriteError(w, http.StatusNotFound, "Data peminjaman tidak ditemukan.")
			return
		}
		if errors.Is(err, repositories.ErrAlreadyReturned) {
			WriteError(w, http.StatusConflict, "Buku ini sudah ditandai dikembalikan sebelumnya.")
			return
		}
		WriteError(w, http.StatusInternalServerError, "")
		return
	}

	WriteJSON(w, http.StatusOK, map[string]any{
		"message": "Buku berhasil ditandai dikembalikan dan stok diperbarui.",
		"data":    detail,
	})
}

func (h *AdminHandler) SearchMembers(w http.ResponseWriter, r *http.Request) {
	q := strings.TrimSpace(r.URL.Query().Get("q"))
	members, err := h.users.SearchVisitors(r.Context(), q, 15)
	if err != nil {
		WriteError(w, http.StatusInternalServerError, "")
		return
	}
	WriteJSON(w, http.StatusOK, map[string]any{
		"data": members,
	})
}

func validateCreateBook(req models.CreateBookRequest) error {
	if len([]rune(strings.TrimSpace(req.Title))) < 2 || len([]rune(strings.TrimSpace(req.Title))) > 255 {
		return services.ValidationError{Message: "Judul buku wajib diisi (2–255 karakter)."}
	}
	if len([]rune(strings.TrimSpace(req.Author))) < 2 || len([]rune(strings.TrimSpace(req.Author))) > 200 {
		return services.ValidationError{Message: "Nama penulis wajib diisi (2–200 karakter)."}
	}
	if len(strings.TrimSpace(req.ISBN)) > 32 {
		return services.ValidationError{Message: "ISBN maksimal 32 karakter."}
	}
	if _, err := uuid.Parse(strings.TrimSpace(req.ThemeID)); err != nil {
		return services.ValidationError{Message: "Pilihan tema buku tidak valid."}
	}
	if _, err := uuid.Parse(strings.TrimSpace(req.RackID)); err != nil {
		return services.ValidationError{Message: "Pilihan rak tidak valid."}
	}
	if req.TotalCopies <= 0 || req.TotalCopies > 500 {
		return services.ValidationError{Message: "Jumlah eksemplar wajib antara 1 sampai 500."}
	}
	if len(strings.TrimSpace(req.CallNumber)) < 2 || len(strings.TrimSpace(req.CallNumber)) > 64 {
		return services.ValidationError{Message: "Nomor panggil wajib diisi (2–64 karakter)."}
	}
	if len(strings.TrimSpace(req.CoverColorHex)) > 0 && !hexColorRegex.MatchString(strings.TrimSpace(req.CoverColorHex)) {
		return services.ValidationError{Message: "Kode warna sampul harus format hex (#RRGGBB)."}
	}
	return nil
}
