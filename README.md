# E-Perpus (Perpustakaan Karawang)

**E-Perpus** adalah aplikasi web sistem perpustakaan terpadu (**Kiosk Pengunjung & Panel Petugas**) dengan tampilan **Editorial Warm Paper & Library Navy** (`Newsreader` + `Plus Jakarta Sans`) untuk **Perpustakaan Karawang**.

> **Konsep Utama:** E-Perpus dirancang untuk membuat pengalaman berkunjung ke perpustakaan menjadi **nyaman, cepat, dan seamless**. Pengunjung cukup daftar atau absen menggunakan **Nama & Password** maupun **Kartu NFC Virtual**, menerima sambutan dinamis, mencari koleksi buku yang tersedia berdasarkan judul/penulis/tema (**Kedokteran, Hukum, Novel, Sains**), lalu langsung dipandu menuju lokasi rak lewat **peta denah 2D tampak atas**. Di sisi petugas, seluruh pendaftaran buku, pencatatan peminjaman, pemantauan tenggat, hingga **pop-up detail peminjam dengan tombol `"Ingatkan via email"`** dikelola dari satu dashboard terpusat.

---

## Preview Desain UI

### Layanan Pengunjung (Kiosk & Katalog)

| Absen Kunjungan — Nama & Password | Absen Kunjungan — Kartu NFC |
| :---: | :---: |
| ![E-Perpus Absen Password](design/mockups/eperpus-login-password.png) | ![E-Perpus Absen NFC](design/mockups/eperpus-login-nfc.png) |

| Beranda — Pengunjung Baru | Beranda — Pengunjung Kembali |
| :---: | :---: |
| ![E-Perpus Beranda Baru](design/mockups/eperpus-beranda-baru.png) | ![E-Perpus Beranda Kembali](design/mockups/eperpus-beranda-kembali.png) |

| Katalog Buku Tersedia | Navigasi Denah Rak 2D (Top-Down) |
| :---: | :---: |
| ![E-Perpus Katalog](design/mockups/eperpus-katalog.png) | ![E-Perpus Denah 2D](design/mockups/eperpus-denah-2d.png) |

### Panel Petugas / Admin

| Dashboard Petugas — Ringkasan & Peminjaman Aktif |
| :---: |
| ![E-Perpus Dashboard Petugas](design/mockups/eperpus-admin-dashboard.png) |

| Daftarkan Buku & Lokasi Katalog | Catat Peminjaman & Jadwal Pengingat |
| :---: | :---: |
| ![E-Perpus Daftarkan Buku](design/mockups/eperpus-admin-daftar-buku.png) | ![E-Perpus Catat Peminjaman](design/mockups/eperpus-admin-catat-peminjaman.png) |

<details>
<summary>Lihat layar lainnya (Daftar Akun Pengunjung Baru)</summary>

| Daftar Akun Baru |
| :---: |
| ![E-Perpus Daftar Akun](design/mockups/eperpus-register.png) |

</details>

---

## Fitur Utama

- **Check-in Akun & Virtual NFC Hold:** Pengunjung dapat mendaftar akun baru (otomatis mendapat `ID Anggota` `ANG-XXXXX` dan UID kartu NFC) atau absen cepat dengan **Nama & Password** maupun menahan ikon **Kartu NFC Virtual** selama ~1,2 detik.
- **Sambutan Dinamis Perpustakaan Karawang:** Beranda otomatis menyesuaikan pesan sambutan antara pengunjung baru (*"Selamat datang di Perpustakaan Karawang"*) dan pengunjung kembali (*"Selamat datang kembali, [Nama], di Perpustakaan Karawang"*).
- **Katalog Buku Real-Time & Filter Tema:** Pencarian judul, penulis, nomor panggil, dan filter tema (**Kedokteran, Hukum, Novel, Sains**) yang menampilkan ketersediaan eksemplar langsung dari PostgreSQL dengan tombol **`Arahkan saya ke rak tema buku ini`**.
- **Denah Rak 2D Tampak Atas (Top-Down Map):** Peta navigasi visual dari titik *Layar pencarian* menuju rak tujuan lengkap dengan garis rute panah (`#294BB8`), penanda sisi rak (*kiri/kanan*), panduan langkah-demi-langkah, dan tombol **`Selesai, terima kasih banyak`** untuk kembali ke beranda.
- **Panel Petugas & Pemantauan Tenggat:** Dashboard metrik (*Judul terdaftar*, *Peminjaman aktif*, *Tenggat ≤ 3 hari*) beserta tabel peminjaman terpaginasi dengan indikator `Terlambat X hari` dan `Sisa X hari` yang dihitung di server.
- **Pop-up Detail Peminjaman & `"Ingatkan via email"`:** Klik baris peminjam pada tabel peminjaman aktif untuk membuka modal data pengunjung, buku yang dipinjam, tanggal pinjam, jatuh tempo, riwayat pengingat, tombol **`Ingatkan via email`** (pengingat manual langsung), serta **`Tandai dikembalikan`** (mengembalikan stok buku secara atomik).
- **Pengingat Email Otomatis (`H-3`, `H-1`, Jatuh Tempo):** Background worker di Golang menjadwalkan dan memproses pengingat pengembalian buku secara berkala (mendukung mode `EMAIL_DRY_RUN=true` untuk pengujian aman).

