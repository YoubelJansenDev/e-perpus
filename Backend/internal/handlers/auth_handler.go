package handlers

import (
	"errors"
	"net/http"
	"time"

	"e-perpus/backend/internal/config"
	"e-perpus/backend/internal/middleware"
	"e-perpus/backend/internal/models"
	"e-perpus/backend/internal/repositories"
	"e-perpus/backend/internal/services"
)

const (
	visitorSessionTTL = 12 * time.Hour
	adminSessionTTL   = 8 * time.Hour
)

type AuthHandler struct {
	cfg  *config.Config
	auth *services.AuthService
}

func NewAuthHandler(cfg *config.Config, auth *services.AuthService) *AuthHandler {
	return &AuthHandler{cfg: cfg, auth: auth}
}

func (h *AuthHandler) IssueCSRF(w http.ResponseWriter, r *http.Request) {
	token, err := middleware.IssueCSRFCookie(w, h.cfg.IsProduction())
	if err != nil {
		WriteError(w, http.StatusInternalServerError, "")
		return
	}
	WriteJSON(w, http.StatusOK, map[string]string{
		"csrf_token": token,
	})
}

func (h *AuthHandler) Register(w http.ResponseWriter, r *http.Request) {
	var req models.RegisterRequest
	if err := DecodeJSON(r, &req); err != nil {
		WriteError(w, http.StatusBadRequest, "Format data pendaftaran tidak valid.")
		return
	}

	resp, err := h.auth.RegisterVisitor(r.Context(), req)
	if err != nil {
		var valErr services.ValidationError
		if errors.As(err, &valErr) {
			WriteError(w, http.StatusBadRequest, valErr.Message)
			return
		}
		if errors.Is(err, repositories.ErrNameExists) {
			WriteError(w, http.StatusConflict, "Nama lengkap sudah terdaftar. Silakan masuk di halaman absen.")
			return
		}
		WriteError(w, http.StatusInternalServerError, "")
		return
	}

	if err := h.issueSession(w, resp.User, visitorSessionTTL); err != nil {
		WriteError(w, http.StatusInternalServerError, "")
		return
	}
	WriteJSON(w, http.StatusCreated, resp)
}

func (h *AuthHandler) LoginVisitor(w http.ResponseWriter, r *http.Request) {
	var req models.VisitorLoginRequest
	if err := DecodeJSON(r, &req); err != nil {
		WriteError(w, http.StatusBadRequest, "Format data login tidak valid.")
		return
	}

	resp, err := h.auth.LoginVisitor(r.Context(), req)
	if err != nil {
		var valErr services.ValidationError
		if errors.As(err, &valErr) {
			WriteError(w, http.StatusBadRequest, valErr.Message)
			return
		}
		if errors.Is(err, services.ErrInvalidCredentials) {
			WriteError(w, http.StatusUnauthorized, "Nama lengkap atau password tidak sesuai.")
			return
		}
		WriteError(w, http.StatusInternalServerError, "")
		return
	}

	if err := h.issueSession(w, resp.User, visitorSessionTTL); err != nil {
		WriteError(w, http.StatusInternalServerError, "")
		return
	}
	WriteJSON(w, http.StatusOK, resp)
}

func (h *AuthHandler) NFCCheckIn(w http.ResponseWriter, r *http.Request) {
	var req models.NFCCheckInRequest
	if err := DecodeJSON(r, &req); err != nil {
		WriteError(w, http.StatusBadRequest, "Format data kartu NFC tidak valid.")
		return
	}

	resp, err := h.auth.NFCCheckIn(r.Context(), req.NFCCardUID)
	if err != nil {
		var valErr services.ValidationError
		if errors.As(err, &valErr) {
			WriteError(w, http.StatusBadRequest, valErr.Message)
			return
		}
		if errors.Is(err, services.ErrNFCDisabled) {
			WriteError(w, http.StatusForbidden, "Mode NFC virtual sedang dinonaktifkan.")
			return
		}
		if errors.Is(err, services.ErrNFCNotFound) {
			WriteError(w, http.StatusNotFound, "Kartu NFC belum terdeteksi. Silakan daftar akun terlebih dahulu atau masuk dengan nama & password.")
			return
		}
		WriteError(w, http.StatusInternalServerError, "")
		return
	}

	if err := h.issueSession(w, resp.User, visitorSessionTTL); err != nil {
		WriteError(w, http.StatusInternalServerError, "")
		return
	}
	WriteJSON(w, http.StatusOK, resp)
}

func (h *AuthHandler) LoginAdmin(w http.ResponseWriter, r *http.Request) {
	var req models.AdminLoginRequest
	if err := DecodeJSON(r, &req); err != nil {
		WriteError(w, http.StatusBadRequest, "Format data login petugas tidak valid.")
		return
	}

	resp, err := h.auth.LoginAdmin(r.Context(), req)
	if err != nil {
		var valErr services.ValidationError
		if errors.As(err, &valErr) {
			WriteError(w, http.StatusBadRequest, valErr.Message)
			return
		}
		if errors.Is(err, services.ErrAdminCredentials) {
			WriteError(w, http.StatusUnauthorized, "Email atau password petugas tidak sesuai.")
			return
		}
		WriteError(w, http.StatusInternalServerError, "")
		return
	}

	if err := h.issueSession(w, resp.User, adminSessionTTL); err != nil {
		WriteError(w, http.StatusInternalServerError, "")
		return
	}
	WriteJSON(w, http.StatusOK, resp)
}

func (h *AuthHandler) Logout(w http.ResponseWriter, r *http.Request) {
	middleware.ClearSessionCookie(w, h.cfg.IsProduction())
	WriteJSON(w, http.StatusOK, map[string]string{
		"message": "Anda telah keluar dari sesi.",
	})
}

func (h *AuthHandler) Me(w http.ResponseWriter, r *http.Request) {
	claims, ok := middleware.GetClaims(r.Context())
	if !ok {
		WriteError(w, http.StatusUnauthorized, "Silakan login terlebih dahulu.")
		return
	}
	user, err := h.auth.GetCurrentUser(r.Context(), claims.UserID)
	if err != nil {
		WriteError(w, http.StatusUnauthorized, "Sesi tidak valid.")
		return
	}
	WriteJSON(w, http.StatusOK, map[string]any{
		"user": user,
	})
}

func (h *AuthHandler) issueSession(w http.ResponseWriter, user models.User, ttl time.Duration) error {
	token, err := middleware.CreateSessionToken(h.cfg.JWTSecret, user.ID, user.Role, user.FullName, ttl)
	if err != nil {
		return err
	}
	middleware.SetSessionCookie(w, token, h.cfg.IsProduction(), user.Role, int(ttl.Seconds()))
	return nil
}
