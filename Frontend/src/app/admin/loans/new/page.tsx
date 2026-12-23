"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Check, CheckCircle2, Mail } from "lucide-react";
import { ApiError, apiRequest } from "@/lib/api";
import { addDaysIso, formatDateShort, todayIso } from "@/lib/format";
import type { Book, MemberSummary, PaginatedResponse } from "@/types";
import { AdminShell } from "@/components/layout/AdminSidebar";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";

export default function AdminNewLoanPage() {
  const router = useRouter();
  const [books, setBooks] = useState<Book[]>([]);
  const [members, setMembers] = useState<MemberSummary[]>([]);
  const [loading, setLoading] = useState(true);

  const today = todayIso();
  const [borrowerName, setBorrowerName] = useState("");
  const [memberCode, setMemberCode] = useState("");
  const [bookId, setBookId] = useState("");
  const [borrowedAt, setBorrowedAt] = useState(today);
  const [dueDate, setDueDate] = useState(addDaysIso(today, 7));
  const [reminderEmail, setReminderEmail] = useState("");
  const [reminderEnabled, setReminderEnabled] = useState(true);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([
      apiRequest<PaginatedResponse<Book>>("/api/books?limit=50"),
      apiRequest<{ data: MemberSummary[] }>("/api/admin/members").catch(() => ({
        data: [],
      })),
    ])
      .then(([bRes, mRes]) => {
        setBooks(bRes.data);
        setMembers(mRes.data);
        if (bRes.data.length > 0) {
          setBookId(bRes.data[0].id);
        }
      })
      .catch((err) => {
        if (err instanceof ApiError && (err.status === 401 || err.status === 403)) {
          router.replace("/admin/login");
          return;
        }
        setError("Gagal memuat daftar buku tersedia.");
      })
      .finally(() => setLoading(false));
  }, [router]);

  function handleMemberPick(e: React.ChangeEvent<HTMLSelectElement>) {
    const picked = members.find((m) => m.id === e.target.value);
    if (!picked) return;
    setBorrowerName(picked.full_name);
    setMemberCode(picked.member_code);
    if (picked.email) setReminderEmail(picked.email);
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (dueDate < borrowedAt) {
      setError("Tanggal jatuh tempo tidak boleh lebih awal dari tanggal pinjam.");
      return;
    }

    setSubmitting(true);
    try {
      await apiRequest("/api/admin/loans", {
        method: "POST",
        body: JSON.stringify({
          borrower_name: borrowerName,
          member_code: memberCode,
          book_id: bookId,
          borrowed_at: borrowedAt,
          due_date: dueDate,
          reminder_email: reminderEmail,
          reminder_enabled: reminderEnabled,
        }),
      });
      setSuccess(
        "Transaksi peminjaman berhasil disimpan dan jadwal pengingat email sudah diaktifkan."
      );
      setBorrowerName("");
      setMemberCode("");
      setReminderEmail("");
    } catch (err) {
      if (err instanceof ApiError && (err.status === 401 || err.status === 403)) {
        router.replace("/admin/login");
        return;
      }
      setError(
        err instanceof ApiError
          ? err.message
          : "Gagal menyimpan transaksi peminjaman."
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AdminShell breadcrumb="Panel petugas / Peminjaman">
      <h1 className="font-serif text-[36px] font-medium leading-[1.15] text-[#172349] sm:text-[40px]">
        Catat peminjaman
      </h1>
      <p className="mt-1.5 text-[15px] text-[#55617C]">
        Simpan transaksi dan atur pengingat pengembalian.
      </p>

      <div className="mt-7 grid grid-cols-1 gap-6 lg:grid-cols-[1fr_290px]">
        <section className="rounded-[16px] border border-[#DCE1EC] bg-white p-6">
          <h2 className="text-[20px] font-bold text-[#172349]">
            Detail transaksi
          </h2>
          <p className="mt-0.5 text-[13px] text-[#55617C]">
            Kolom bertanda * wajib diisi.
          </p>

          {loading ? (
            <div className="mt-6 space-y-4">
              <Skeleton className="h-11 w-full" />
              <Skeleton className="h-11 w-full" />
              <Skeleton className="h-11 w-full" />
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              {members.length > 0 ? (
                <div>
                  <label
                    htmlFor="member-quick"
                    className="mb-1.5 block text-[12px] font-semibold text-[#55617C]"
                  >
                    Isi cepat dari anggota terdaftar (opsional)
                  </label>
                  <select
                    id="member-quick"
                    defaultValue=""
                    onChange={handleMemberPick}
                    className="h-[42px] w-full rounded-[10px] border border-[#DCE1EC] bg-[#F8F9FC] px-3.5 text-[13px] text-[#172349] focus:border-[#294BB8] focus:outline-none"
                  >
                    <option value="">-- Pilih anggota --</option>
                    {members.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.full_name} ({m.member_code})
                      </option>
                    ))}
                  </select>
                </div>
              ) : null}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="loan-borrower"
                    className="mb-1.5 block text-[13px] font-semibold text-[#172349]"
                  >
                    Nama peminjam *
                  </label>
                  <input
                    id="loan-borrower"
                    type="text"
                    required
                    value={borrowerName}
                    onChange={(e) => setBorrowerName(e.target.value)}
                    placeholder="Contoh: Nabila Putri"
                    className="h-[44px] w-full rounded-[10px] border border-[#DCE1EC] bg-white px-3.5 text-[14px] text-[#172349] placeholder:text-[#6A748C] focus:border-[#294BB8] focus:outline-none focus:ring-2 focus:ring-[#294BB8]/20"
                  />
                </div>
                <div>
                  <label
                    htmlFor="loan-member-code"
                    className="mb-1.5 block text-[13px] font-semibold text-[#172349]"
                  >
                    ID anggota *
                  </label>
                  <input
                    id="loan-member-code"
                    type="text"
                    required
                    value={memberCode}
                    onChange={(e) => setMemberCode(e.target.value)}
                    placeholder="Contoh: ANG-00428"
                    className="h-[44px] w-full rounded-[10px] border border-[#DCE1EC] bg-white px-3.5 text-[14px] text-[#172349] placeholder:text-[#6A748C] focus:border-[#294BB8] focus:outline-none focus:ring-2 focus:ring-[#294BB8]/20"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="loan-book"
                  className="mb-1.5 block text-[13px] font-semibold text-[#172349]"
                >
                  Buku yang dipinjam *
                </label>
                <select
                  id="loan-book"
                  required
                  value={bookId}
                  onChange={(e) => setBookId(e.target.value)}
                  className="h-[44px] w-full rounded-[10px] border border-[#DCE1EC] bg-white px-3.5 text-[14px] text-[#172349] focus:border-[#294BB8] focus:outline-none focus:ring-2 focus:ring-[#294BB8]/20"
                >
                  {books.length === 0 ? (
                    <option value="">Tidak ada buku tersedia</option>
                  ) : (
                    books.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.title} · {b.call_number} ({b.available_copies}{" "}
                        tersedia)
                      </option>
                    ))
                  )}
                </select>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="loan-borrowed-at"
                    className="mb-1.5 block text-[13px] font-semibold text-[#172349]"
                  >
                    Tanggal pinjam *
                  </label>
                  <input
                    id="loan-borrowed-at"
                    type="date"
                    required
                    value={borrowedAt}
                    onChange={(e) => setBorrowedAt(e.target.value)}
                    className="h-[44px] w-full rounded-[10px] border border-[#DCE1EC] bg-white px-3.5 text-[14px] text-[#172349] focus:border-[#294BB8] focus:outline-none focus:ring-2 focus:ring-[#294BB8]/20"
                  />
                </div>
                <div>
                  <label
                    htmlFor="loan-due-date"
                    className="mb-1.5 block text-[13px] font-semibold text-[#172349]"
                  >
                    Jatuh tempo *
                  </label>
                  <input
                    id="loan-due-date"
                    type="date"
                    required
                    min={borrowedAt}
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                    className="h-[44px] w-full rounded-[10px] border border-[#DCE1EC] bg-white px-3.5 text-[14px] text-[#172349] focus:border-[#294BB8] focus:outline-none focus:ring-2 focus:ring-[#294BB8]/20"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="loan-email"
                  className="mb-1.5 block text-[13px] font-semibold text-[#172349]"
                >
                  Email untuk pengingat *
                </label>
                <input
                  id="loan-email"
                  type="email"
                  required
                  value={reminderEmail}
                  onChange={(e) => setReminderEmail(e.target.value)}
                  placeholder="nabila.putri@example.com"
                  className="h-[44px] w-full rounded-[10px] border border-[#DCE1EC] bg-white px-3.5 text-[14px] text-[#172349] placeholder:text-[#6A748C] focus:border-[#294BB8] focus:outline-none focus:ring-2 focus:ring-[#294BB8]/20"
                />
              </div>

              <label className="flex cursor-pointer items-center gap-2.5 pt-1 text-[13px] font-semibold text-[#172349]">
                <input
                  type="checkbox"
                  checked={reminderEnabled}
                  onChange={(e) => setReminderEnabled(e.target.checked)}
                  className="h-4.5 w-4.5 rounded border-[#DCE1EC] accent-[#294BB8]"
                />
                Kirim pengingat lewat email
              </label>

              {error ? (
                <div
                  role="alert"
                  className="rounded-[10px] bg-[#FBE3E3] px-3.5 py-2.5 text-[13px] font-semibold text-[#922C38]"
                >
                  {error}
                </div>
              ) : null}

              {success ? (
                <div
                  role="status"
                  className="flex items-center gap-2 rounded-[10px] bg-[#E3F3EB] px-3.5 py-2.5 text-[13px] font-semibold text-[#21664F]"
                >
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  {success}
                </div>
              ) : null}

              <div className="flex items-center gap-2.5 pt-2">
                <Button
                  variant="outline-accent"
                  onClick={() => router.push("/admin/dashboard")}
                >
                  Batal
                </Button>
                <Button
                  type="submit"
                  disabled={submitting || books.length === 0}
                >
                  <Check className="h-4 w-4" strokeWidth={2} />
                  {submitting ? "Menyimpan..." : "Simpan peminjaman"}
                </Button>
              </div>
            </form>
          )}
        </section>

        {/* Reminder Schedule Preview Card */}
        <aside className="h-fit rounded-[16px] border border-[#DCE1EC] bg-white p-6">
          <span className="flex h-10 w-10 items-center justify-center rounded-[10px] bg-[#EDF1FF] text-[#294BB8]">
            <Mail className="h-5 w-5" strokeWidth={1.75} />
          </span>
          <h2 className="mt-4 text-[20px] font-bold text-[#172349]">
            Jadwal pengingat
          </h2>
          <p className="mt-1.5 text-[13px] leading-relaxed text-[#55617C]">
            Email dijadwalkan sebelum jatuh tempo agar buku dikembalikan tepat
            waktu.
          </p>

          <dl className="mt-5 space-y-2.5 border-t border-[#DCE1EC]/70 pt-4 text-[13px]">
            <div className="flex items-center justify-between gap-2">
              <dt className="text-[#55617C]">3 hari sebelumnya</dt>
              <dd className="font-bold text-[#172349]">
                {formatDateShort(addDaysIso(dueDate, -3))}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-2">
              <dt className="text-[#55617C]">1 hari sebelumnya</dt>
              <dd className="font-bold text-[#172349]">
                {formatDateShort(addDaysIso(dueDate, -1))}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-2">
              <dt className="text-[#55617C]">Jatuh tempo</dt>
              <dd className="font-bold text-[#172349]">
                {formatDateShort(dueDate)}
              </dd>
            </div>
          </dl>

          <Badge
            tone={reminderEnabled ? "success" : "neutral"}
            className="mt-5 uppercase tracking-[0.04em]"
          >
            {reminderEnabled ? "Aktif setelah disimpan" : "Pengingat nonaktif"}
          </Badge>
        </aside>
      </div>
    </AdminShell>
  );
}
