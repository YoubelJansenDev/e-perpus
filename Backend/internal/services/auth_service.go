package services

import (
	"context"
	"errors"
	"net/mail"
	"strings"

	"e-perpus/backend/internal/models"
	"e-perpus/backend/internal/repositories"

	"golang.org/x/crypto/bcrypt"
)

const BcryptCost = 12

var (
	ErrInvalidCredentials = errors.New("nama lengkap atau password tidak sesuai")
	ErrAdminCredentials   = errors.New("email atau password petugas tidak sesuai")
	ErrNFCNotFound        = errors.New("kartu NFC belum terdaftar pada sistem")
	ErrNFCDisabled        = errors.New("mode NFC virtual sedang dinonaktifkan")
	ErrValidation         = errors.New("input tidak valid")
)

type ValidationError struct {
	Message string
}

func (e ValidationError) Error() string {
	return e.Message
}

type AuthService struct {
	users             *repositories.UserRepository
	virtualNFCEnabled bool
}

func NewAuthService(users *repositories.UserRepository, virtualNFCEnabled bool) *AuthService {
	return &AuthService{
		users:             users,
		virtualNFCEnabled: virtualNFCEnabled,
	}
}

func HashPassword(plain string) (string, error) {
	hashed, err := bcrypt.GenerateFromPassword([]byte(plain), BcryptCost)
	if err != nil {
		return "", err
	}
	return string(hashed), nil
}

func VerifyPassword(hash, plain string) bool {
	return bcrypt.CompareHashAndPassword([]byte(hash), []byte(plain)) == nil
}

func ValidateRegisterInput(req models.RegisterRequest) error {
	name := strings.TrimSpace(req.FullName)
	if len([]rune(name)) < 2 || len([]rune(name)) > 150 {
		return ValidationError{Message: "Nama lengkap wajib terdiri dari 2 sampai 150 karakter."}
	}
	if len(req.Password) < 8 || len(req.Password) > 72 {
		return ValidationError{Message: "Password wajib minimal 8 karakter dan maksimal 72 karakter."}
	}
	if req.Password != req.ConfirmPassword {
		return ValidationError{Message: "Konfirmasi password tidak cocok."}
	}
	return nil
}

func ValidateEmail(email string) bool {
	clean := strings.TrimSpace(email)
	if clean == "" || len(clean) > 255 {
		return false
	}
	parsed, err := mail.ParseAddress(clean)
	if err != nil {
		return false
	}
	return parsed.Address == clean
}

func (s *AuthService) RegisterVisitor(ctx context.Context, req models.RegisterRequest) (*models.AuthResponse, error) {
	if err := ValidateRegisterInput(req); err != nil {
		return nil, err
	}
	hash, err := HashPassword(req.Password)
	if err != nil {
		return nil, err
	}
	user, err := s.users.CreateVisitor(ctx, strings.TrimSpace(req.FullName), hash)
	if err != nil {
		return nil, err
	}
	return &models.AuthResponse{
		User:      *user,
		IsNewUser: true,
	}, nil
}

func (s *AuthService) LoginVisitor(ctx context.Context, req models.VisitorLoginRequest) (*models.AuthResponse, error) {
	name := strings.TrimSpace(req.FullName)
	if name == "" || req.Password == "" {
		return nil, ValidationError{Message: "Nama lengkap dan password wajib diisi."}
	}
	user, err := s.users.FindByFullName(ctx, name)
	if err != nil || user.Role != "visitor" {
		return nil, ErrInvalidCredentials
	}
	if !VerifyPassword(user.PasswordHash, req.Password) {
		return nil, ErrInvalidCredentials
	}
	if err := s.users.RecordVisit(ctx, user.ID, "password"); err != nil {
		return nil, err
	}
	return &models.AuthResponse{
		User:      *user,
		IsNewUser: false,
	}, nil
}

func (s *AuthService) NFCCheckIn(ctx context.Context, uid string) (*models.AuthResponse, error) {
	cleanUID := strings.TrimSpace(uid)
	if cleanUID == "" || len(cleanUID) > 128 {
		return nil, ValidationError{Message: "UID kartu NFC tidak valid."}
	}

	var user *models.User
	var err error

	if cleanUID == "VIRTUAL-AUTO" {
		if !s.virtualNFCEnabled {
			return nil, ErrNFCDisabled
		}
		user, err = s.users.FindLatestActiveVisitorWithNFC(ctx)
	} else {
		user, err = s.users.FindByNFCUID(ctx, cleanUID)
	}

	if err != nil {
		if errors.Is(err, repositories.ErrUserNotFound) {
			return nil, ErrNFCNotFound
		}
		return nil, err
	}

	if err := s.users.RecordVisit(ctx, user.ID, "nfc"); err != nil {
		return nil, err
	}
	return &models.AuthResponse{
		User:      *user,
		IsNewUser: false,
	}, nil
}

func (s *AuthService) LoginAdmin(ctx context.Context, req models.AdminLoginRequest) (*models.AuthResponse, error) {
	email := strings.TrimSpace(req.Email)
	if !ValidateEmail(email) || req.Password == "" {
		return nil, ValidationError{Message: "Email petugas dan password wajib diisi dengan benar."}
	}
	user, err := s.users.FindByEmail(ctx, email)
	if err != nil || user.Role != "admin" {
		return nil, ErrAdminCredentials
	}
	if !VerifyPassword(user.PasswordHash, req.Password) {
		return nil, ErrAdminCredentials
	}
	return &models.AuthResponse{
		User:      *user,
		IsNewUser: false,
	}, nil
}

func (s *AuthService) GetCurrentUser(ctx context.Context, userID string) (*models.User, error) {
	return s.users.FindByID(ctx, userID)
}
