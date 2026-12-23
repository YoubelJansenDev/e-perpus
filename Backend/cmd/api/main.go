package main

import (
	"context"
	"errors"
	"log"
	"net/http"
	"os"
	"os/signal"
	"syscall"
	"time"

	"e-perpus/backend/internal/config"
	"e-perpus/backend/internal/database"
	"e-perpus/backend/internal/handlers"
	"e-perpus/backend/internal/middleware"
	"e-perpus/backend/internal/repositories"
	"e-perpus/backend/internal/services"
	"e-perpus/backend/internal/worker"

	"github.com/go-chi/chi/v5"
	chimiddleware "github.com/go-chi/chi/v5/middleware"
)

func main() {
	cfg, err := config.Load()
	if err != nil {
		log.Fatalf("[CONFIG] Gagal memuat konfigurasi: %v", err)
	}

	rootCtx, stopSignals := signal.NotifyContext(context.Background(), os.Interrupt, syscall.SIGTERM)
	defer stopSignals()

	pool, err := database.NewPool(rootCtx, cfg.DatabaseURL)
	if err != nil {
		log.Fatalf("[DB] %v", err)
	}
	defer pool.Close()

	// Repositories
	userRepo := repositories.NewUserRepository(pool)
	catalogRepo := repositories.NewCatalogRepository(pool)
	loanRepo := repositories.NewLoanRepository(pool)

	// Services
	authSvc := services.NewAuthService(userRepo, cfg.VirtualNFCEnabled)
	emailSvc := services.NewEmailService(cfg)
	loanSvc := services.NewLoanService(loanRepo, emailSvc)

	// Handlers
	authHandler := handlers.NewAuthHandler(cfg, authSvc)
	catalogHandler := handlers.NewCatalogHandler(catalogRepo)
	adminHandler := handlers.NewAdminHandler(catalogRepo, loanRepo, userRepo, loanSvc)

	// Rate limiters (Security Checklist Poin 9)
	authLimiter := middleware.NewRateLimiter(5, time.Minute)
	remindLimiter := middleware.NewRateLimiter(5, time.Minute)

	// Background email reminder scheduler
	reminderWorker := worker.NewReminderWorker(loanSvc, 15*time.Minute)
	go reminderWorker.Start(rootCtx)

	r := chi.NewRouter()
	r.Use(chimiddleware.RequestID)
	r.Use(chimiddleware.Recoverer)
	r.Use(middleware.SafeLogger)
	r.Use(middleware.SecurityHeaders(cfg.IsProduction()))
	r.Use(middleware.StrictCORS(cfg.AllowedOrigins))
	r.Use(middleware.CSRFProtect(cfg.AllowedOrigins))

	r.Get("/api/health", func(w http.ResponseWriter, r *http.Request) {
		handlers.WriteJSON(w, http.StatusOK, map[string]string{
			"status": "ok",
		})
	})

	// Auth routes (public + rate limited)
	r.Route("/api/auth", func(r chi.Router) {
		r.Get("/csrf", authHandler.IssueCSRF)
		r.With(authLimiter.Middleware).Post("/register", authHandler.Register)
		r.With(authLimiter.Middleware).Post("/login", authHandler.LoginVisitor)
		r.With(authLimiter.Middleware).Post("/nfc-checkin", authHandler.NFCCheckIn)
		r.Post("/logout", authHandler.Logout)
		r.With(middleware.RequireAuth(cfg.JWTSecret)).Get("/me", authHandler.Me)
	})

	// Admin login route (separate rate-limited endpoint)
	r.With(authLimiter.Middleware).Post("/api/admin/auth/login", authHandler.LoginAdmin)

	// Public visitor catalog & 2D floor map routes
	r.Get("/api/themes", catalogHandler.ListThemes)
	r.Get("/api/books", catalogHandler.ListBooks)
	r.Get("/api/books/{id}", catalogHandler.GetBookByID)
	r.Get("/api/racks", catalogHandler.ListRacks)
	r.Get("/api/racks/{code}", catalogHandler.GetRackByCode)

	// Protected admin panel routes
	r.Route("/api/admin", func(r chi.Router) {
		r.Use(middleware.RequireAuth(cfg.JWTSecret))
		r.Use(middleware.RequireAdmin)

		r.Get("/dashboard/summary", adminHandler.DashboardSummary)
		r.Post("/books", adminHandler.CreateBook)
		r.Get("/loans", adminHandler.ListLoans)
		r.Get("/loans/{id}", adminHandler.GetLoanDetail)
		r.Post("/loans", adminHandler.CreateLoan)
		r.With(remindLimiter.Middleware).Post("/loans/{id}/remind", adminHandler.RemindLoan)
		r.Patch("/loans/{id}/return", adminHandler.MarkReturned)
		r.Get("/members", adminHandler.SearchMembers)
	})

	srv := &http.Server{
		Addr:              ":" + cfg.Port,
		Handler:           r,
		ReadHeaderTimeout: 10 * time.Second,
		ReadTimeout:       15 * time.Second,
		WriteTimeout:      20 * time.Second,
		IdleTimeout:       60 * time.Second,
	}

	go func() {
		log.Printf("[SERVER] E-Perpus Golang API berjalan di http://localhost:%s (mode: %s)", cfg.Port, cfg.AppEnv)
		if err := srv.ListenAndServe(); err != nil && !errors.Is(err, http.ErrServerClosed) {
			log.Fatalf("[SERVER] Gagal menjalankan server: %v", err)
		}
	}()

	<-rootCtx.Done()
	log.Println("[SERVER] Mematikan server dengan aman...")
	shutdownCtx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
	defer cancel()
	_ = srv.Shutdown(shutdownCtx)
}
