"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BookOpen,
  LayoutGrid,
  ListChecks,
  LogOut,
  Menu,
  X,
} from "lucide-react";
import { apiRequest } from "@/lib/api";

interface AdminShellProps {
  breadcrumb: string;
  children: React.ReactNode;
}

const adminNav = [
  { href: "/admin/dashboard", label: "Dashboard", icon: LayoutGrid },
  { href: "/admin/books/new", label: "Daftarkan buku", icon: BookOpen },
  { href: "/admin/loans/new", label: "Catat peminjaman", icon: ListChecks },
];

export function AdminShell({ breadcrumb, children }: AdminShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  async function handleLogout() {
    try {
      await apiRequest("/api/auth/logout", { method: "POST" });
    } catch {
      // Redirect anyway
    }
    router.push("/admin/login");
  }

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-[#17264F] px-4 py-6 text-white">
      <div>
        <div className="mb-8 flex items-center justify-between px-2">
          <Link href="/admin/dashboard" className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-[10px] bg-[#344B8B]">
              <BookOpen className="h-5 w-5 text-white" strokeWidth={1.75} />
            </span>
            <div className="leading-tight">
              <div className="text-[17px] font-bold">E-Perpus</div>
              <div className="text-[11px] text-[#DCE1EC]/80">Panel petugas</div>
            </div>
          </Link>
          <button
            type="button"
            className="rounded-lg p-1.5 text-[#DCE1EC] lg:hidden"
            onClick={() => setMobileOpen(false)}
            aria-label="Tutup menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <p className="mb-3 px-3 text-[11px] font-bold uppercase tracking-[0.06em] text-[#DCE1EC]/70">
          Ruang kerja
        </p>

        <nav className="space-y-1.5" aria-label="Menu panel petugas">
          {adminNav.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-3 rounded-[10px] px-3 py-2.5 text-[14px] font-semibold transition-colors ${
                  isActive
                    ? "bg-[#344B8B] text-white"
                    : "text-[#DCE1EC]/85 hover:bg-[#344B8B]/50 hover:text-white"
                }`}
              >
                <Icon className="h-4.5 w-4.5 shrink-0" strokeWidth={1.75} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="border-t border-white/10 pt-5 px-2">
        <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.08em] text-[#DCE1EC]/65">
          Perpustakaan Karawang
        </p>
        <button
          type="button"
          onClick={handleLogout}
          className="inline-flex cursor-pointer items-center gap-2 text-[13px] font-semibold text-[#DCE1EC] hover:text-white"
        >
          <LogOut className="h-4 w-4" strokeWidth={1.75} />
          Keluar dari panel
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F9F8F4] lg:flex">
      {/* Desktop Sidebar */}
      <aside className="hidden w-[240px] shrink-0 lg:fixed lg:inset-y-0 lg:left-0 lg:block">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen ? (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-[#17264F]/45"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-[260px] max-w-[80vw]">
            {sidebarContent}
          </aside>
        </div>
      ) : null}

      {/* Main Content */}
      <div className="flex-1 lg:pl-[240px]">
        <div className="mx-auto max-w-[1040px] px-4 py-6 sm:px-8 lg:py-8">
          <div className="mb-6 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                className="inline-flex h-9 w-9 items-center justify-center rounded-[10px] border border-[#DCE1EC] bg-white text-[#172349] lg:hidden"
                aria-label="Buka menu petugas"
              >
                <Menu className="h-5 w-5" />
              </button>
              <span className="text-[11px] font-bold uppercase tracking-[0.06em] text-[#294BB8]">
                {breadcrumb}
              </span>
            </div>
            <span className="rounded-full bg-[#EDF1FF] px-3.5 py-1.5 text-[12px] font-bold text-[#294BB8]">
              Sesi petugas
            </span>
          </div>

          {children}
        </div>
      </div>
    </div>
  );
}
