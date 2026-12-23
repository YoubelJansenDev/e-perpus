package models

import "time"

type User struct {
	ID           string    `json:"id"`
	MemberCode   *string   `json:"member_code,omitempty"`
	FullName     string    `json:"full_name"`
	Email        *string   `json:"email,omitempty"`
	PasswordHash string    `json:"-"`
	NFCCardUID   *string   `json:"nfc_card_uid,omitempty"`
	Role         string    `json:"role"`
	IsActive     bool      `json:"is_active"`
	CreatedAt    time.Time `json:"created_at"`
	UpdatedAt    time.Time `json:"updated_at"`
}

type AuthResponse struct {
	User      User `json:"user"`
	IsNewUser bool `json:"is_new_user"`
}

type Theme struct {
	ID              string `json:"id"`
	Slug            string `json:"slug"`
	Name            string `json:"name"`
	Description     string `json:"description"`
	IconName        string `json:"icon_name"`
	AccentBgHex     string `json:"accent_bg_hex"`
	AccentFgHex     string `json:"accent_fg_hex"`
	PrimaryRackCode string `json:"primary_rack_code,omitempty"`
	BookCount       int    `json:"book_count"`
}

type RoutePoint struct {
	X int `json:"x"`
	Y int `json:"y"`
}

type DirectionStep struct {
	Step   int    `json:"step"`
	Title  string `json:"title"`
	Detail string `json:"detail"`
}

type Rack struct {
	ID             string          `json:"id"`
	Code           string          `json:"code"`
	Name           string          `json:"name"`
	Floor          int             `json:"floor"`
	PrimaryThemeID *string         `json:"primary_theme_id,omitempty"`
	ThemeSlug      string          `json:"theme_slug,omitempty"`
	ThemeName      string          `json:"theme_name,omitempty"`
	ZoneLabel      string          `json:"zone_label"`
	SideDirection  string          `json:"side_direction"`
	MapX           int             `json:"map_x"`
	MapY           int             `json:"map_y"`
	MapWidth       int             `json:"map_width"`
	MapHeight      int             `json:"map_height"`
	RoutePath      []RoutePoint    `json:"route_path"`
	Directions     []DirectionStep `json:"directions"`
}

type RackDetailResponse struct {
	Rack      Rack   `json:"rack"`
	FloorRacks []Rack `json:"floor_racks"`
}

type Book struct {
	ID              string    `json:"id"`
	Title           string    `json:"title"`
	Author          string    `json:"author"`
	ISBN            *string   `json:"isbn,omitempty"`
	CallNumber      string    `json:"call_number"`
	ThemeID         string    `json:"theme_id"`
	ThemeSlug       string    `json:"theme_slug"`
	ThemeName       string    `json:"theme_name"`
	RackID          string    `json:"rack_id"`
	RackCode        string    `json:"rack_code"`
	RackName        string    `json:"rack_name"`
	RackFloor       int       `json:"rack_floor"`
	TotalCopies     int       `json:"total_copies"`
	AvailableCopies int       `json:"available_copies"`
	CoverCode       string    `json:"cover_code"`
	CoverColorHex   string    `json:"cover_color_hex"`
	CreatedAt       time.Time `json:"created_at"`
	UpdatedAt       time.Time `json:"updated_at"`
}

type Loan struct {
	ID              string     `json:"id"`
	BookID          string     `json:"book_id"`
	BookTitle       string     `json:"book_title"`
	CallNumber      string     `json:"call_number"`
	RackCode        string     `json:"rack_code"`
	RackName        string     `json:"rack_name"`
	ThemeName       string     `json:"theme_name"`
	BorrowerID      *string    `json:"borrower_id,omitempty"`
	BorrowerName    string     `json:"borrower_name"`
	MemberCode      string     `json:"member_code"`
	ReminderEmail   string     `json:"reminder_email"`
	ReminderEnabled bool       `json:"reminder_enabled"`
	BorrowedAt      string     `json:"borrowed_at"`
	DueDate         string     `json:"due_date"`
	ReturnedAt      *time.Time `json:"returned_at,omitempty"`
	Status          string     `json:"status"`
	DaysRemaining   int        `json:"days_remaining"`
	DueStatus       string     `json:"due_status"`
	CreatedAt       time.Time  `json:"created_at"`
}

type EmailReminder struct {
	ID             string     `json:"id"`
	LoanID         string     `json:"loan_id"`
	RecipientEmail string     `json:"recipient_email"`
	ReminderType   string     `json:"reminder_type"`
	ScheduledFor   string     `json:"scheduled_for"`
	Status         string     `json:"status"`
	SentAt         *time.Time `json:"sent_at,omitempty"`
	ErrorMessage   *string    `json:"error_message,omitempty"`
	TriggeredBy    *string    `json:"triggered_by,omitempty"`
	CreatedAt      time.Time  `json:"created_at"`
}

type LoanDetail struct {
	Loan      Loan            `json:"loan"`
	Reminders []EmailReminder `json:"reminders"`
}

type DashboardSummary struct {
	TotalBooks  int `json:"total_books"`
	ActiveLoans int `json:"active_loans"`
	DueSoon     int `json:"due_soon"`
}

type MemberSummary struct {
	ID         string `json:"id"`
	MemberCode string `json:"member_code"`
	FullName   string `json:"full_name"`
	Email      string `json:"email,omitempty"`
}

type PaginationMeta struct {
	Page       int `json:"page"`
	Limit      int `json:"limit"`
	Total      int `json:"total"`
	TotalPages int `json:"total_pages"`
}

type PaginatedResponse[T any] struct {
	Data []T            `json:"data"`
	Meta PaginationMeta `json:"meta"`
}

type RegisterRequest struct {
	FullName        string `json:"full_name"`
	Password        string `json:"password"`
	ConfirmPassword string `json:"confirm_password"`
}

type VisitorLoginRequest struct {
	FullName string `json:"full_name"`
	Password string `json:"password"`
}

type NFCCheckInRequest struct {
	NFCCardUID string `json:"nfc_card_uid"`
}

type AdminLoginRequest struct {
	Email    string `json:"email"`
	Password string `json:"password"`
}

type CreateBookRequest struct {
	Title         string `json:"title"`
	Author        string `json:"author"`
	ISBN          string `json:"isbn"`
	ThemeID       string `json:"theme_id"`
	RackID        string `json:"rack_id"`
	TotalCopies   int    `json:"total_copies"`
	CallNumber    string `json:"call_number"`
	CoverCode     string `json:"cover_code"`
	CoverColorHex string `json:"cover_color_hex"`
}

type CreateLoanRequest struct {
	BorrowerName    string `json:"borrower_name"`
	MemberCode      string `json:"member_code"`
	BookID          string `json:"book_id"`
	BorrowedAt      string `json:"borrowed_at"`
	DueDate         string `json:"due_date"`
	ReminderEmail   string `json:"reminder_email"`
	ReminderEnabled bool   `json:"reminder_enabled"`
}

func ComputeLoanStatus(status string, daysRemaining int) string {
	if status == "returned" {
		return "returned"
	}
	if daysRemaining < 0 {
		return "overdue"
	}
	if daysRemaining <= 3 {
		return "due_soon"
	}
	return "on_track"
}
