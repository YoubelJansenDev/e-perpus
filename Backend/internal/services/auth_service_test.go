package services

import (
	"testing"

	"e-perpus/backend/internal/models"
)

func TestPasswordHashAndVerify(t *testing.T) {
	plain := "RahasiaKarawang123!"
	hash, err := HashPassword(plain)
	if err != nil {
		t.Fatalf("HashPassword failed: %v", err)
	}
	if hash == plain {
		t.Fatal("password hash must not equal plaintext")
	}
	if !VerifyPassword(hash, plain) {
		t.Fatal("expected VerifyPassword to succeed for matching password")
	}
	if VerifyPassword(hash, "SalahPassword123") {
		t.Fatal("expected VerifyPassword to fail for wrong password")
	}
}

func TestValidateRegisterInput(t *testing.T) {
	if err := ValidateRegisterInput(models.RegisterRequest{
		FullName:        "Nabila Putri",
		Password:        "Password123",
		ConfirmPassword: "Password123",
	}); err != nil {
		t.Fatalf("expected valid input, got error: %v", err)
	}

	if err := ValidateRegisterInput(models.RegisterRequest{
		FullName:        "A",
		Password:        "Password123",
		ConfirmPassword: "Password123",
	}); err == nil {
		t.Fatal("expected error for too short name")
	}

	if err := ValidateRegisterInput(models.RegisterRequest{
		FullName:        "Nabila Putri",
		Password:        "short",
		ConfirmPassword: "short",
	}); err == nil {
		t.Fatal("expected error for too short password")
	}

	if err := ValidateRegisterInput(models.RegisterRequest{
		FullName:        "Nabila Putri",
		Password:        "Password123",
		ConfirmPassword: "DifferentPassword",
	}); err == nil {
		t.Fatal("expected error for mismatched confirmation password")
	}
}

func TestValidateEmail(t *testing.T) {
	if !ValidateEmail("nabila.putri@example.com") {
		t.Fatal("expected valid email")
	}
	if ValidateEmail("not-an-email") {
		t.Fatal("expected invalid email")
	}
	if ValidateEmail("Nabila <nabila@example.com>") {
		t.Fatal("expected display-name format to be rejected as raw email input")
	}
}
