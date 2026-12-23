# Architecture

## 01 System Overview
```
Pengunjung (Layar Kiosk / Browser) & Petugas (Browser Admin)
    │  HTTPS + HttpOnly Cookie Session + CSRF Header
    ▼
Next.js Frontend (Frontend/ — App Router, TypeScript, Tailwind CSS)
    │  REST JSON API (Strict CORS, Server-side validation)
    ▼
Golang Backend API & Background Worker (Backend/ — Chi/Gin, pgx/v5)
    ├──► PostgreSQL Database (Dikelola & dieksekusi manual via DBeaver)
    └──► SMTP / Email Provider (Timeout 5–10s, Pengingat otomatis H-3/H-1/H-0 & manual)
```

## 02 Tech Stack
| Area | Tool |
|------|------|
| Frontend | Next.js (App Router), React, TypeScript, Tailwind CSS, Lucide React |
| Backend | Golang (Go 1.22+), `go-chi/chi` (atau `gin-gonic/gin`), `jackc/pgx/v5` |
| Database | PostgreSQL (query DDL/seed dieksekusi manual oleh user di DBeaver) |
| Auth & Security | JWT / Session Token dalam `HttpOnly; Secure; SameSite=Lax` Cookie, `Argon2id` / `bcrypt` (`golang.org/x/crypto`), RBAC (`visitor` & `admin`), CSRF Token |
| NFC Integration | **Virtual NFC Hold** sementara di browser (`onPointerDown`/`onPointerUp` press-and-hold ~1,2 detik) + endpoint `POST /api/auth/nfc-checkin` (siap diganti USB NFC Reader fisik nanti) |
| Email Reminder | Golang SMTP / Resend API client (dengan `context.WithTimeout`) + Go background scheduler/cron |
| Deployment | Frontend (Vercel / Node server di balik Nginx HTTPS), Backend Go binary (Linux/Docker di balik Nginx HTTPS), PostgreSQL |

## 03 Project Structure
```text
E-Perpus/
├── Docs/
│   ├── PRD.md                   # Spesifikasi produk, fitur V1, dan batasan scope
│   ├── DESIGN_SYSTEM.md         # Palet hex warna, tipografi, komponen, dan aturan UI
│   ├── ARCHITECTURE.md          # Arsitektur sistem, stack, alur data, dan API
│   └── SECURITY.md              # Checklist & aturan keamanan wajib (dari panduan keamanan)
├── Frontend/                    # Next.js (App Router + TypeScript + Tailwind)
│   ├── src/
│   │   ├── app/
│   │   │   ├── (auth)/          # /login (Nama & Password / NFC), /register, /admin/login
│   │   │   ├── (visitor)/       # /beranda, /katalog, /denah/[rackId]
│   │   │   └── admin/           # /admin/dashboard, /admin/books/new, /admin/loans/new
│   │   ├── components/
│   │   │   ├── ui/              # Button, Input, Badge, Card, Modal, Skeleton
│   │   │   ├── layout/          # VisitorNavbar, AdminSidebar, AuthSplitLayout
│   │   │   ├── map/             # LibraryFloorMap2D, RouteInstructions
│   │   │   └── admin/           # ActiveLoansTable, LoanDetailModal (pop-up + Ingatkan via email)
│   │   ├── lib/                 # API client (credentials: include + CSRF), formatters
│   │   ├── hooks/               # useAuth, useNfcScanner, useDebouncedSearch
│   │   └── types/               # TypeScript interfaces (User, Book, Rack, Loan)
│   └── public/                  # Aset statis & ilustrasi SVG
├── Backend/                     # Golang REST API + Email Reminder Worker
│   ├── cmd/api/main.go          # Entry point server HTTP & background email scheduler
│   ├── internal/
│   │   ├── config/              # Env loader (DB, JWT, SMTP, CORS, APP_ENV)
│   │   ├── database/            # Pool koneksi pgx/v5 (parameterized queries)
│   │   ├── middleware/          # Auth, RBAC, CORS, RateLimit, CSRF, SecurityHeaders, SafeLogger
│   │   ├── handlers/            # HTTP handlers (auth, books, racks, admin_loans, reminders)
│   │   ├── services/            # Business logic (check-in, loan stock calc, email dispatch)
│   │   ├── repositories/        # SQL queries terparameterisasi ke PostgreSQL
│   │   ├── models/              # Struct domain & request/response DTO + validasi
│   │   └── worker/              # Scheduler pengingat jatuh tempo (H-3, H-1, H-0)
│   └── migrations/              # File *.sql diabaikan oleh .gitignore (privat, dieksekusi manual di DBeaver)
│       ├── 001_init_schema.sql  # Query DDL PostgreSQL (untuk dieksekusi user di DBeaver)
│       └── 002_seed_data.sql    # Data awal tema, rak, dan contoh koleksi (opsional di DBeaver)
├── AGENTS.md                    # Aturan utama yang dibaca AI setiap sesi
└── CLAUDE.md                    # Pointer @AGENTS.md agar lintas AI tools konsisten
```

## 04 Data Flow

