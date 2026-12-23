package services

import (
	"context"
	"fmt"
	"log"
	"net"
	"net/smtp"
	"strings"
	"time"

	"e-perpus/backend/internal/config"
)

type LoanReminderMessage struct {
	To            string
	BorrowerName  string
	BookTitle     string
	CallNumber    string
	DueDate       string
	DaysRemaining int
	ReminderType  string
}

type EmailService struct {
	cfg *config.Config
}

func NewEmailService(cfg *config.Config) *EmailService {
	return &EmailService{cfg: cfg}
}

func (s *EmailService) SendLoanReminder(ctx context.Context, msg LoanReminderMessage) error {
	if !ValidateEmail(msg.To) {
		return ValidationError{Message: "Alamat email tujuan tidak valid."}
	}

	subject, body := buildReminderEmail(msg)

	// Local dry-run mode when SMTP is not configured
	if s.cfg.SMTPHost == "" && !s.cfg.IsProduction() && s.cfg.EmailDryRun {
		log.Printf("[EMAIL-DRY-RUN] Pengingat '%s' disimulasikan ke %s untuk buku '%s' (jatuh tempo: %s)",
			msg.ReminderType, maskEmail(msg.To), msg.BookTitle, msg.DueDate)
		return nil
	}
	if s.cfg.SMTPHost == "" {
		return fmt.Errorf("konfigurasi SMTP belum diatur di server")
	}

	// Enforce 8-second timeout on external SMTP call (Security Checklist Poin 11)
	sendCtx, cancel := context.WithTimeout(ctx, 8*time.Second)
	defer cancel()

	addr := fmt.Sprintf("%s:%d", s.cfg.SMTPHost, s.cfg.SMTPPort)
	dialer := &net.Dialer{Timeout: 8 * time.Second}
	conn, err := dialer.DialContext(sendCtx, "tcp", addr)
	if err != nil {
		return fmt.Errorf("gagal menghubungi server email")
	}
	defer conn.Close()

	if deadline, ok := sendCtx.Deadline(); ok {
		_ = conn.SetDeadline(deadline)
	}

	client, err := smtp.NewClient(conn, s.cfg.SMTPHost)
	if err != nil {
		return fmt.Errorf("gagal memulai sesi SMTP")
	}
	defer func() { _ = client.Quit() }()

	if s.cfg.SMTPUser != "" && s.cfg.SMTPPass != "" {
		auth := smtp.PlainAuth("", s.cfg.SMTPUser, s.cfg.SMTPPass, s.cfg.SMTPHost)
		if err := client.Auth(auth); err != nil {
			return fmt.Errorf("autentikasi SMTP gagal")
		}
	}

	fromAddr := extractEnvelopeAddress(s.cfg.SMTPFrom)
	if err := client.Mail(fromAddr); err != nil {
		return fmt.Errorf("pengirim email ditolak server SMTP")
	}
	if err := client.Rcpt(msg.To); err != nil {
		return fmt.Errorf("penerima email ditolak server SMTP")
	}

	wc, err := client.Data()
	if err != nil {
		return fmt.Errorf("gagal menyiapkan isi email")
	}

	rawMsg := strings.Join([]string{
		fmt.Sprintf("From: %s", s.cfg.SMTPFrom),
		fmt.Sprintf("To: %s", msg.To),
		fmt.Sprintf("Subject: %s", sanitizeHeader(subject)),
		"MIME-Version: 1.0",
		"Content-Type: text/plain; charset=UTF-8",
		"",
		body,
	}, "\r\n")

	if _, err := wc.Write([]byte(rawMsg)); err != nil {
		_ = wc.Close()
		return fmt.Errorf("gagal mengirim isi email")
	}
	return wc.Close()
}

func buildReminderEmail(msg LoanReminderMessage) (string, string) {
	statusText := fmt.Sprintf("jatuh tempo dalam %d hari (%s)", msg.DaysRemaining, msg.DueDate)
	if msg.DaysRemaining == 0 {
		statusText = fmt.Sprintf("jatuh tempo HARI INI (%s)", msg.DueDate)
	} else if msg.DaysRemaining < 0 {
		statusText = fmt.Sprintf("telah TERLAMBAT %d hari (seharusnya kembali %s)", -msg.DaysRemaining, msg.DueDate)
	}

	subject := fmt.Sprintf("Pengingat Pengembalian Buku: %s — Perpustakaan Karawang", msg.BookTitle)
	body := fmt.Sprintf(
		"Halo %s,\n\n"+
			"Ini adalah pengingat dari E-Perpus Perpustakaan Karawang mengenai buku yang sedang Anda pinjam:\n\n"+
			"- Judul Buku   : %s\n"+
			"- Nomor Panggil: %s\n"+
			"- Batas Waktu  : %s\n\n"+
			"Status saat ini: %s.\n\n"+
			"Mohon kembalikan buku tepat waktu agar pengunjung lain dapat ikut memanfaatkannya.\n"+
			"Terima kasih telah berkunjung ke Perpustakaan Karawang.\n\n"+
			"Salam hangat,\nPetugas Perpustakaan Karawang",
		msg.BorrowerName,
		msg.BookTitle,
		msg.CallNumber,
		msg.DueDate,
		statusText,
	)
	return subject, body
}

func sanitizeHeader(v string) string {
	v = strings.ReplaceAll(v, "\r", "")
	v = strings.ReplaceAll(v, "\n", "")
	return v
}

func extractEnvelopeAddress(from string) string {
	start := strings.Index(from, "<")
	end := strings.Index(from, ">")
	if start >= 0 && end > start {
		return strings.TrimSpace(from[start+1 : end])
	}
	return strings.TrimSpace(from)
}

func maskEmail(email string) string {
	parts := strings.SplitN(email, "@", 2)
	if len(parts) != 2 {
		return "***"
	}
	local := parts[0]
	if len(local) <= 2 {
		return "**@" + parts[1]
	}
	return local[:2] + "***@" + parts[1]
}
