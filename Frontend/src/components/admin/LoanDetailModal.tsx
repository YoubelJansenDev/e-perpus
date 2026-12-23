"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, Mail, X } from "lucide-react";
import { ApiError, apiRequest } from "@/lib/api";
import {
  formatDateLong,
  formatDueBadgeLabel,
  reminderTypeLabel,
} from "@/lib/format";
import type { LoanDetail } from "@/types";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";

interface LoanDetailModalProps {
  loanId: string | null;
  onClose: () => void;
  onUpdated: () => void;
}

export function LoanDetailModal({
  loanId,
  onClose,
  onUpdated,
}: LoanDetailModalProps) {
  const [detail, setDetail] = useState<LoanDetail | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [reminding, setReminding] = useState(false);
  const [returning, setReturning] = useState(false);

  useEffect(() => {
    if (!loanId) {
      setDetail(null);
      setError(null);
      setFeedback(null);
      return;
    }

    let active = true;
    setLoading(true);
    setError(null);
    setFeedback(null);

    apiRequest<{ data: LoanDetail }>(`/api/admin/loans/${loanId}`)
      .then((res) => {
        if (active) setDetail(res.data);
      })
      .catch((err) => {
        if (active) {
          setError(
            err instanceof ApiError
              ? err.message
              : "Gagal memuat detail peminjaman."
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [loanId]);

  useEffect(() => {
    if (!loanId) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [loanId, onClose]);

  if (!loanId) return null;

  async function handleRemind() {
    if (!loanId) return;
    setReminding(true);
    setError(null);
    setFeedback(null);
    try {
      const res = await apiRequest<{ message: string; data: LoanDetail }>(
        `/api/admin/loans/${loanId}/remind`,
        { method: "POST" }
      );
      setDetail(res.data);
      setFeedback(res.message);
      onUpdated();
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : "Gagal mengirim pengingat email."
      );
    } finally {
      setReminding(false);
    }
  }

  async function handleReturn() {
    if (!loanId) return;
    setReturning(true);
    setError(null);
    setFeedback(null);
    try {
      const res = await apiRequest<{ message: string; data: LoanDetail }>(
        `/api/admin/loans/${loanId}/return`,
        { method: "PATCH" }
      );
      setDetail(res.data);
      setFeedback(res.message);
      onUpdated();
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : "Gagal memperbarui status pengembalian."
      );
    } finally {
      setReturning(false);
    }
  }

  const loan = detail?.loan;
  const dueTone =
    loan?.due_status === "overdue"
      ? "error"
      : loan?.due_status === "due_soon"
        ? "warning"
        : loan?.due_status === "returned"
          ? "neutral"
          : "success";

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#17264F]/45 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="loan-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[520px] rounded-[16px] border border-[#DCE1EC] bg-white p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-5 flex items-start justify-between gap-4">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.06em] text-[#294BB8]">
              Detail peminjaman
            </p>
            <h2
              id="loan-modal-title"
              className="mt-1 font-serif text-[26px] font-medium leading-tight text-[#172349]"
            >
              {loan ? loan.borrower_name : "Memuat data..."}
            </h2>
          </div>
          <div className="flex items-center gap-2">
            {loan ? (
              <Badge tone={dueTone}>
                {formatDueBadgeLabel(loan.due_status, loan.days_remaining)}
              </Badge>
            ) : null}
            <button
              type="button"
              onClick={onClose}
              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-[10px] text-[#55617C] hover:bg-[#EDF0F7] hover:text-[#172349]"
              aria-label="Tutup pop-up"
            >
              <X className="h-4.5 w-4.5" />
            </button>
          </div>
        </div>

        {loading ? (
          <div className="space-y-4">
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-28 w-full" />
            <Skeleton className="h-12 w-full" />
          </div>
        ) : loan ? (
          <div className="space-y-4">
            {/* Visitor Info */}
            <div className="rounded-[12px] border border-[#DCE1EC] bg-[#F8F9FC] p-4">
              <p className="mb-2.5 text-[11px] font-bold uppercase tracking-[0.06em] text-[#55617C]">
                Data pengunjung
              </p>
              <dl className="grid grid-cols-1 gap-2 text-[14px] sm:grid-cols-2">
                <div>
                  <dt className="text-[12px] text-[#55617C]">Nama lengkap</dt>
                  <dd className="font-semibold text-[#172349]">
                    {loan.borrower_name}
                  </dd>
                </div>
                <div>
                  <dt className="text-[12px] text-[#55617C]">ID anggota</dt>
                  <dd className="font-semibold text-[#172349]">
                    {loan.member_code}
                  </dd>
                </div>
                <div className="sm:col-span-2">
                  <dt className="text-[12px] text-[#55617C]">
                    Email pengingat
                  </dt>
                  <dd className="font-semibold text-[#172349]">
                    {loan.reminder_email}
                  </dd>
                </div>
              </dl>
            </div>

            {/* Book & Dates Info */}
            <div className="rounded-[12px] border border-[#DCE1EC] bg-white p-4">
              <p className="mb-2.5 text-[11px] font-bold uppercase tracking-[0.06em] text-[#55617C]">
                Buku & batas peminjaman
              </p>
              <dl className="grid grid-cols-1 gap-2.5 text-[14px] sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <dt className="text-[12px] text-[#55617C]">
                    Buku yang dipinjam
                  </dt>
                  <dd className="font-bold text-[#172349]">{loan.book_title}</dd>
                  <dd className="text-[12px] text-[#55617C]">
                    {loan.call_number} · {loan.rack_name} · {loan.theme_name}
                  </dd>
                </div>
                <div>
                  <dt className="text-[12px] text-[#55617C]">Tanggal pinjam</dt>
                  <dd className="font-semibold text-[#172349]">
                    {formatDateLong(loan.borrowed_at)}
                  </dd>
                </div>
                <div>
                  <dt className="text-[12px] text-[#55617C]">
                    Batas jatuh tempo
                  </dt>
                  <dd className="font-semibold text-[#172349]">
                    {formatDateLong(loan.due_date)}
                  </dd>
                </div>
              </dl>
            </div>

            {/* Reminder History */}
            {detail.reminders.length > 0 ? (
              <div className="rounded-[12px] border border-[#DCE1EC] bg-white p-4">
                <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.06em] text-[#55617C]">
                  Jadwal & riwayat pengingat email
                </p>
                <ul className="max-h-[120px] space-y-1.5 overflow-y-auto text-[13px]">
                  {detail.reminders.slice(0, 5).map((rem) => (
                    <li
                      key={rem.id}
                      className="flex items-center justify-between gap-2"
                    >
                      <span className="text-[#55617C]">
                        {reminderTypeLabel(rem.reminder_type)} ·{" "}
                        {formatDateLong(rem.scheduled_for)}
                      </span>
                      <Badge
                        tone={
                          rem.status === "sent"
                            ? "success"
                            : rem.status === "failed"
                              ? "error"
                              : rem.status === "cancelled"
                                ? "neutral"
                                : "info"
                        }
                      >
                        {rem.status === "sent"
                          ? "Terkirim"
                          : rem.status === "failed"
                            ? "Gagal"
                            : rem.status === "cancelled"
                              ? "Dibatalkan"
                              : "Terjadwal"}
                      </Badge>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}

            {feedback ? (
              <div
                role="status"
                className="flex items-center gap-2 rounded-[10px] bg-[#E3F3EB] px-3.5 py-2.5 text-[13px] font-semibold text-[#21664F]"
              >
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                {feedback}
              </div>
            ) : null}

            {error ? (
              <div
                role="alert"
                className="rounded-[10px] bg-[#FBE3E3] px-3.5 py-2.5 text-[13px] font-semibold text-[#922C38]"
              >
                {error}
              </div>
            ) : null}

            {/* Modal Footer Actions */}
            <div className="flex flex-col-reverse gap-2.5 pt-2 sm:flex-row sm:justify-end">
              {loan.status === "active" ? (
                <>
                  <Button
                    variant="secondary"
                    onClick={handleReturn}
                    disabled={returning || reminding}
                  >
                    <CheckCircle2 className="h-4 w-4" strokeWidth={1.75} />
                    {returning ? "Menyimpan..." : "Tandai dikembalikan"}
                  </Button>
                  <Button
                    variant="primary"
                    onClick={handleRemind}
                    disabled={reminding || returning}
                  >
                    <Mail className="h-4 w-4" strokeWidth={1.75} />
                    {reminding ? "Mengirim..." : "Ingatkan via email"}
                  </Button>
                </>
              ) : (
                <Button variant="secondary" onClick={onClose}>
                  Tutup
                </Button>
              )}
            </div>
          </div>
        ) : error ? (
          <div
            role="alert"
            className="rounded-[10px] bg-[#FBE3E3] px-4 py-3 text-[14px] font-semibold text-[#922C38]"
          >
            {error}
          </div>
        ) : null}
      </div>
    </div>
  );
}
