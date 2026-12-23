# Design System

## 01 Brand Identity
Tenang, editorial, ramah, bersih, dan terpercaya — memadukan kehangatan ruang baca kertas (`#F9F8F4`) dengan kewibawaan navy perpustakaan (`#17264F`) dan kejelasan navigasi biru modern (`#294BB8`).

## 02 Colour Palette
Semua kode warna di bawah ini diambil langsung dari desain UI E-Perpus Perpustakaan Karawang.

### Core & Surface
| Name | Hex | Use for |
|------|-----|---------|
| Primary Navy | `#17264F` | Panel kiri halaman auth, banner hero beranda, sidebar panel petugas |
| Navy Surface | `#344B8B` | Item navigasi aktif di sidebar petugas, kotak logo di atas latar gelap |
| Ink Heading | `#172349` | Teks judul utama (H1, H2, H3), angka KPI, nama buku & teks penting |
| Accent Blue | `#294BB8` | Tombol utama (CTA), tautan aktif, garis rute denah 2D, tab aktif |
| Accent Soft | `#EDF1FF` | Latar pill aktif navbar, ikon kotak kategori/NFC, area pratinjau sampul buku |
| Map Highlight | `#DFE7FF` | Sorotan rak tujuan pada denah perpustakaan 2D |
| Gold Accent | `#E5A65F` | Kicker label di latar gelap (`PERPUSTAKAAN KARAWANG`, `KUNJUNGAN TERCATAT`), aksen ilustrasi buku |
| Page Background | `#F9F8F4` | Latar belakang utama seluruh halaman (warm paper ivory) |
| Card Surface | `#FFFFFF` | Latar kartu konten, form, tabel, modal pop-up, top navbar |
| Footer Surface | `#F0EFE9` | Latar footer halaman pengunjung dan area dasar denah |
| Table Header | `#EDF0F7` | Latar header tabel peminjaman aktif dan segmented control |
| Row Subtle | `#F8F9FC` | Latar baris selang-seling / hover tabel |
| Border | `#DCE1EC` | Garis tepi kartu, input form, tombol sekunder, pemisah navbar |
| Muted Text | `#55617C` | Subjudul, label deskripsi, nama penulis, teks tabel sekunder |
| Placeholder Text | `#6A748C` | Teks placeholder input dan caption ringan |

### Semantic Status
| Name | Surface Hex | Text Hex | Use for |
|------|-------------|----------|---------|
| Success | `#E3F3EB` | `#21664F` | Badge eksemplar tersedia, `Sisa > 3 hari`, `AKTIF SETELAH DISIMPAN` |
| Warning | `#FFEBD9` | `#945527` | Badge `Sisa 1–3 hari`, ikon metrik `Tenggat ≤ 3 hari` |
| Error / Overdue | `#FBE3E3` | `#922C38` | Badge `Terlambat X hari`, pesan validasi error, aksi gagal |

### Theme Category Icon Tints
| Theme | Surface Hex | Icon Hex |
|-------|-------------|----------|
| Kedokteran | `#E6EEFF` | `#294BB8` |
| Hukum | `#F7EBD9` | `#945527` |
| Novel | `#ECEBFF` | `#4868CF` |
| Sains | `#E4F1E9` | `#21664F` |

## 03 Typography
- **Display / Serif Font:** `Newsreader` (fallback `Georgia, serif`) — digunakan untuk judul utama halaman, hero sambutan, angka KPI besar, dan judul tema pada panel denah.
- **UI / Sans Font:** `Plus Jakarta Sans` (fallback `Inter, system-ui, sans-serif`) — digunakan untuk navigasi, isi teks, form, label, tabel, badge, dan tombol.

| Token | Font | Size | Weight | Line Height | Usage |
|-------|------|------|--------|-------------|-------|
| Display Hero | Serif | `40px`–`48px` | 500 (Medium) | 1.15 | Hero beranda & panel kiri auth |
| H1 Page Title | Serif | `32px`–`36px` | 500 (Medium) | 1.20 | Judul halaman (`Katalog buku`, `Dashboard petugas`, `Petunjuk ke rak`) |
| H2 Section | Serif | `24px`–`28px` | 500 (Medium) | 1.25 | Judul seksi (`Jelajahi berdasarkan tema`, nama tema di denah) |
| H3 Card Title | Sans | `18px`–`20px` | 700 (Bold) | 1.35 | Judul kartu (`Informasi buku`, `Peminjaman aktif`, judul buku di katalog) |
| KPI Number | Serif | `36px` | 500 (Medium) | 1.10 | Angka ringkasan dashboard (`1.248`, `36`, `8`) |
| Body | Sans | `14px`–`15px` | 400 (Regular) | 1.50 | Teks deskripsi, sel tabel, teks form |
| Label | Sans | `13px`–`14px` | 600 (Semibold) | 1.40 | Label input, nama tombol, item navigasi |
| Kicker / Badge | Sans | `11px`–`12px` | 700 (Bold) | 1.20 | Uppercase tracked (`0.06em`) kicker & pill status |