### 1. Check-in / Pendaftaran Pengunjung (Akun atau Kartu NFC)
1. Pengunjung mengisi form daftar akun / absen (Nama & Password) atau menahan (hold) ikon **Kartu NFC Virtual** di layar check-in selama ~1,2 detik (`onPointerDown` / `onPointerUp`).
2. Frontend mengirim request ke Golang (`POST /api/auth/register`, `POST /api/auth/login`, atau `POST /api/auth/nfc-checkin`).
3. Backend memvalidasi input, menerapkan rate-limit, memverifikasi password (`bcrypt`/`argon2id`) atau `nfc_card_uid`, lalu mencatat baris baru pada tabel `visits`.
4. Backend mengembalikan cookie sesi `HttpOnly` dan flag `is_new_user` (`true`/`false`).
5. Frontend mengarahkan ke `/beranda` dan menampilkan sambutan `"Selamat datang di Perpustakaan Karawang"` (baru) atau `"Selamat datang kembali, [Nama], di Perpustakaan Karawang"` (lama).

### 2. Pencarian Buku & Navigasi Denah Rak 2D
1. Pengunjung mengetik kata kunci atau memilih kartu tema (`Kedokteran`, `Hukum`, `Novel`, `Sains`) di `/beranda` atau `/katalog`.
2. Frontend memanggil `GET /api/books?q=...&theme=...&page=1&limit=12`.
3. Backend mengambil daftar buku dari PostgreSQL dengan status `available_copies > 0` beserta info rak dan mengembalikan hasil terpaginasi.
4. Pengunjung mengklik `"Arahkan saya ke rak tema buku ini"` → membuka `/denah/[rackCode]?bookId=...`.
5. Frontend memanggil `GET /api/racks/:code` untuk memuat koordinat 2D, jalur panah (`route_path_json`), posisi sisi (`kiri`/`kanan`), dan langkah petunjuk (`directions_json`), lalu merender peta 2D interaktif.
6. Pengunjung menekan `"Selesai, terima kasih banyak"` → kembali ke `/beranda`.

### 3. Panel Petugas — Daftarkan Buku & Catat Peminjaman
1. Petugas login melalui `/admin/login` (role `admin` diverifikasi di server).
2. **Daftarkan buku (`POST /api/admin/books`):** Server memvalidasi semua kolom, memeriksa keabsahan `theme_id` dan `rack_id`, lalu menyimpan buku dengan `available_copies = total_copies`.
3. **Catat peminjaman (`POST /api/admin/loans`):** Server menjalankan transaksi PostgreSQL (`BEGIN ... COMMIT`): memeriksa stok `available_copies > 0`, mengurangi `available_copies` sebanyak 1, menyimpan record ke `loans` beserta `reminder_email` & `reminder_enabled`, lalu membuat jadwal di `email_reminders` untuk `H-3`, `H-1`, dan `H-0`.
4. Background worker Golang berjalan periodik mengecek `email_reminders` yang jatuh jadwalnya dan mengirim email pengingat via SMTP/Email API dengan timeout 5–10 detik.

### 4. Pop-up Detail Peminjaman & Pengingat Email Manual (Admin)
1. Pada Dashboard Petugas (`/admin/dashboard`), frontend memuat metrik ringkasan (`GET /api/admin/dashboard/summary`) dan tabel peminjaman aktif (`GET /api/admin/loans?status=active&sort=due_date_asc&page=1`). Server menghitung `days_remaining` dan status (`overdue` / `due_soon` / `on_track`) secara real-time dari `due_date`.
2. Petugas mengklik baris/nama peminjam → frontend membuka **Modal Detail Peminjaman** (`GET /api/admin/loans/:id`) yang menampilkan data pengunjung, buku yang dipinjam, tanggal pinjam, jatuh tempo, dan riwayat pengingat.
3. Petugas menekan tombol **`Ingatkan via email`** → `POST /api/admin/loans/:id/remind` (dibatasi rate-limit agar tidak spam). Backend memicu pengiriman email pengingat langsung dengan timeout 10 detik, mencatat log pengiriman di `email_reminders`, dan mengembalikan konfirmasi sukses ke modal.
4. Jika buku telah dikembalikan, petugas dapat menekan **`Tandai dikembalikan`** → `PATCH /api/admin/loans/:id/return`, yang menandai `returned_at` dan mengembalikan `available_copies + 1` dalam satu transaksi DB.

## 05 Scalability
- **Modular & Layered Backend:** Pisahkan `handlers`, `services`, dan `repositories` di Golang agar perpindahan penyedia email (mis. SMTP ke Resend/SendGrid) atau penambahan fitur tidak mengubah handler HTTP.
- **Database Integrity:** Gunakan transaksi database atomik untuk peminjaman/pengembalian buku dan indeks PostgreSQL pada kolom pencarian (`books.title`, `books.author`, `loans.due_date`, `users.nfc_card_uid`).
- **Async Email Processing:** Pengiriman email pengingat otomatis dan manual dijalankan aman dengan batas waktu (`context.WithTimeout`) serta pencatatan status (`pending`, `sent`, `failed`) agar kegagalan layanan email tidak memblokir transaksi peminjaman.
- **Single Source of Truth:** Jangan menambahkan library, database tambahan, atau layanan eksternal baru tanpa memperbarui file ini terlebih dahulu.
