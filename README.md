# E-Perpus — Perpustakaan Karawang

Sistem informasi perpustakaan modern yang dirancang untuk membuat pengalaman kunjungan ke **Perpustakaan Karawang** menjadi lebih **nyaman, cepat, dan seamless** — mulai dari check-in pengunjung, pencarian koleksi buku, navigasi visual menuju rak buku melalui denah 2D, hingga manajemen peminjaman dan pengingat pengembalian buku via email oleh petugas.

---

## Konsep & Tujuan

Kunjungan ke perpustakaan konvensional sering terhambat oleh proses absensi manual, kebingungan mencari letak rak berdasarkan tema buku, serta kurangnya pemantauan jatuh tempo peminjaman. **E-Perpus** hadir sebagai jembatan digital yang menyatukan alur pengunjung dan petugas dalam satu ekosistem:

- **Untuk Pengunjung (Layar Kiosk / Web):** Datang, daftar atau absen dalam hitungan detik (baik dengan **Nama & Password** maupun **Kartu NFC Virtual**), menerima sambutan personal, mencari buku berdasarkan judul/penulis/tema, lalu dipandu langsung ke rak tujuan menggunakan **peta denah 2D tampak atas**.
- **Untuk Petugas / Admin:** Satu panel kerja terpusat untuk mendaftarkan koleksi buku baru, mencatat transaksi peminjaman lengkap dengan email pengingat, memantau sisa hari jatuh tempo secara real-time, serta mengirim pengingat langsung via email saat mengklik peminjam.

---

## Fitur Utama

### Sisi Pengunjung
- **Daftar Akun & Absen Kunjungan:**
  - Pendaftaran akun baru (`Nama lengkap`, `Password`, `Konfirmasi password`) yang otomatis menghasilkan `ID Anggota` (`ANG-XXXXX`) dan UID kartu NFC virtual.
  - Check-in menggunakan **Nama & Password** atau **Virtual NFC Hold** (tekan & tahan ikon NFC selama ~1,2 detik untuk simulasi pemindaian kartu sebelum integrasi reader fisik).
- **Sambutan Dinamis & Beranda:**
  - Pengguna baru: *"Selamat datang di Perpustakaan Karawang"*
  - Pengguna terdaftar: *"Selamat datang kembali, [Nama], di Perpustakaan Karawang"*
  - Bilah pencarian cepat dan kartu pintasan tema koleksi (**Kedokteran**, **Hukum**, **Novel**, **Sains**).
- **Katalog Buku Tersedia:**
  - Pencarian judul, penulis, nomor panggil, atau filter per tema dengan pengurutan dan paginasi.
  - Menampilkan ketersediaan eksemplar secara real-time dan tombol **`Arahkan saya ke rak tema buku ini`**.
- **Navigasi Denah Rak 2D (Top-Down):**
  - Denah perpustakaan tampak atas bergaya peta navigasi dengan sorotan rak tujuan, garis rute panah (`#294BB8`), informasi sisi (`kiri`/`kanan`), serta panduan langkah-demi-langkah.
  - Tombol **`Selesai, terima kasih banyak`** untuk kembali ke beranda utama.

### Sisi Petugas / Admin
- **Dashboard & Pemantauan Peminjaman Aktif:**
  - Ringkasan metrik: *Judul terdaftar*, *Peminjaman aktif*, dan *Tenggat ≤ 3 hari*.
  - Tabel peminjaman aktif dengan paginasi, pengurutan tenggat terdekat, dan indikator sisa waktu (`Terlambat X hari`, `Sisa X hari`).
- **Pop-up Detail Peminjaman & Pengingat Email:**
  - Klik baris/nama peminjam untuk membuka modal berisi data pengunjung, buku yang dipinjam, tanggal pinjam, jatuh tempo, serta riwayat pengingat email.
  - Aksi **`Ingatkan via email`** (pengiriman pengingat manual langsung) dan **`Tandai dikembalikan`** (memperbarui stok buku secara atomik).
