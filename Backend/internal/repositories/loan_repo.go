package repositories

import (
	"context"
	"errors"
	"strings"
	"time"

	"e-perpus/backend/internal/models"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
)

var (
	ErrLoanNotFound    = errors.New("data peminjaman tidak ditemukan")
	ErrBookOutOfStock  = errors.New("stok buku sedang habis")
	ErrAlreadyReturned = errors.New("buku sudah ditandai dikembalikan")
)

type LoanFilter struct {
	Status string
	Sort   string
	Page   int
	Limit  int
}

type DueReminderJob struct {
	ReminderID     string
	LoanID         string
	RecipientEmail string
	ReminderType   string
	BorrowerName   string
	BookTitle      string
	CallNumber     string
	DueDate        string
	DaysRemaining  int
}

type LoanRepository struct {
	pool *pgxpool.Pool
}

func NewLoanRepository(pool *pgxpool.Pool) *LoanRepository {
	return &LoanRepository{pool: pool}
}

func (r *LoanRepository) GetDashboardSummary(ctx context.Context) (*models.DashboardSummary, error) {
	var s models.DashboardSummary
	err := r.pool.QueryRow(ctx, `
		SELECT
			(SELECT COUNT(*)::int FROM books),
			(SELECT COUNT(*)::int FROM loans WHERE status = 'active'),
			(SELECT COUNT(*)::int FROM loans WHERE status = 'active' AND due_date <= CURRENT_DATE + INTERVAL '3 days')
	`).Scan(&s.TotalBooks, &s.ActiveLoans, &s.DueSoon)
	if err != nil {
		return nil, err
	}
	return &s, nil
}

func (r *LoanRepository) ListLoans(ctx context.Context, filter LoanFilter) ([]models.Loan, int, error) {
	page := filter.Page
	if page < 1 {
		page = 1
	}
	limit := filter.Limit
	if limit < 1 || limit > 50 {
		limit = 5
	}
	offset := (page - 1) * limit

	status := strings.TrimSpace(filter.Status)
	if status != "active" && status != "returned" && status != "all" {
		status = "active"
	}

	var total int
	err := r.pool.QueryRow(ctx, `
		SELECT COUNT(*)
		FROM loans
		WHERE ($1 = 'all' OR status = $1)
	`, status).Scan(&total)
	if err != nil {
		return nil, 0, err
	}

	// Strict allowlist for ORDER BY clause
	orderBy := "l.due_date ASC, l.created_at DESC"
	switch filter.Sort {
	case "borrowed_at_desc":
		orderBy = "l.borrowed_at DESC, l.created_at DESC"
	case "due_date_desc":
		orderBy = "l.due_date DESC, l.created_at DESC"
	}

	query := `
		SELECT
			l.id, l.book_id, b.title, b.call_number, rk.code, rk.name, t.name,
			l.borrower_id, l.borrower_name, l.member_code,
			l.reminder_email, l.reminder_enabled,
			TO_CHAR(l.borrowed_at, 'YYYY-MM-DD'),
			TO_CHAR(l.due_date, 'YYYY-MM-DD'),
			l.returned_at, l.status,
			(l.due_date - CURRENT_DATE)::int AS days_remaining,
			l.created_at
		FROM loans l
		JOIN books b ON b.id = l.book_id
		JOIN racks rk ON rk.id = b.rack_id
		JOIN themes t ON t.id = b.theme_id
		WHERE ($1 = 'all' OR l.status = $1)
		ORDER BY ` + orderBy + `
		LIMIT $2 OFFSET $3
	`

	rows, err := r.pool.Query(ctx, query, status, limit, offset)
	if err != nil {
		return nil, 0, err
	}
	defer rows.Close()

	var loans []models.Loan
	for rows.Next() {
		var l models.Loan
		if err := rows.Scan(
			&l.ID, &l.BookID, &l.BookTitle, &l.CallNumber, &l.RackCode, &l.RackName, &l.ThemeName,
			&l.BorrowerID, &l.BorrowerName, &l.MemberCode,
			&l.ReminderEmail, &l.ReminderEnabled,
			&l.BorrowedAt, &l.DueDate,
			&l.ReturnedAt, &l.Status,
			&l.DaysRemaining, &l.CreatedAt,
		); err != nil {
			return nil, 0, err
		}
		l.DueStatus = models.ComputeLoanStatus(l.Status, l.DaysRemaining)
		loans = append(loans, l)
	}
	if loans == nil {
		loans = []models.Loan{}
	}
	return loans, total, rows.Err()
}