---

## Tech Stack

| Layer | Teknologi | Keterangan |
| :--- | :--- | :--- |
| **Frontend (Web & Kiosk)** | **Next.js (App Router)** | React 19, TypeScript ketat, Tailwind CSS, `lucide-react`, Same-Origin `/api` Proxy (`rewrites`), font `Newsreader` & `Plus Jakarta Sans` |
| **Backend REST API & Worker** | **Golang** | `chi/v5`, `pgx/v5`, `golang-jwt/jwt/v5`, `golang.org/x/crypto/bcrypt`, background email reminder scheduler |
| **Database** | **PostgreSQL** | Dikelola manual via **DBeaver**, transaksi ACID `BEGIN ... COMMIT` (`FOR UPDATE`) untuk stok buku & peminjaman |

---

## Fondasi Keamanan

Seluruh sistem dibangun mengacu pada checklist keamanan pada `Docs/SECURITY.md`:
- **Password Hashing:** **bcrypt** (cost factor `12`) — tanpa plain text, MD5, maupun SHA-256.
- **Autentikasi & Anti-CSRF:** Sesi **JWT** tersimpan pada cookie `HttpOnly`, `Secure` (produksi), `SameSite=Lax/Strict`, dilengkapi **Double-Submit CSRF Token** (`X-CSRF-Token`) + validasi header `Origin` pada seluruh request mutasi.
- **RBAC, Anti-IDOR & Server-Side Calculation:** Pemisahan ketat role `visitor` dan `admin` di middleware server; perhitungan stok tersedia, status keterlambatan, dan sisa hari jatuh tempo dilakukan sepenuhnya di backend dalam row-locked transaction (`FOR UPDATE`).
- **Proteksi API & Headers:** Rate limiting (`429 Too Many Requests`) pada login, registrasi, NFC check-in, dan tombol pengingat email; CORS whitelist ketat (tanpa `*`); 100% *parameterized queries* (`$1, $2` via `pgx/v5`, anti SQL Injection); timeout 8 detik pada panggilan SMTP; HTTP Security Headers (`CSP`, `HSTS`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`); safe logging tanpa token/password; serta pesan error 500 generik tanpa stack trace.
- **Secret Hygiene:** File `.env`, `.env.local`, dan skema `.sql` lokal (`Backend/migrations/*.sql`) diblokir di `.gitignore` dan tidak disertakan di repositori.

---

## Struktur Proyek

```text
E-Perpus/
├── Backend/            # Golang REST API (handlers -> services -> repositories), email worker, & CLI create-admin
├── Frontend/           # Next.js App Router (Check-in/NFC, Beranda, Katalog, Denah 2D, & Panel Petugas)
├── design/             # Referensi mockup UI layar pengunjung & panel petugas (design/mockups/)
├── Docs/               # PRD.md, DESIGN_SYSTEM.md, ARCHITECTURE.md, SECURITY.md
├── AGENTS.md           # Panduan kerja AI coding agent
└── CLAUDE.md           # Pointer @AGENTS.md
```

---

## Menjalankan Secara Lokal

### 1. Database (PostgreSQL via DBeaver)
Buat database bernama `e-perpus` di PostgreSQL, lalu jalankan skema tabel dan data awal Anda secara manual di SQL Editor **DBeaver**.

### 2. Backend (Golang)
Salin `Backend/.env.example` menjadi `Backend/.env`, isi `DATABASE_URL` serta `JWT_SECRET` minimal 32 karakter (biarkan `EMAIL_DRY_RUN=true` untuk pengujian lokal), lalu jalankan:

```powershell
cd Backend
go mod tidy
go test ./...

# (Opsional) Generate query INSERT akun admin ber-hash bcrypt untuk DBeaver
go run ./cmd/create-admin -name "Petugas" -email "admin@eperpus.local" -password "PasswordKuat123"

# Jalankan server API (port 8080)
go run ./cmd/api
```

### 3. Frontend (Next.js)
Salin `Frontend/.env.example` menjadi `Frontend/.env.local`, lalu jalankan:

```powershell
cd Frontend
npm install
npm run lint
npm run build

# Jalankan mode development (port 3000)
npm run dev
```

Buka `http://localhost:3000` di browser (`/login` untuk check-in pengunjung, `/register` untuk daftar akun baru, dan `/admin/login` untuk panel petugas).