- **Daftarkan Buku:** Form penambahan buku lengkap dengan pratinjau langsung `Lokasi di katalog`.
- **Catat Peminjaman:** Form pencatatan transaksi peminjaman dengan pilihan cepat anggota, opsi aktifkan pengingat email, dan pratinjau otomatis `Jadwal pengingat` (`H-3`, `H-1`, dan `Hari jatuh tempo`).

---

## Tech Stack

| Layer | Teknologi |
|-------|-----------|
| **Frontend** | Next.js (App Router), React, TypeScript, Tailwind CSS, Lucide React |
| **Backend** | Golang, `chi` router, `pgx/v5`, `bcrypt` (`golang.org/x/crypto`), JWT (`HttpOnly` cookie) |
| **Database** | PostgreSQL (skema DDL dikelola manual oleh pemilik proyek melalui DBeaver) |
| **Keamanan** | CSRF Double-Submit Cookie, Strict CORS, Rate Limiting, Parameterized Queries, Security Headers (CSP, HSTS, X-Frame-Options, X-Content-Type-Options), SMTP Timeout |

---

## Struktur Folder & Dokumentasi

```text
E-Perpus/
├── Docs/
│   ├── PRD.md               # Spesifikasi produk, alur fitur V1, dan out of scope
│   ├── DESIGN_SYSTEM.md     # Palet hex warna, tipografi (Newsreader + Plus Jakarta Sans), dan komponen
│   ├── ARCHITECTURE.md      # Arsitektur sistem, struktur folder, dan alur data
│   └── SECURITY.md          # Checklist keamanan wajib sebelum rilis produksi
├── Frontend/                # Aplikasi web Next.js (pengunjung & panel petugas)
├── Backend/                 # REST API Golang & background email reminder worker
├── AGENTS.md                # Pedoman kerja konsisten untuk AI coding agent
└── CLAUDE.md                # Pointer @AGENTS.md
```

> **Catatan Privasi:** File environment lokal (`.env`, `.env.local`) dan skema database privat (`Backend/migrations/*.sql`) sengaja diabaikan oleh `.gitignore` sehingga tidak ikut terunggah ke repositori publik.

---

## Panduan Menjalankan Secara Lokal

### Prasyarat
- **Node.js** 20+ & npm
- **Go** 1.22+
- **PostgreSQL** 13+ (disarankan memakai DBeaver untuk eksekusi skema database)

### 1. Siapkan Database PostgreSQL (`e-perpus`)
Buat database bernama `e-perpus` di PostgreSQL, lalu jalankan skema tabel dan data awal Anda secara manual melalui SQL Editor di DBeaver.

### 2. Konfigurasi Backend (`Backend/`)
```bash
cd Backend
cp .env.example .env
```
Sesuaikan nilai di `Backend/.env`:
- `DATABASE_URL` — arahkan ke database `e-perpus` Anda (`postgres://USERNAME:PASSWORD@localhost:5432/e-perpus?sslmode=disable`)
- `JWT_SECRET` — isi string acak minimal 32 karakter
- `SMTP_*` — opsional; biarkan `EMAIL_DRY_RUN=true` selama pengembangan lokal

Untuk membuat akun petugas/admin pertama (menghasilkan query `INSERT` ber-hash `bcrypt` untuk DBeaver):
```bash
go run ./cmd/create-admin -name "Petugas" -email "admin@contoh.local" -password "PasswordKuat123"
```

Jalankan server Backend:
```bash
go mod tidy
go run ./cmd/api
```

### 3. Konfigurasi & Jalankan Frontend (`Frontend/`)
```bash
cd Frontend
cp .env.example .env.local
npm install
npm run dev
```

Akses aplikasi di `http://localhost:3000`.
- Check-in Pengunjung: `/login`
- Daftar Akun Baru: `/register`
- Panel Petugas: `/admin/login`