func (r *LoanRepository) GetLoanDetailByID(ctx context.Context, id string) (*models.LoanDetail, error) {
	var l models.Loan
	err := r.pool.QueryRow(ctx, `
		SELECT
			l.id, l.book_id, b.title, b.call_number, rk.code, rk.name, t.name,
			l.borrower_id, l.borrower_name, l.member_code,
			l.reminder_email, l.reminder_enabled,
			TO_CHAR(l.borrowed_at, 'YYYY-MM-DD'),
			TO_CHAR(l.due_date, 'YYYY-MM-DD'),
			l.returned_at, l.status,
			(l.due_date - CURRENT_DATE)::int AS days_remaining,
			l.created_at
		FROM loans l
		JOIN books b ON b.id = l.book_id
		JOIN racks rk ON rk.id = b.rack_id
		JOIN themes t ON t.id = b.theme_id
		WHERE l.id = $1
		LIMIT 1
	`, id).Scan(
		&l.ID, &l.BookID, &l.BookTitle, &l.CallNumber, &l.RackCode, &l.RackName, &l.ThemeName,
		&l.BorrowerID, &l.BorrowerName, &l.MemberCode,
		&l.ReminderEmail, &l.ReminderEnabled,
		&l.BorrowedAt, &l.DueDate,
		&l.ReturnedAt, &l.Status,
		&l.DaysRemaining, &l.CreatedAt,
	)
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return nil, ErrLoanNotFound
		}
		return nil, err
	}
	l.DueStatus = models.ComputeLoanStatus(l.Status, l.DaysRemaining)

	remRows, err := r.pool.Query(ctx, `
		SELECT
			id, loan_id, recipient_email, reminder_type,
			TO_CHAR(scheduled_for, 'YYYY-MM-DD'),
			status, sent_at, error_message, triggered_by, created_at
		FROM email_reminders
		WHERE loan_id = $1
		ORDER BY created_at DESC
		LIMIT 20
	`, id)
	if err != nil {
		return nil, err
	}
	defer remRows.Close()

	var reminders []models.EmailReminder
	for remRows.Next() {
		var er models.EmailReminder
		if err := remRows.Scan(
			&er.ID, &er.LoanID, &er.RecipientEmail, &er.ReminderType,
			&er.ScheduledFor, &er.Status, &er.SentAt, &er.ErrorMessage,
			&er.TriggeredBy, &er.CreatedAt,
		); err != nil {
			return nil, err
		}
		reminders = append(reminders, er)
	}
	if reminders == nil {
		reminders = []models.EmailReminder{}
	}
	if err := remRows.Err(); err != nil {
		return nil, err
	}

	return &models.LoanDetail{
		Loan:      l,
		Reminders: reminders,
	}, nil
}

func (r *LoanRepository) CreateLoanTx(ctx context.Context, req models.CreateLoanRequest, borrowedAt, dueDate time.Time, recordedBy string) (*models.LoanDetail, error) {
	tx, err := r.pool.Begin(ctx)
	if err != nil {
		return nil, err
	}
	defer func() { _ = tx.Rollback(ctx) }()

	var available int
	err = tx.QueryRow(ctx, `
		SELECT available_copies FROM books WHERE id = $1 FOR UPDATE
	`, req.BookID).Scan(&available)
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return nil, ErrBookNotFound
		}
		return nil, err
	}
	if available <= 0 {
		return nil, ErrBookOutOfStock
	}

	if _, err := tx.Exec(ctx, `
		UPDATE books SET available_copies = available_copies - 1 WHERE id = $1
	`, req.BookID); err != nil {
		return nil, err
	}

	var borrowerID *string
	var foundID string
	if err := tx.QueryRow(ctx, `
		SELECT id FROM users WHERE LOWER(member_code) = LOWER(TRIM($1)) LIMIT 1
	`, req.MemberCode).Scan(&foundID); err == nil {
		borrowerID = &foundID
	}

	var loanID string
	err = tx.QueryRow(ctx, `
		INSERT INTO loans (
			book_id, borrower_id, borrower_name, member_code,
			reminder_email, reminder_enabled, borrowed_at, due_date,
			status, recorded_by
		)
		VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'active', $9)
		RETURNING id
	`,
		req.BookID,
		borrowerID,
		strings.TrimSpace(req.BorrowerName),
		strings.TrimSpace(req.MemberCode),
		strings.TrimSpace(req.ReminderEmail),
		req.ReminderEnabled,
		borrowedAt.Format("2006-01-02"),
		dueDate.Format("2006-01-02"),
		recordedBy,
	).Scan(&loanID)
	if err != nil {
		return nil, err
	}

	if req.ReminderEnabled {
		today := time.Now().Truncate(24 * time.Hour)
		schedules := []struct {
			reminderType string
			date         time.Time
		}{
			{"h_minus_3", dueDate.AddDate(0, 0, -3)},
			{"h_minus_1", dueDate.AddDate(0, 0, -1)},
			{"due_day", dueDate},
		}
		for _, s := range schedules {
			if !s.date.Before(today) {
				if _, err := tx.Exec(ctx, `
					INSERT INTO email_reminders (loan_id, recipient_email, reminder_type, scheduled_for, status)
					VALUES ($1, $2, $3, $4, 'pending')
				`, loanID, strings.TrimSpace(req.ReminderEmail), s.reminderType, s.date.Format("2006-01-02")); err != nil {
					return nil, err
				}
			}
		}
	}

	if err := tx.Commit(ctx); err != nil {
		return nil, err
	}

	return r.GetLoanDetailByID(ctx, loanID)
}

