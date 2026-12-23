package handlers

import (
	"encoding/json"
	"net/http"
)

func WriteJSON(w http.ResponseWriter, status int, payload any) {
	w.Header().Set("Content-Type", "application/json; charset=utf-8")
	w.WriteHeader(status)
	_ = json.NewEncoder(w).Encode(payload)
}

func WriteError(w http.ResponseWriter, status int, message string) {
	if status >= http.StatusInternalServerError {
		message = "Terjadi kesalahan pada sistem, silakan coba lagi nanti."
	}
	WriteJSON(w, status, map[string]string{
		"error": message,
	})
}

func DecodeJSON(r *http.Request, dst any) error {
	dec := json.NewDecoder(http.MaxBytesReader(nil, r.Body, 1<<20)) // 1 MB max JSON payload
	dec.DisallowUnknownFields()
	return dec.Decode(dst)
}
