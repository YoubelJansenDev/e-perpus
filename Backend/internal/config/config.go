package config

import (
	"fmt"
	"os"
	"strconv"
	"strings"

	"github.com/joho/godotenv"
)

type Config struct {
	AppEnv            string
	Port              string
	DatabaseURL       string
	JWTSecret         string
	AllowedOrigins    []string
	VirtualNFCEnabled bool
	SMTPHost          string
	SMTPPort          int
	SMTPUser          string
	SMTPPass          string
	SMTPFrom          string
	EmailDryRun       bool
}

func (c *Config) IsProduction() bool {
	return strings.EqualFold(c.AppEnv, "production")
}

func Load() (*Config, error) {
	appEnv := strings.TrimSpace(os.Getenv("APP_ENV"))
	if appEnv == "" {
		appEnv = "development"
	}

	if !strings.EqualFold(appEnv, "production") {
		_ = godotenv.Load()
		if envFromFile := strings.TrimSpace(os.Getenv("APP_ENV")); envFromFile != "" {
			appEnv = envFromFile
		}
	}

	port := strings.TrimSpace(os.Getenv("PORT"))
	if port == "" {
		port = "8080"
	}

	originsRaw := strings.TrimSpace(os.Getenv("ALLOWED_ORIGINS"))
	if originsRaw == "" {
		originsRaw = "http://localhost:3000"
	}
	var allowedOrigins []string
	for _, o := range strings.Split(originsRaw, ",") {
		trimmed := strings.TrimRight(strings.TrimSpace(o), "/")
		if trimmed != "" && trimmed != "*" {
			allowedOrigins = append(allowedOrigins, trimmed)
		}
	}
	if len(allowedOrigins) == 0 && !strings.EqualFold(appEnv, "production") {
		allowedOrigins = []string{"http://localhost:3000"}
	}

	smtpPort := 587
	if raw := strings.TrimSpace(os.Getenv("SMTP_PORT")); raw != "" {
		if parsed, err := strconv.Atoi(raw); err == nil && parsed > 0 && parsed <= 65535 {
			smtpPort = parsed
		}
	}

	smtpFrom := strings.TrimSpace(os.Getenv("SMTP_FROM"))
	if smtpFrom == "" {
		smtpFrom = "Perpustakaan Karawang <noreply@eperpus-karawang.local>"
	}

	cfg := &Config{
		AppEnv:            appEnv,
		Port:              port,
		DatabaseURL:       strings.TrimSpace(os.Getenv("DATABASE_URL")),
		JWTSecret:         os.Getenv("JWT_SECRET"),
		AllowedOrigins:    allowedOrigins,
		VirtualNFCEnabled: parseBoolEnv("VIRTUAL_NFC_ENABLED", true),
		SMTPHost:          strings.TrimSpace(os.Getenv("SMTP_HOST")),
		SMTPPort:          smtpPort,
		SMTPUser:          strings.TrimSpace(os.Getenv("SMTP_USER")),
		SMTPPass:          os.Getenv("SMTP_PASS"),
		SMTPFrom:          smtpFrom,
		EmailDryRun:       parseBoolEnv("EMAIL_DRY_RUN", !strings.EqualFold(appEnv, "production")),
	}

	if cfg.IsProduction() {
		if cfg.DatabaseURL == "" {
			return nil, fmt.Errorf("DATABASE_URL wajib diisi di mode produksi")
		}
		if len(cfg.JWTSecret) < 32 {
			return nil, fmt.Errorf("JWT_SECRET wajib minimal 32 karakter di mode produksi")
		}
		if len(cfg.AllowedOrigins) == 0 {
			return nil, fmt.Errorf("ALLOWED_ORIGINS wajib diisi dengan origin spesifik di mode produksi")
		}
	} else {
		if cfg.JWTSecret == "" {
			return nil, fmt.Errorf("JWT_SECRET wajib diisi di file .env")
		}
		if cfg.DatabaseURL == "" {
			return nil, fmt.Errorf("DATABASE_URL wajib diisi di file .env")
		}
	}

	return cfg, nil
}

func parseBoolEnv(key string, fallback bool) bool {
	val := strings.TrimSpace(os.Getenv(key))
	if val == "" {
		return fallback
	}
	parsed, err := strconv.ParseBool(val)
	if err != nil {
		return fallback
	}
	return parsed
}
