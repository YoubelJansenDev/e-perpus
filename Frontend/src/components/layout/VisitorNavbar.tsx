"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ArrowUpRight, BookOpen } from "lucide-react";
import { apiRequest } from "@/lib/api";

interface VisitorNavbarProps {
  userName?: string;
}

const navItems = [
  { href: "/beranda", label: "Beranda" },
  { href: "/katalog", label: "Katalog buku" },
  { href: "/denah", label: "Denah rak" },
];

export function VisitorNavbar({ userName }: VisitorNavbarProps) {
  const pathname = usePathname();
  const router = useRouter();

  async function handleLogout() {
    try {
      await apiRequest("/api/auth/logout", { method: "POST" });
    } catch {
      // Navigate back to check-in screen regardless
    }
    router.push("/login");
  }

  return (
    <header className="sticky top-0 z-30 border-b border-[#DCE1EC] bg-white">
      <div className="mx-auto flex h-[68px] max-w-[1200px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link href="/beranda" className="flex items-center gap-3 shrink-0">
          <span className="flex h-9 w-9 items-center justify-center rounded-[10px] bg-[#294BB8]">
            <BookOpen className="h-5 w-5 text-white" strokeWidth={1.75} />
          </span>
          <div className="leading-tight">
            <div className="text-[16px] font-bold text-[#172349]">E-Perpus</div>
            <div className="hidden text-[11px] font-medium text-[#55617C] sm:block">
              Perpustakaan Karawang
            </div>
          </div>
        </Link>

        <nav className="flex items-center gap-1 sm:gap-2" aria-label="Navigasi utama">
          {navItems.map((item) => {
            const isActive =
              pathname === item.href ||
              (item.href !== "/beranda" && pathname.startsWith(item.href));
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`rounded-[10px] px-3 py-2 text-[13px] font-semibold transition-colors sm:px-4 sm:text-[14px] ${
                  isActive
                    ? "bg-[#EDF1FF] text-[#294BB8]"
                    : "text-[#55617C] hover:bg-[#F8F9FC] hover:text-[#172349]"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          {userName ? (
            <span className="hidden text-[14px] font-bold text-[#172349] md:inline">
              {userName}
            </span>
          ) : null}
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex cursor-pointer items-center gap-1 text-[13px] font-semibold text-[#294BB8] hover:text-[#1F3C96] sm:text-[14px]"
          >
            Keluar
            <ArrowUpRight className="h-4 w-4" strokeWidth={1.75} />
          </button>
        </div>
      </div>
    </header>
  );
}

export function VisitorFooter() {
  return (
    <footer className="mt-auto border-t border-[#DCE1EC]/60 bg-[#F0EFE9]">
      <div className="mx-auto flex max-w-[1200px] items-center justify-between px-4 py-5 text-[11px] font-bold uppercase tracking-[0.06em] text-[#55617C] sm:px-6 lg:px-8">
        <span>E-Perpus / Perpustakaan Karawang</span>
        <span>Layanan Pengunjung</span>
      </div>
    </footer>
  );
}
