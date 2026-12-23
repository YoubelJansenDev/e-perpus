package middleware

import (
	"crypto/rand"
	"crypto/subtle"
	"encoding/hex"
	"encoding/json"
	"net/http"
	"strings"
)

const CSRFCookieName = "eperpus_csrf"
const CSRFHeaderName = "X-CSRF-Token"

func IssueCSRFCookie(w http.ResponseWriter, isProduction bool) (string, error) {
	raw := make([]byte, 32)
	if _, err := rand.Read(raw); err != nil {
		return "", err
	}
	token := hex.EncodeToString(raw)

	http.SetCookie(w, &http.Cookie{
		Name:     CSRFCookieName,
		Value:    token,
		Path:     "/",
		HttpOnly: false, // Must be readable by frontend JS to echo in X-CSRF-Token
		Secure:   isProduction,
		SameSite: http.SameSiteLaxMode,
		MaxAge:   86400,
	})
	return token, nil
}

func CSRFProtect(allowedOrigins []string) func(http.Handler) http.Handler {
	allowSet := make(map[string]struct{}, len(allowedOrigins))
	for _, o := range allowedOrigins {
		clean := strings.TrimRight(strings.TrimSpace(o), "/")
		if clean != "" && clean != "*" {
			allowSet[clean] = struct{}{}
		}
	}

	return func(next http.Handler) http.Handler {
		return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			switch r.Method {
			case http.MethodGet, http.MethodHead, http.MethodOptions:
				next.ServeHTTP(w, r)
				return
			}

			// Verify Origin header if present
			if origin := strings.TrimRight(strings.TrimSpace(r.Header.Get("Origin")), "/"); origin != "" {
				if _, ok := allowSet[origin]; !ok {
					writeCSRFError(w, "Origin permintaan tidak diizinkan.")
					return
				}
			}

			cookie, err := r.Cookie(CSRFCookieName)
			if err != nil || cookie.Value == "" {
				writeCSRFError(w, "Token CSRF tidak ditemukan. Muat ulang halaman lalu coba lagi.")
				return
			}

			headerToken := strings.TrimSpace(r.Header.Get(CSRFHeaderName))
			if headerToken == "" {
				writeCSRFError(w, "Header CSRF tidak valid.")
				return
			}

			if subtle.ConstantTimeCompare([]byte(cookie.Value), []byte(headerToken)) != 1 {
				writeCSRFError(w, "Verifikasi CSRF gagal.")
				return
			}

			next.ServeHTTP(w, r)
		})
	}
}

func writeCSRFError(w http.ResponseWriter, msg string) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusForbidden)
	_ = json.NewEncoder(w).Encode(map[string]string{
		"error": msg,
	})
}
