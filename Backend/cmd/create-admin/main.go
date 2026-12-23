package main

import (
	"flag"
	"fmt"
	"os"
	"strings"

	"e-perpus/backend/internal/services"
)

func main() {
	name := flag.String("name", "Petugas Perpustakaan", "Nama lengkap petugas/admin")
	email := flag.String("email", "", "Email login petugas/admin")
	password := flag.String("password", "", "Password petugas/admin (minimal 8 karakter)")
	flag.Parse()

	cleanName := strings.TrimSpace(*name)
	cleanEmail := strings.TrimSpace(*email)
	if len([]rune(cleanName)) < 2 {
		fmt.Fprintln(os.Stderr, "Error: -name wajib diisi (minimal 2 karakter).")
		os.Exit(1)
	}
	if !services.ValidateEmail(cleanEmail) {
		fmt.Fprintln(os.Stderr, "Error: -email wajib berupa format email yang valid.")
		os.Exit(1)
	}
	if len(*password) < 8 || len(*password) > 72 {
		fmt.Fprintln(os.Stderr, "Error: -password wajib 8–72 karakter.")
		os.Exit(1)
	}

	hash, err := services.HashPassword(*password)
	if err != nil {
		fmt.Fprintf(os.Stderr, "Error membuat hash password: %v\n", err)
		os.Exit(1)
	}

	escapedName := strings.ReplaceAll(cleanName, "'", "''")
	escapedEmail := strings.ReplaceAll(cleanEmail, "'", "''")

	fmt.Println("-- Jalankan query ini secara manual di DBeaver untuk menambahkan akun admin:")
	fmt.Printf(
		"INSERT INTO users (full_name, email, password_hash, role, is_active)\n"+
			"VALUES ('%s', '%s', '%s', 'admin', TRUE)\n"+
			"ON CONFLICT (email) DO UPDATE SET password_hash = EXCLUDED.password_hash, role = 'admin', is_active = TRUE;\n",
		escapedName, escapedEmail, hash,
	)
}
