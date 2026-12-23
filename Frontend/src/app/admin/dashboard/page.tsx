"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Clock,
  ListChecks,
  Plus,
} from "lucide-react";
import { ApiError, apiRequest } from "@/lib/api";
import {
  formatDateShort,
  formatDueBadgeLabel,
  formatNumberID,
  todayIso,
} from "@/lib/format";
import type {
  DashboardSummary,
  Loan,
  PaginatedResponse,
  PaginationMeta,
} from "@/types";
import { AdminShell } from "@/components/layout/AdminSidebar";
import { LoanDetailModal } from "@/components/admin/LoanDetailModal";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";

export default function AdminDashboardPage() {
  const router = useRouter();
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [loans, setLoans] = useState<Loan[]>([]);
  const [meta, setMeta] = useState<PaginationMeta>({
    page: 1,
    limit: 5,
    total: 0,
    total_pages: 1,
  });
  const [sort, setSort] = useState("due_date_asc");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedLoanId, setSelectedLoanId] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [sumRes, loanRes] = await Promise.all([
        apiRequest<{ data: DashboardSummary }>("/api/admin/dashboard/summary"),
        apiRequest<PaginatedResponse<Loan>>(
          `/api/admin/loans?status=active&sort=${encodeURIComponent(sort)}&page=${page}&limit=5`
        ),
      ]);
      setSummary(sumRes.data);
      setLoans(loanRes.data);
      setMeta(loanRes.meta);
    } catch (err) {
      if (err instanceof ApiError && (err.status === 401 || err.status === 403)) {
        router.replace("/admin/login");
        return;
      }
      setError(
        err instanceof ApiError
          ? err.message
          : "Gagal memuat ringkasan dashboard."
      );
    } finally {
      setLoading(false);
    }
  }, [page, router, sort]);

  useEffect(() => {
    void fetchData();
  }, [fetchData]);

  return (
    <AdminShell breadcrumb="Panel petugas / Ringkasan">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-serif text-[36px] font-medium leading-[1.15] text-[#172349] sm:text-[40px]">
            Dashboard petugas
          </h1>
          <p className="mt-1.5 text-[15px] text-[#55617C]">
            Pantau koleksi dan tenggat pengembalian buku.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/admin/books/new"
            className="inline-flex items-center gap-1.5 rounded-[10px] border border-[#DCE1EC] bg-white px-4 py-2.5 text-[14px] font-semibold text-[#294BB8] hover:bg-[#EDF1FF]"
          >
            <Plus className="h-4 w-4" strokeWidth={2} />
            Daftarkan buku
          </Link>
          <Link
            href="/admin/loans/new"
            className="inline-flex items-center gap-1.5 rounded-[10px] bg-[#294BB8] px-4 py-2.5 text-[14px] font-semibold text-white hover:bg-[#1F3C96]"
          >
            <Plus className="h-4 w-4" strokeWidth={2} />
            Catat peminjaman
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="mt-7 grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="rounded-[16px] border border-[#DCE1EC] bg-white p-5">
          <div className="flex items-start justify-between">
            <span className="text-[13px] font-bold text-[#172349]">
              Judul terdaftar
            </span>
            <span className="flex h-9 w-9 items-center justify-center rounded-[10px] bg-[#EDF1FF] text-[#294BB8]">
              <BookOpen className="h-4.5 w-4.5" strokeWidth={1.75} />
            </span>
          </div>
          <div className="mt-3 font-serif text-[40px] font-medium leading-none text-[#172349]">
            {loading && !summary ? (
              <Skeleton className="h-10 w-24" />
            ) : (
              formatNumberID(summary?.total_books ?? 0)
            )}
          </div>
          <p className="mt-2 text-[12px] text-[#55617C]">Dalam katalog</p>
        </div>

        <div className="rounded-[16px] border border-[#DCE1EC] bg-white p-5">
          <div className="flex items-start justify-between">
            <span className="text-[13px] font-bold text-[#172349]">
              Peminjaman aktif
            </span>
            <span className="flex h-9 w-9 items-center justify-center rounded-[10px] bg-[#E3F3EB] text-[#21664F]">
              <ListChecks className="h-4.5 w-4.5" strokeWidth={1.75} />
            </span>
          </div>
          <div className="mt-3 font-serif text-[40px] font-medium leading-none text-[#172349]">
            {loading && !summary ? (
              <Skeleton className="h-10 w-16" />
            ) : (
              formatNumberID(summary?.active_loans ?? 0)
            )}
          </div>
          <p className="mt-2 text-[12px] text-[#55617C]">
            Buku belum dikembalikan
          </p>
        </div>

        <div className="rounded-[16px] border border-[#DCE1EC] bg-white p-5">
          <div className="flex items-start justify-between">
            <span className="text-[13px] font-bold text-[#172349]">
              Tenggat ≤ 3 hari
            </span>
            <span className="flex h-9 w-9 items-center justify-center rounded-[10px] bg-[#FFEBD9] text-[#945527]">
              <Clock className="h-4.5 w-4.5" strokeWidth={1.75} />
            </span>
          </div>
          <div className="mt-3 font-serif text-[40px] font-medium leading-none text-[#172349]">
            {loading && !summary ? (
              <Skeleton className="h-10 w-16" />
            ) : (
              formatNumberID(summary?.due_soon ?? 0)
            )}
          </div>
          <p className="mt-2 text-[12px] text-[#55617C]">Perlu dipantau</p>
        </div>
      </div>

      {/* Active Loans Table Card */}
      <section className="mt-7 overflow-hidden rounded-[16px] border border-[#DCE1EC] bg-white">
        <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-5">
          <div>
            <h2 className="text-[20px] font-bold text-[#172349]">
              Peminjaman aktif
            </h2>
            <p className="mt-0.5 text-[12px] text-[#55617C]">
              Klik baris peminjam untuk melihat detail &amp; mengingatkan via
              email · {formatDateShort(todayIso())}
            </p>
          </div>
          <select
            value={sort}
            onChange={(e) => {
              setSort(e.target.value);
              setPage(1);
            }}
            aria-label="Urutkan peminjaman"
            className="rounded-full border border-[#DCE1EC] bg-[#EDF1FF] px-3.5 py-1.5 text-[12px] font-bold text-[#294BB8] focus:border-[#294BB8] focus:outline-none"
          >
            <option value="due_date_asc">Tenggat terdekat</option>
            <option value="borrowed_at_desc">Terbaru dipinjam</option>
            <option value="due_date_desc">Tenggat terjauh</option>
          </select>
        </div>

        {loading ? (
          <div className="space-y-3 px-6 pb-6">
            {[0, 1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-12 w-full" />
            ))}
          </div>
        ) : error ? (
          <div
            role="alert"
            className="px-6 pb-6 text-[14px] font-semibold text-[#922C38]"
          >
            {error}
          </div>
        ) : loans.length === 0 ? (
          <div className="border-t border-[#DCE1EC] px-6 py-12 text-center">
            <p className="text-[15px] font-bold text-[#172349]">
              Belum ada peminjaman aktif
            </p>
            <p className="mt-1 text-[13px] text-[#55617C]">
              Catat transaksi peminjaman baru agar tenggat pengembalian terpantau
              di sini.
            </p>
            <Button
              variant="outline-accent"
              size="sm"
              className="mt-4"
              onClick={() => router.push("/admin/loans/new")}
            >
              Catat peminjaman pertama
            </Button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] border-collapse text-left">
              <thead>
                <tr className="bg-[#EDF0F7] text-[12px] font-bold text-[#55617C]">
                  <th className="px-6 py-3">Buku</th>
                  <th className="px-4 py-3">Peminjam</th>
                  <th className="px-4 py-3">Dipinjam</th>
                  <th className="px-4 py-3">Jatuh tempo</th>
                  <th className="px-6 py-3">Sisa waktu</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#DCE1EC]/70 text-[14px]">
                {loans.map((loan) => {
                  const tone =
                    loan.due_status === "overdue"
                      ? "error"
                      : loan.due_status === "due_soon"
                        ? "warning"
                        : "success";
                  return (
                    <tr
                      key={loan.id}
                      onClick={() => setSelectedLoanId(loan.id)}
                      className="cursor-pointer transition-colors hover:bg-[#F8F9FC]"
                    >
                      <td className="px-6 py-3.5 font-bold text-[#172349]">
                        {loan.book_title}
                      </td>
                      <td className="px-4 py-3.5 font-medium text-[#294BB8] hover:underline">
                        {loan.borrower_name}
                      </td>
                      <td className="px-4 py-3.5 text-[#55617C]">
                        {formatDateShort(loan.borrowed_at)}
                      </td>
                      <td className="px-4 py-3.5 text-[#55617C]">
                        {formatDateShort(loan.due_date)}
                      </td>
                      <td className="px-6 py-3.5">
                        <Badge tone={tone}>
                          {formatDueBadgeLabel(
                            loan.due_status,
                            loan.days_remaining
                          )}
                        </Badge>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Table Footer Pagination */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#DCE1EC]/70 px-6 py-3.5 text-[12px] text-[#55617C]">
          <span>
            Menampilkan {loans.length} dari {meta.total} peminjaman aktif
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-md border border-[#DCE1EC] bg-white text-[#172349] disabled:cursor-not-allowed disabled:opacity-40"
              aria-label="Halaman sebelumnya"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="font-bold text-[#294BB8]">
              Halaman {meta.page} dari {meta.total_pages}
            </span>
            <button
              type="button"
              disabled={page >= meta.total_pages}
              onClick={() => setPage((p) => Math.min(meta.total_pages, p + 1))}
              className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-md border border-[#DCE1EC] bg-white text-[#172349] disabled:cursor-not-allowed disabled:opacity-40"
              aria-label="Halaman berikutnya"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </section>

      <LoanDetailModal
        loanId={selectedLoanId}
        onClose={() => setSelectedLoanId(null)}
        onUpdated={() => void fetchData()}
      />
    </AdminShell>
  );
}
