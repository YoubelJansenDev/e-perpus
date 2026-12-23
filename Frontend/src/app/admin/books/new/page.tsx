"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Check, CheckCircle2, MapPin } from "lucide-react";
import { ApiError, apiRequest } from "@/lib/api";
import type { Rack, Theme } from "@/types";
import { AdminShell } from "@/components/layout/AdminSidebar";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";

export default function AdminNewBookPage() {
  const router = useRouter();
  const [themes, setThemes] = useState<Theme[]>([]);
  const [racks, setRacks] = useState<Rack[]>([]);
  const [loadingOptions, setLoadingOptions] = useState(true);

  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("");
  const [isbn, setIsbn] = useState("");
  const [themeId, setThemeId] = useState("");
  const [totalCopies, setTotalCopies] = useState("4");
  const [rackId, setRackId] = useState("");
  const [callNumber, setCallNumber] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([
      apiRequest<{ data: Theme[] }>("/api/themes"),
      apiRequest<{ data: Rack[] }>("/api/racks"),
    ])
      .then(([tRes, rRes]) => {
        setThemes(tRes.data);
        setRacks(rRes.data);
      })
      .catch(() => setError("Gagal memuat daftar tema dan rak."))
      .finally(() => setLoadingOptions(false));
  }, []);

  const selectedTheme = themes.find((t) => t.id === themeId);
  const selectedRack = racks.find((r) => r.id === rackId);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    const copiesNum = Number(totalCopies);
    if (!Number.isInteger(copiesNum) || copiesNum < 1) {
      setError("Jumlah eksemplar wajib berupa angka minimal 1.");
      return;
    }

    setSubmitting(true);
    try {
      await apiRequest("/api/admin/books", {
        method: "POST",
        body: JSON.stringify({
          title,
          author,
          isbn,
          theme_id: themeId,
          rack_id: rackId,
          total_copies: copiesNum,
          call_number: callNumber,
          cover_code: selectedTheme
            ? selectedTheme.slug.slice(0, 3).toUpperCase()
            : "BK",
          cover_color_hex: selectedTheme?.accent_fg_hex || "#263F86",
        }),
      });
      setSuccess("Buku baru berhasil ditambahkan ke katalog pengunjung.");
      setTitle("");
      setAuthor("");
      setIsbn("");
      setCallNumber("");
      setTotalCopies("4");
    } catch (err) {
      if (err instanceof ApiError && (err.status === 401 || err.status === 403)) {
        router.replace("/admin/login");
        return;
      }
      setError(
        err instanceof ApiError
          ? err.message
          : "Gagal menyimpan data buku baru."
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AdminShell breadcrumb="Panel petugas / Koleksi">
      <h1 className="font-serif text-[36px] font-medium leading-[1.15] text-[#172349] sm:text-[40px]">
        Daftarkan buku
      </h1>
      <p className="mt-1.5 text-[15px] text-[#55617C]">
        Tambahkan buku dan lokasi raknya ke katalog pengunjung.
      </p>

      <div className="mt-7 grid grid-cols-1 gap-6 lg:grid-cols-[1fr_290px]">
        <section className="rounded-[16px] border border-[#DCE1EC] bg-white p-6">
          <h2 className="text-[20px] font-bold text-[#172349]">
            Informasi buku
          </h2>
          <p className="mt-0.5 text-[13px] text-[#55617C]">
            Kolom bertanda * wajib diisi.
          </p>

          {loadingOptions ? (
            <div className="mt-6 space-y-4">
              <Skeleton className="h-11 w-full" />
              <Skeleton className="h-11 w-full" />
              <Skeleton className="h-11 w-full" />
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div>
                <label
                  htmlFor="book-title"
                  className="mb-1.5 block text-[13px] font-semibold text-[#172349]"
                >
                  Judul buku *
                </label>
                <input
                  id="book-title"
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Contoh: Anatomi Manusia"
                  className="h-[44px] w-full rounded-[10px] border border-[#DCE1EC] bg-white px-3.5 text-[14px] text-[#172349] placeholder:text-[#6A748C] focus:border-[#294BB8] focus:outline-none focus:ring-2 focus:ring-[#294BB8]/20"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="book-author"
                    className="mb-1.5 block text-[13px] font-semibold text-[#172349]"
                  >
                    Penulis *
                  </label>
                  <input
                    id="book-author"
                    type="text"
                    required
                    value={author}
                    onChange={(e) => setAuthor(e.target.value)}
                    placeholder="Contoh: Syaifuddin"
                    className="h-[44px] w-full rounded-[10px] border border-[#DCE1EC] bg-white px-3.5 text-[14px] text-[#172349] placeholder:text-[#6A748C] focus:border-[#294BB8] focus:outline-none focus:ring-2 focus:ring-[#294BB8]/20"
                  />
                </div>
                <div>
                  <label
                    htmlFor="book-isbn"
                    className="mb-1.5 block text-[13px] font-semibold text-[#172349]"
                  >
                    ISBN
                  </label>
                  <input
                    id="book-isbn"
                    type="text"
                    value={isbn}
                    onChange={(e) => setIsbn(e.target.value)}
                    placeholder="Masukkan ISBN"
                    className="h-[44px] w-full rounded-[10px] border border-[#DCE1EC] bg-white px-3.5 text-[14px] text-[#172349] placeholder:text-[#6A748C] focus:border-[#294BB8] focus:outline-none focus:ring-2 focus:ring-[#294BB8]/20"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="book-theme"
                    className="mb-1.5 block text-[13px] font-semibold text-[#172349]"
                  >
                    Tema buku *
                  </label>
                  <select
                    id="book-theme"
                    required
                    value={themeId}
                    onChange={(e) => setThemeId(e.target.value)}
                    className="h-[44px] w-full rounded-[10px] border border-[#DCE1EC] bg-white px-3.5 text-[14px] text-[#172349] focus:border-[#294BB8] focus:outline-none focus:ring-2 focus:ring-[#294BB8]/20"
                  >
                    <option value="">Pilih tema</option>
                    {themes.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label
                    htmlFor="book-copies"
                    className="mb-1.5 block text-[13px] font-semibold text-[#172349]"
                  >
                    Jumlah eksemplar *
                  </label>
                  <input
                    id="book-copies"
                    type="number"
                    min={1}
                    max={500}
                    required
                    value={totalCopies}
                    onChange={(e) => setTotalCopies(e.target.value)}
                    placeholder="Contoh: 4"
                    className="h-[44px] w-full rounded-[10px] border border-[#DCE1EC] bg-white px-3.5 text-[14px] text-[#172349] placeholder:text-[#6A748C] focus:border-[#294BB8] focus:outline-none focus:ring-2 focus:ring-[#294BB8]/20"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="book-rack"
                    className="mb-1.5 block text-[13px] font-semibold text-[#172349]"
                  >
                    Rak *
                  </label>
                  <select
                    id="book-rack"
                    required
                    value={rackId}
                    onChange={(e) => setRackId(e.target.value)}
                    className="h-[44px] w-full rounded-[10px] border border-[#DCE1EC] bg-white px-3.5 text-[14px] text-[#172349] focus:border-[#294BB8] focus:outline-none focus:ring-2 focus:ring-[#294BB8]/20"
                  >
                    <option value="">Pilih rak</option>
                    {racks.map((rk) => (
                      <option key={rk.id} value={rk.id}>
                        {rk.name} · Lantai {rk.floor}{" "}
                        {rk.theme_name ? `(${rk.theme_name})` : ""}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label
                    htmlFor="book-call"
                    className="mb-1.5 block text-[13px] font-semibold text-[#172349]"
                  >
                    Nomor panggil *
                  </label>
                  <input
                    id="book-call"
                    type="text"
                    required
                    value={callNumber}
                    onChange={(e) => setCallNumber(e.target.value)}
                    placeholder="Contoh: 611 SYA a"
                    className="h-[44px] w-full rounded-[10px] border border-[#DCE1EC] bg-white px-3.5 text-[14px] text-[#172349] placeholder:text-[#6A748C] focus:border-[#294BB8] focus:outline-none focus:ring-2 focus:ring-[#294BB8]/20"
                  />
                </div>
              </div>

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
                <Button type="submit" disabled={submitting}>
                  <Check className="h-4 w-4" strokeWidth={2} />
                  {submitting ? "Menyimpan..." : "Simpan buku"}
                </Button>
              </div>
            </form>
          )}
        </section>

        {/* Live Placement Preview Card */}
        <aside className="h-fit rounded-[16px] border border-[#DCE1EC] bg-white p-6">
          <span className="flex h-10 w-10 items-center justify-center rounded-[10px] bg-[#EDF1FF] text-[#294BB8]">
            <MapPin className="h-5 w-5" strokeWidth={1.75} />
          </span>
          <h2 className="mt-4 text-[20px] font-bold text-[#172349]">
            Lokasi di katalog
          </h2>
          <p className="mt-1.5 text-[13px] leading-relaxed text-[#55617C]">
            Tema dan rak akan muncul di katalog dan membantu pengunjung
            menemukan buku.
          </p>

          <dl className="mt-5 space-y-2.5 border-t border-[#DCE1EC]/70 pt-4 text-[13px]">
            <div className="flex items-center justify-between gap-2">
              <dt className="text-[#55617C]">Tema</dt>
              <dd className="font-bold text-[#172349]">
                {selectedTheme?.name || "Kedokteran"}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-2">
              <dt className="text-[#55617C]">Lokasi</dt>
              <dd className="font-bold text-[#172349]">
                {selectedRack
                  ? `${selectedRack.name} · Lantai ${selectedRack.floor}`
                  : "Rak B2 · Lantai 1"}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-2">
              <dt className="text-[#55617C]">Nomor panggil</dt>
              <dd className="font-bold text-[#172349]">
                {callNumber.trim() || "611 SYA a"}
              </dd>
            </div>
          </dl>

          <Badge tone="info" className="mt-5 uppercase tracking-[0.04em]">
            {selectedRack ? "Pratinjau penempatan" : "Contoh penempatan"}
          </Badge>
        </aside>
      </div>
    </AdminShell>
  );
}
