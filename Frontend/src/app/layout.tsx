import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "E-Perpus — Perpustakaan Karawang",
  description:
    "Sistem check-in pengunjung, katalog buku, navigasi denah rak 2D, dan manajemen peminjaman Perpustakaan Karawang.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Newsreader:wght@400;500;600&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap"
        />
      </head>
      <body className="min-h-screen bg-[#F9F8F4] text-[#172349] antialiased">
        {children}
      </body>
    </html>
  );
}
