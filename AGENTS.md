# Agent Instructions

## 01 Purpose
File ini memberikan konteks, batasan, dan aturan kerja bagi AI coding agent saat mengembangkan proyek **E-Perpus (Perpustakaan Karawang)**. Ikuti seluruh instruksi ini di setiap sesi sebelum menulis kode.

## 02 Before You Start
- Baca `Docs/PRD.md` untuk memahami fitur V1, alur pengguna, dan hal yang berada di luar cakupan (Out of Scope).
- Baca `Docs/DESIGN_SYSTEM.md` sebelum membuat atau mengubah komponen UI apa pun.
- Baca `Docs/ARCHITECTURE.md` sebelum membuat file, endpoint, atau menambahkan dependensi baru.
- Baca `Docs/SECURITY.md` sebelum menulis kode autentikasi, API, kueri database, atau konfigurasi server.
- Periksa komponen dan utilitas yang sudah ada di `Frontend/` dan `Backend/` sebelum membuat yang baru.

## 03 General Rules
- **Tech Stack Terkunci:** Frontend menggunakan **Next.js (App Router) + TypeScript + Tailwind CSS** di folder `Frontend/`; Backend menggunakan **Golang** di folder `Backend/`; Database menggunakan **PostgreSQL**. Jangan menambahkan database kedua atau framework backend lain.
- **Eksekusi Database Manual oleh User:** Jangan menjalankan migrasi atau perintah eksekusi DDL langsung ke database PostgreSQL. Setiap perubahan skema database wajib ditulis sebagai file SQL bersih di `Backend/migrations/` dan diberikan kepada user untuk dieksekusi sendiri melalui DBeaver.
- **Patuhi Design System:** Gunakan tepat kode warna hex, tipografi (`Newsreader` + `Plus Jakarta Sans`), radius, dan pola komponen dari `Docs/DESIGN_SYSTEM.md`. Jangan mengarang warna baru.
- **Tetap Sesuai PRD:** Bangun hanya fitur yang tercantum di `Docs/PRD.md` (termasuk modal pop-up detail peminjaman dengan aksi `"Ingatkan via email"` saat admin mengklik peminjam). Tanyakan kepada user sebelum menambahkan fitur di luar PRD.
- **Modular & Rapi:** Satu komponen/file satu tanggung jawab yang jelas. Jangan membuat file yang tidak diperlukan.

## 04 Code Guidelines
- **Frontend (`Frontend/`):**
  - Gunakan TypeScript ketat (hindari `any`) dan React functional components.
  - Gunakan penamaan komponen, fungsi, dan variabel yang jelas serta bermakna.
  - Tangani loading state (skeleton UI), empty state, dan error state di setiap halaman/tabel.
  - Pastikan semua halaman responsif untuk desktop/kiosk, tablet, dan mobile.
  - Gunakan teks UI Bahasa Indonesia yang konsisten dengan desain referensi (mis. `"Arahkan saya ke rak tema buku ini"`, `"Selesai, terima kasih banyak"`, `"Ingatkan via email"`).
- **Backend (`Backend/`):**
  - Pisahkan tanggung jawab ke layer `handlers`, `services`, `repositories`, `middleware`, dan `models`.
  - Selalu propagasikan `context.Context` pada pemanggilan database dan layanan email eksternal.
  - Kembalikan format JSON respons error dan sukses yang konsisten tanpa membocorkan detail internal server.

## 05 Security
Wajib terapkan seluruh aturan keamanan utama berikut (detail lengkap lihat `Docs/SECURITY.md`):
- **Rahasia di Server Saja:** Jangan pernah menaruh API key, kredensial SMTP, DB password, atau secret JWT di frontend (`NEXT_PUBLIC_*`) atau hardcode di kode; gunakan `.env` dan pastikan `.env` serta `Backend/migrations/*.sql` (`Backend/**/*.sql`) masuk `.gitignore`.
- **Hashing Kata Sandi:** Wajib hash password dengan **Argon2id** atau **bcrypt** (cost ≥ 12) — dilarang keras MD5, SHA-256, atau plain text.
- **SQL Injection & XSS:** Wajib gunakan *parameterized queries* (`$1, $2` via `pgx/v5`) untuk semua query PostgreSQL dan hindari `dangerouslySetInnerHTML` di frontend.
- **Otorisasi & Anti-IDOR:** Verifikasi sesi dan role (`visitor` vs `admin`) di server pada setiap endpoint; pengguna hanya boleh mengakses datanya sendiri, dan jangan pernah mempercayai stok, status keterlambatan, atau role yang dikirim dari browser.
- **Validasi Input Server:** Validasi seluruh input form dan API (email, panjang teks, jumlah eksemplar, tanggal, UID NFC) di backend Golang.
- **Cookie, CSRF & CORS:** Gunakan cookie sesi `HttpOnly`, `Secure` (prod), `SameSite=Lax/Strict`, proteksi anti-CSRF pada request mutasi, dan kunci CORS hanya ke origin resmi frontend (bukan `*`).
- **Rate Limiting & Timeout:** Terapkan rate limit pada login, register, NFC check-in, dan tombol `"Ingatkan via email"`; pasang timeout 5–10 detik pada panggilan SMTP/email eksternal.
- **Logging, Error & Headers:** Jangan pernah mencetak password, token, atau secret di log; sembunyikan stack trace di respons error produksi; matikan mode debug di produksi; pasang HTTP security headers (`CSP`, `HSTS`, `X-Frame-Options`, `X-Content-Type-Options`); audit dependensi (`npm audit`, `govulncheck ./...`).

## 06 Useful Commands
```bash
# Frontend (jalankan dari folder Frontend/)
npm install          # Install dependencies
npm run dev          # Jalankan Next.js dev server
npm run build        # Build produksi & cek type error
npm run lint         # Cek ESLint
npm audit            # Audit kerentanan dependensi frontend

# Backend (jalankan dari folder Backend/)
go mod tidy          # Sinkronisasi modul Go
go run ./cmd/api     # Jalankan backend Golang dev server
go test ./...        # Jalankan unit test backend
go build ./cmd/api   # Build binary produksi
govulncheck ./...    # Audit kerentanan dependensi Go
```

## 07 When Unsure
- Periksa `Docs/PRD.md`, `Docs/DESIGN_SYSTEM.md`, `Docs/ARCHITECTURE.md`, dan `Docs/SECURITY.md` terlebih dahulu.
- Lihat pola yang sudah diterapkan di kode `Frontend/` atau `Backend/` yang ada.
- Tanyakan kepada user sebelum membuat keputusan arsitektur besar, mengubah skema database, atau menambah fitur baru.
