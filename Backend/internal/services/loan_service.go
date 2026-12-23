package services

import (
	"context"
	"strings"
	"time"

	"e-perpus/backend/internal/models"
	"e-perpus/backend/internal/repositories"

	"github.com/google/uuid"
)

type LoanService struct {
	loans *repositories.LoanRepository
	email *EmailService
}

func NewLoanService(loans *repositories.LoanRepository, email *EmailService) *LoanService {
	return &LoanService{loans: loans, email: email}
}

func (s *LoanService) CreateLoan(ctx context.Context, req models.CreateLoanRequest, recordedBy string) (*models.LoanDetail, error) {
	if len([]rune(strings.TrimSpace(req.BorrowerName))) < 2 || len([]rune(strings.TrimSpace(req.BorrowerName))) > 150 {
		return nil, ValidationError{Message: "Nama peminjam wajib terdiri dari 2 sampai 150 karakter."}
	}
	if len(strings.TrimSpace(req.MemberCode)) < 2 || len(strings.TrimSpace(req.MemberCode)) > 32 {
		return nil, ValidationError{Message: "ID anggota wajib diisi."}
	}
	if _, err := uuid.Parse(strings.TrimSpace(req.BookID)); err != nil {
		return nil, ValidationError{Message: "Pilihan buku tidak valid."}
	}
	if !ValidateEmail(req.ReminderEmail) {
		return nil, ValidationError{Message: "Alamat email pengingat tidak valid."}
	}

	borrowedAt, err := time.Parse("2006-01-02", strings.TrimSpace(req.BorrowedAt))
	if err != nil {
		return nil, ValidationError{Message: "Format tanggal pinjam tidak valid (gunakan YYYY-MM-DD)."}
	}
	dueDate, err := time.Parse("2006-01-02", strings.TrimSpace(req.DueDate))
	if err != nil {
		return nil, ValidationError{Message: "Format tanggal jatuh tempo tidak valid (gunakan YYYY-MM-DD)."}
	}
	if dueDate.Before(borrowedAt) {
		return nil, ValidationError{Message: "Tanggal jatuh tempo tidak boleh lebih awal dari tanggal pinjam."}
	}

	return s.loans.CreateLoanTx(ctx, req, borrowedAt, dueDate, recordedBy)
}

func (s *LoanService) SendManualReminder(ctx context.Context, loanID, triggeredBy string) (*models.LoanDetail, error) {
	detail, err := s.loans.GetLoanDetailByID(ctx, loanID)
	if err != nil {
		return nil, err
	}
	if detail.Loan.Status == "returned" {
		return nil, ValidationError{Message: "Buku sudah dikembalikan sehingga tidak perlu diingatkan lagi."}
	}

	reminderID, err := s.loans.CreateManualReminder(ctx, detail.Loan.ID, detail.Loan.ReminderEmail, triggeredBy)
	if err != nil {
		return nil, err
	}

	errSend := s.email.SendLoanReminder(ctx, LoanReminderMessage{
		To:            detail.Loan.ReminderEmail,
		BorrowerName:  detail.Loan.BorrowerName,
		BookTitle:     detail.Loan.BookTitle,
		CallNumber:    detail.Loan.CallNumber,
		DueDate:       detail.Loan.DueDate,
		DaysRemaining: detail.Loan.DaysRemaining,
		ReminderType:  "manual",
	})

	if errSend != nil {
		msg := errSend.Error()
		_ = s.loans.UpdateReminderStatus(ctx, reminderID, "failed", &msg)
		return nil, errSend
	}

	if err := s.loans.UpdateReminderStatus(ctx, reminderID, "sent", nil); err != nil {
		return nil, err
	}
	return s.loans.GetLoanDetailByID(ctx, loanID)
}

func (s *LoanService) ProcessDueReminders(ctx context.Context) error {
	jobs, err := s.loans.ListDuePendingReminders(ctx, 20)
	if err != nil {
		return err
	}
	for _, job := range jobs {
		errSend := s.email.SendLoanReminder(ctx, LoanReminderMessage{
			To:            job.RecipientEmail,
			BorrowerName:  job.BorrowerName,
			BookTitle:     job.BookTitle,
			CallNumber:    job.CallNumber,
			DueDate:       job.DueDate,
			DaysRemaining: job.DaysRemaining,
			ReminderType:  job.ReminderType,
		})
		if errSend != nil {
			msg := errSend.Error()
			_ = s.loans.UpdateReminderStatus(ctx, job.ReminderID, "failed", &msg)
			continue
		}
		_ = s.loans.UpdateReminderStatus(ctx, job.ReminderID, "sent", nil)
	}
	return nil
}
