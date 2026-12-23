package worker

import (
	"context"
	"log"
	"time"

	"e-perpus/backend/internal/services"
)

type ReminderWorker struct {
	loans    *services.LoanService
	interval time.Duration
}

func NewReminderWorker(loans *services.LoanService, interval time.Duration) *ReminderWorker {
	if interval <= 0 {
		interval = 15 * time.Minute
	}
	return &ReminderWorker{loans: loans, interval: interval}
}

func (w *ReminderWorker) Start(ctx context.Context) {
	ticker := time.NewTicker(w.interval)
	defer ticker.Stop()

	log.Printf("[WORKER] Pengingat email otomatis berjalan setiap %s", w.interval)
	for {
		select {
		case <-ctx.Done():
			log.Println("[WORKER] Pengingat email otomatis dihentikan.")
			return
		case <-ticker.C:
			runCtx, cancel := context.WithTimeout(ctx, 2*time.Minute)
			if err := w.loans.ProcessDueReminders(runCtx); err != nil {
				log.Printf("[WORKER] Gagal memproses antrean pengingat email")
			}
			cancel()
		}
	}
}