## 04 Spacing
Gunakan skala berbasis **8px**: `4px`, `8px`, `12px`, `16px`, `24px`, `32px`, `48px`, `64px`.
- Padding dalam kartu standar: `24px`.
- Jarak antar kartu / grid gap: `16px`–`24px`.
- Padding halaman utama desktop: `32px` vertikal, `48px` horizontal (container maks `1200px` untuk pengunjung).
- Lebar sidebar panel petugas: `240px` fixed di desktop.

## 05 Border Radius
- **Pills & Status Badges:** `9999px` (full rounded)
- **Buttons & Inputs:** `10px`
- **Small Boxes (Icon container, Segmented tab):** `10px`–`12px`
- **Cards & Modal Dialogs:** `16px`
- **Hero Banner Container:** `18px`

## 06 Components
- **Primary Button:** Latar `#294BB8`, teks `#FFFFFF`, font semibold `14px`, padding `10px 18px`, radius `10px`, hover `#1F3C96`.
- **Secondary / Outline Button:** Latar `#FFFFFF`, border `1px solid #DCE1EC`, teks `#294BB8` (atau `#172349` untuk batal), radius `10px`, hover latar `#EDF1FF`.
- **Inputs & Select:** Latar `#FFFFFF`, border `1px solid #DCE1EC`, radius `10px`, tinggi `44px`, padding horizontal `14px`, teks `#172349`, placeholder `#6A748C`, focus ring `2px solid #294BB8`.
- **Segmented Control (Nama & Password / Kartu NFC):** Kontainer `#EDF0F7`, radius `12px`, padding `4px`; item aktif latar `#FFFFFF` teks `#294BB8` dengan shadow halus.
- **Cards:** Latar `#FFFFFF`, border `1px solid #DCE1EC`, radius `16px`, tanpa drop shadow berat (flat & crisp).
- **Top Navbar (Pengunjung):** Tinggi `68px`, latar `#FFFFFF`, border bawah `1px solid #DCE1EC`. Tab aktif menggunakan pill latar `#EDF1FF` teks `#294BB8`.
- **Sidebar (Panel Petugas):** Latar `#17264F`, teks default `#C6D0EA`, item aktif latar `#344B8B` teks `#FFFFFF` radius `10px`.
- **Table (`Peminjaman aktif`):** Header latar `#EDF0F7` teks `#55617C` semibold `13px`. Baris dapat diklik (`cursor-pointer`, hover `#F8F9FC`) untuk membuka Modal Detail Peminjaman.
- **Pop-up / Modal Detail Peminjaman (Admin):**
  - Overlay backdrop `rgba(23, 38, 79, 0.45)` dengan blur ringan.
  - Kotak modal latar `#FFFFFF`, border `1px solid #DCE1EC`, radius `16px`, max-width `520px`, padding `24px`.
  - Isi terstruktur: Header (Judul modal + badge status sisa waktu/terlambat + tombol tutup `X`), blok **Data Pengunjung** (Nama lengkap, ID anggota, Email), blok **Detail Peminjaman** (Judul buku, Nomor panggil & Rak, Tanggal pinjam, Batas jatuh tempo), info **Status Pengingat Email** (terakhir dikirim / jadwal), dan footer aksi dengan tombol utama **`Ingatkan via email`** (`#294BB8`) serta tombol sekunder **`Tandai dikembalikan`**.
- **2D Library Floor Map:** Latar area `#F5F4EF` di dalam kartu `#FFFFFF`, zona rak non-aktif `#FFFFFF` border `#DCE1EC`, zona rak tujuan `#DFE7FF` border `#294BB8`, titik awal lingkaran `#294BB8` berlabel `Layar pencarian`, garis rute stroke `4px` warna `#294BB8` dengan ujung panah.

## 07 Icons
Gunakan **Lucide React** (`lucide-react`). Gaya garis (line icons) konsisten dengan ketebalan stroke `1.5px`–`1.75px`.

## 08 Breakpoints
- **Mobile:** `< 640px` (stack vertikal, auth menyembunyikan/memperkecil panel ilustrasi, sidebar petugas menjadi drawer)
- **Tablet / Kiosk Portrait:** `640px` – `1024px` (grid katalog 2 kolom, denah rak tetap proporsional)
- **Desktop / Kiosk Landscape:** `> 1024px` (layout utama 1280px seperti desain referensi: grid tema 4 kolom, katalog 3 kolom, split screen auth 50/50)

## Rules
- Jangan pernah menggunakan warna di luar palet hex yang didefinisikan di atas.
- Gunakan font `Newsreader` hanya untuk heading editorial/angka KPI, dan `Plus Jakarta Sans` untuk semua elemen UI operasional.
- Pertahankan kontras tinggi pada semua tombol dan badge status (minimal WCAG AA).
- Setiap layar yang memuat data asinkron wajib memiliki loading state (skeleton UI), empty state, dan error state yang selaras dengan palet ini.
