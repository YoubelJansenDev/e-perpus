# Security Rules & Checklist (E-Perpus)

Dokumen ini memuat seluruh persyaratan keamanan wajib bagi pengembangan dan rilis **E-Perpus (Perpustakaan Karawang)** dengan stack **Golang + Next.js + PostgreSQL**, yang diambil khusus dari bagian keamanan *Checklist Pra-Peluncuran Aplikasi Web*.

## 01 Rahasia, Konfigurasi & Lingkungan
- **Simpan Semua API Key & Secret di Sisi Server:** Kredensial PostgreSQL, `JWT_SECRET`, `CSRF_SECRET`, dan API key / password SMTP email **wajib** hanya berada di backend Golang. Dilarang menaruh rahasia apa pun pada variabel `NEXT_PUBLIC_*` atau kode frontend Next.js.
- **Sembunyikan File `.env`, SQL Privat, dan File Rahasia:** Pastikan `.env`, `.env.*`, `*.pem`, `*.key`, serta file skema database privat `Backend/migrations/*.sql` (`Backend/**/*.sql`) terdaftar di `.gitignore` (baik di root, `Frontend/`, maupun `Backend/`) dan tidak pernah di-commit ke Git. Blokir akses ke file konfigurasi melalui konfigurasi reverse proxy/web server.
- **Matikan Mode Debug di Produksi:** Pastikan `APP_ENV=production`, `GIN_MODE=release` (jika memakai Gin), dan `NODE_ENV=production` aktif di lingkungan produksi.
- **Hapus Akun Uji Coba & Debug Flag:** Bersihkan akun dummy dengan password lemah, rute testing, serta feature flag pengembangan sebelum aplikasi dibuka untuk publik.
- **Matikan Directory Listing:** Pastikan web server / reverse proxy menonaktifkan directory listing (`autoindex off` di Nginx atau `Options -Indexes` di Apache).

## 02 Autentikasi, Kata Sandi & Sesi
- **Hashing Kata Sandi yang Kuat:** Dilarang menyimpan kata sandi dalam bentuk *plain text*, enkripsi dua arah, MD5, atau SHA-256. Wajib menggunakan **Argon2id** atau **bcrypt** (minimal cost factor `12`) menggunakan paket resmi `golang.org/x/crypto`.
- **Amankan Cookie Sesi & Proteksi CSRF:**
  - Simpan token sesi/autentikasi di cookie dengan atribut wajib: `HttpOnly`, `Secure` (wajib aktif di HTTPS/produksi), dan `SameSite=Lax` (atau `Strict` untuk panel admin).
  - Terapkan proteksi **anti-CSRF** (mis. Double Submit Cookie token / `X-CSRF-Token` + validasi header `Origin`) pada seluruh request mutasi (`POST`, `PUT`, `PATCH`, `DELETE`).
- **Rate Limiting pada Endpoint Sensitif:** Terapkan pembatasan frekuensi per IP dan/atau per akun pada:
  - Login pengunjung (`POST /api/auth/login`) dan pendaftaran akun (`POST /api/auth/register`) — maks. 5 percobaan gagal per menit.
  - Check-in kartu NFC (`POST /api/auth/nfc-checkin`) — mencegah brute-force / enumerasi UID kartu.
  - Login petugas/admin (`POST /api/admin/auth/login`) — maks. 5 percobaan gagal per menit.
  - Pengiriman pengingat email manual (`POST /api/admin/loans/:id/remind`) — mencegah penyalahgunaan spam email.

## 03 Otorisasi & Integritas Data Bisnis
- **Otorisasi Ketat & Pencegahan IDOR:**
  - Terapkan RBAC jelas antara `visitor` dan `admin` pada middleware backend Golang.
  - Pengunjung hanya boleh membaca profil/riwayat kunjungannya sendiri; setiap akses data berbasis ID wajib memverifikasi kepemilikan terhadap user yang sedang login.
  - Seluruh endpoint `/api/admin/*` wajib memeriksa sesi valid dan role `admin` di server.