func (r *LoanRepository) MarkReturnedTx(ctx context.Context, loanID string) (*models.LoanDetail, error) {
	tx, err := r.pool.Begin(ctx)
	if err != nil {
		return nil, err
	}
	defer func() { _ = tx.Rollback(ctx) }()

	var bookID string
	var status string
	err = tx.QueryRow(ctx, `
		SELECT book_id, status FROM loans WHERE id = $1 FOR UPDATE
	`, loanID).Scan(&bookID, &status)
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return nil, ErrLoanNotFound
		}
		return nil, err
	}
	if status == "returned" {
		return nil, ErrAlreadyReturned
	}

	if _, err := tx.Exec(ctx, `
		UPDATE loans SET status = 'returned', returned_at = NOW() WHERE id = $1
	`, loanID); err != nil {
		return nil, err
	}

	if _, err := tx.Exec(ctx, `
		UPDATE email_reminders SET status = 'cancelled' WHERE loan_id = $1 AND status = 'pending'
	`, loanID); err != nil {
		return nil, err
	}

	if _, err := tx.Exec(ctx, `
		UPDATE books SET available_copies = LEAST(total_copies, available_copies + 1) WHERE id = $1
	`, bookID); err != nil {
		return nil, err
	}

	if err := tx.Commit(ctx); err != nil {
		return nil, err
	}

	return r.GetLoanDetailByID(ctx, loanID)
}

func (r *LoanRepository) CreateManualReminder(ctx context.Context, loanID, email, triggeredBy string) (string, error) {
	var id string
	err := r.pool.QueryRow(ctx, `
		INSERT INTO email_reminders (loan_id, recipient_email, reminder_type, scheduled_for, status, triggered_by)
		VALUES ($1, $2, 'manual', CURRENT_DATE, 'pending', $3)
		RETURNING id
	`, loanID, email, triggeredBy).Scan(&id)
	return id, err
}

func (r *LoanRepository) UpdateReminderStatus(ctx context.Context, reminderID, status string, errMsg *string) error {
	if status == "sent" {
		_, err := r.pool.Exec(ctx, `
			UPDATE email_reminders SET status = 'sent', sent_at = NOW(), error_message = NULL WHERE id = $1
		`, reminderID)
		return err
	}
	_, err := r.pool.Exec(ctx, `
		UPDATE email_reminders SET status = $2, error_message = $3 WHERE id = $1
	`, reminderID, status, errMsg)
	return err
}

func (r *LoanRepository) ListDuePendingReminders(ctx context.Context, limit int) ([]DueReminderJob, error) {
	if limit <= 0 || limit > 50 {
		limit = 20
	}
	rows, err := r.pool.Query(ctx, `
		SELECT
			er.id, er.loan_id, er.recipient_email, er.reminder_type,
			l.borrower_name, b.title, b.call_number,
			TO_CHAR(l.due_date, 'YYYY-MM-DD'),
			(l.due_date - CURRENT_DATE)::int
		FROM email_reminders er
		JOIN loans l ON l.id = er.loan_id
		JOIN books b ON b.id = l.book_id
		WHERE er.status = 'pending'
		  AND er.scheduled_for <= CURRENT_DATE
		  AND l.status = 'active'
		ORDER BY er.scheduled_for ASC
		LIMIT $1
	`, limit)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var jobs []DueReminderJob
	for rows.Next() {
		var j DueReminderJob
		if err := rows.Scan(
			&j.ReminderID, &j.LoanID, &j.RecipientEmail, &j.ReminderType,
			&j.BorrowerName, &j.BookTitle, &j.CallNumber, &j.DueDate, &j.DaysRemaining,
		); err != nil {
			return nil, err
		}
		jobs = append(jobs, j)
	}
	return jobs, rows.Err()
}
