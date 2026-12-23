# Product Requirements Document

## 01 Product Overview
- **Product Name:** E-Perpus (Perpustakaan Karawang)
- **Tagline:** Sistem check-in pengunjung, katalog buku, navigasi rak 2D, dan manajemen peminjaman terpadu untuk Perpustakaan Karawang.
- **Description:** E-Perpus adalah aplikasi web untuk membuat pengalaman kunjungan ke Perpustakaan Karawang menjadi lebih nyaman dan seamless. Pengunjung dapat mendaftar atau absen kunjungan menggunakan akun maupun kartu NFC, mencari buku yang tersedia, dan dipandu menuju rak buku melalui denah 2D interaktif. Di sisi petugas, E-Perpus menyediakan dashboard untuk mendaftarkan koleksi buku, mencatat peminjaman, memantau sisa waktu tenggat, serta mengirim pengingat pengembalian buku melalui email.

## 02 Problem
- Pengunjung perpustakaan sering mengalami proses absensi manual yang lambat dan kesulitan menemukan lokasi fisik rak buku berdasarkan tema atau judul yang dicari.
- Petugas perpustakaan kesulitan memantau buku yang sedang dipinjam beserta sisa hari jatuh temponya secara real-time dan belum memiliki sistem pengingat otomatis maupun manual via email agar peminjam mengembalikan buku tepat waktu.

## 03 Goal
Memungkinkan pengunjung Perpustakaan Karawang melakukan check-in hingga menemukan lokasi rak buku yang diinginkan dalam waktu kurang dari 60 detik, serta memungkinkan petugas mencatat peminjaman dan mengirim pengingat pengembalian buku tepat waktu dari satu panel terpusat.

## 04 Target Users
- **Pengunjung Perpustakaan (Kiosk / Layar Publik):** Masyarakat umum, pelajar, dan mahasiswa di Karawang yang datang ke perpustakaan untuk absen, mencari koleksi, dan menavigasi lokasi rak buku.
- **Petugas / Admin Perpustakaan:** Staf perpustakaan yang bertugas mendaftarkan buku baru, mencatat transaksi peminjaman, memantau batas waktu pengembalian, dan mengingatkan peminjam via email.

## 05 Core Features (Version 1)
- **Check-in & Pendaftaran Pengunjung (Akun & NFC):**
  - Pendaftaran akun pengunjung baru dengan Nama Lengkap, Password (min. 8 karakter), dan Konfirmasi Password (otomatis mendapatkan `ID Anggota`, mis. `ANG-00428`, dan langsung mencatat kunjungan pertama).
  - Absen kunjungan bagi pengunjung terdaftar menggunakan **Nama Lengkap & Password** atau **Scan Kartu NFC Virtual** (tahan/hold ikon kartu NFC di layar check-in selama ~1,2 detik untuk mendeteksi login pengunjung sementara sebelum integrasi hardware reader fisik).
  - Akses terpisah menuju **Login Panel Petugas** (`Akses petugas`).
- **Sambutan Dinamis & Beranda Pengunjung:**
  - Menampilkan badge `KUNJUNGAN TERCATAT` serta pesan sambutan berbeda berdasarkan status akun:
    - Akun baru: `"Selamat datang di Perpustakaan Karawang"`
    - Akun lama: `"Selamat datang kembali, [Nama], di Perpustakaan Karawang"`
  - Bilah pencarian cepat buku (judul, penulis, atau tema) dan kartu pintasan tema koleksi (Kedokteran, Hukum, Novel, Sains, dll.).
- **Katalog Buku Tersedia:**
  - Pencarian dan filter buku berdasarkan tema, serta pengurutan hasil.
  - Menampilkan judul, penulis, nomor panggil, kode rak, dan jumlah eksemplar yang tersedia secara real-time dari database.
  - Tombol `"Arahkan saya ke rak tema buku ini"` pada setiap buku yang tersedia.
- **Navigasi Denah Rak 2D (Top-Down Map):**
  - Peta 2D perpustakaan tampak atas (gaya peta navigasi) menampilkan posisi awal (`Layar pencarian`), jalur panah menuju rak tujuan, sorotan rak tujuan, dan informasi lantai.
  - Panel panduan langkah-demi-langkah (mis. Jalan lurus → Belok kanan → Rak ada di sebelah kiri).
  - Tombol `"Selesai, terima kasih banyak"` yang mengembalikan pengunjung ke halaman Beranda utama.
- **Panel Petugas — Dashboard & Pemantauan Peminjaman Aktif:**
  - Ringkasan metrik: `Judul terdaftar`, `Peminjaman aktif`, dan `Tenggat ≤ 3 hari`.
  - Daftar tabel peminjaman aktif dengan paginasi, pengurutan (`Tenggat terdekat`), dan indikator sisa waktu (`Terlambat X hari`, `Sisa X hari`).
- **Pop-up Detail Peminjaman & Pengingat Email Manual:**
  - Saat petugas mengklik baris/nama peminjam pada tabel peminjaman aktif, muncul pop-up (modal) berisi: data pengunjung peminjam (nama lengkap, ID anggota, email), detail buku yang dipinjam (judul, nomor panggil, rak), tanggal pinjam, batas waktu peminjaman (jatuh tempo & status sisa waktu), serta tombol aksi **"Ingatkan via email"** untuk mengirim email pengingat langsung ke peminjam dan tombol **"Tandai dikembalikan"** untuk menyelesaikan peminjaman dan mengembalikan stok eksemplar.
- **Panel Petugas — Daftarkan Buku:**
  - Form pendaftaran buku baru: Judul buku*, Penulis*, ISBN (opsional), Tema buku*, Jumlah eksemplar*, Rak*, dan Nomor panggil*, dilengkapi kartu pratinjau langsung `Lokasi di katalog`.
- **Panel Petugas — Catat Peminjaman & Pengingat Email Otomatis:**
  - Form pencatatan transaksi peminjaman: Nama peminjam*, ID anggota*, Buku yang dipinjam*, Tanggal pinjam*, Jatuh tempo*, Email untuk pengingat*, dan opsi aktifkan `Kirim pengingat lewat email`.
  - Kartu pratinjau `Jadwal pengingat` otomatis (`H-3`, `H-1`, dan `Hari jatuh tempo`) yang dikirim oleh background worker di backend.

## 06 Out of Scope (for now)
- Peminjaman buku mandiri oleh pengunjung tanpa melalui petugas (self-checkout).
- Pembayaran denda keterlambatan secara online / payment gateway.
- Pembuatan atau pembacaan e-book / PDF digital di dalam aplikasi.
- Pemesanan (booking/reservasi) buku dari jarak jauh sebelum datang ke perpustakaan.
- Aplikasi mobile native (Android/iOS) dan notifikasi WhatsApp/SMS.
- Manajemen multi-cabang perpustakaan (V1 khusus untuk Perpustakaan Karawang).

## 07 Success Metrics
- Pengunjung dapat menyelesaikan check-in (akun atau NFC) dan membuka rute ke rak buku dalam waktu < 60 detik.
- 100% transaksi peminjaman aktif tercatat dengan tanggal jatuh tempo akurat dan status sisa waktu terhitung otomatis dari server.
- Tingkat keterlambatan pengembalian buku berkurang berkat pengiriman pengingat email otomatis (`H-3`, `H-1`, `H-0`) dan pengingat manual dari pop-up detail peminjaman.
- Zero kebocoran data sensitif dan seluruh checklist keamanan (lihat `Docs/SECURITY.md`) lulus verifikasi sebelum produksi.