- **Jangan Percaya Nilai Bisnis dari Browser:**
  - Jangan pernah mempercayai `role`, `available_copies`, `days_remaining`, `status` keterlambatan, atau jadwal reminder yang dikirim dari frontend.
  - Seluruh perhitungan stok buku, status peminjaman, dan sisa hari jatuh tempo wajib dihitung dan divalidasi di backend Golang berdasarkan data PostgreSQL.

## 04 Validasi Input, SQL Injection & XSS
- **Validasi Input di Sisi Server:** Validasi di frontend hanya untuk UX. Backend Golang wajib memvalidasi ulang tipe data, panjang string, format email, ISBN, jumlah eksemplar (`> 0`), rentang tanggal (`due_date >= borrowed_at`), dan karakter valid untuk UID NFC.
- **Pencegahan SQL Injection:** Seluruh kueri PostgreSQL di Golang **wajib** menggunakan *parameterized queries / prepared statements* (`$1, $2, ...` via `pgx/v5`). Dilarang keras menggabungkan input pengguna secara langsung ke string SQL (`fmt.Sprintf` pada query SQL).
- **Pencegahan XSS:** Di frontend Next.js, hindari `dangerouslySetInnerHTML`. Pastikan seluruh data pengguna (nama pengunjung, judul buku, catatan) di-render melalui output encoding default React.
- **Keamanan Upload File (Jika Ditambahkan Nanti):** Apabila suatu saat fitur unggah sampul buku/foto ditambahkan, batasi ukuran file (maks. 2 MB), validasi isi biner asli (**magic bytes**, bukan sekadar ekstensi/MIME), acak nama file menggunakan UUID, dan simpan di object storage terpisah di luar direktori eksekusi server.

## 05 Jaringan, API Eksternal & Error Handling
- **HTTPS Wajib di Seluruh Halaman:** Enkripsi seluruh trafik dengan TLS/HTTPS dan alihkan (redirect) otomatis semua permintaan HTTP ke HTTPS di produksi.
- **Kunci Pengaturan CORS:** Dilarang menggunakan `Access-Control-Allow-Origin: *` pada API yang membutuhkan autentikasi/cookie. Izinkan hanya origin resmi frontend Next.js melalui konfigurasi `ALLOWED_ORIGINS`. Ingat: CORS hanya proteksi browser dan **bukan** pengganti autentikasi/otorisasi server.
- **Pasang HTTP Security Headers:** Konfigurasikan header berikut pada Next.js / reverse proxy / middleware Golang:
  - `Content-Security-Policy (CSP)`
  - `Strict-Transport-Security (HSTS)` (di produksi HTTPS)
  - `X-Frame-Options: DENY`
  - `X-Content-Type-Options: nosniff`
  - `Referrer-Policy: strict-origin-when-cross-origin`
- **Timeout pada Panggilan API Eksternal:** Setiap koneksi ke server SMTP / penyedia email pihak ketiga wajib memiliki batas waktu (`context.WithTimeout`, 5–10 detik) agar backend tidak hang.
- **Jangan Mencatat Data Sensitif di Log:** Pastikan logger Golang tidak pernah mencetak password, token JWT/sesi, cookie, UID NFC mentah (mask bila perlu), atau kredensial SMTP.
- **Sembunyikan Stack Trace pada Error Produksi:** Pada galat 500, kembalikan pesan umum ramah pengguna (`"Terjadi kesalahan pada sistem, silakan coba lagi nanti"`). Detail galat dan stack trace hanya boleh disimpan pada log internal server.

## 06 Audit & Verifikasi Sebelum Rilis
- **Audit Dependensi Berkala:** Jalankan `npm audit` di `Frontend/` dan `govulncheck ./...` di `Backend/` sebelum rilis untuk mendeteksi paket rentan.
- **Uji Keamanan & Laporkan Celah Terbuka:** Sebelum rilis ke produksi, uji seluruh alur autentikasi, otorisasi admin/pengunjung, validasi input, dan keamanan cookie/CORS, lalu dokumentasikan secara transparan poin mana yang masih memerlukan tindakan manual (seperti setup SSL/HTTPS di server produksi).
