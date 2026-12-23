"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ChevronLeft, ChevronRight, MapPin, Search } from "lucide-react";
import { apiRequest } from "@/lib/api";
import type { Book, PaginatedResponse, PaginationMeta, Theme, User } from "@/types";
import {
  VisitorFooter,
  VisitorNavbar,
} from "@/components/layout/VisitorNavbar";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";

function KatalogContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const initialQ = searchParams.get("q") || "";
  const initialTheme = searchParams.get("theme") || "";
  const initialSort = searchParams.get("sort") || "relevance";
  const initialPage = Math.max(1, Number(searchParams.get("page") || "1"));

  const [user, setUser] = useState<User | null>(null);
  const [themes, setThemes] = useState<Theme[]>([]);
  const [books, setBooks] = useState<Book[]>([]);
  const [meta, setMeta] = useState<PaginationMeta>({
    page: 1,
    limit: 12,
    total: 0,
    total_pages: 1,
  });
  const [queryInput, setQueryInput] = useState(initialQ);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const pushFilters = useCallback(
    (next: { q?: string; theme?: string; sort?: string; page?: number }) => {
      const params = new URLSearchParams();
      const qVal = next.q !== undefined ? next.q : initialQ;
      const tVal = next.theme !== undefined ? next.theme : initialTheme;
      const sVal = next.sort !== undefined ? next.sort : initialSort;
      const pVal = next.page !== undefined ? next.page : 1;

      if (qVal.trim()) params.set("q", qVal.trim());
      if (tVal) params.set("theme", tVal);
      if (sVal && sVal !== "relevance") params.set("sort", sVal);
      if (pVal > 1) params.set("page", String(pVal));

      const qs = params.toString();
      router.push(qs ? `/katalog?${qs}` : "/katalog");
    },
    [initialQ, initialSort, initialTheme, router]
  );

  useEffect(() => {
    setQueryInput(initialQ);
  }, [initialQ]);

  useEffect(() => {
    let active = true;
    apiRequest<{ user: User }>("/api/auth/me")
      .then((res) => {
        if (active) setUser(res.user);
      })
      .catch(() => null);

    apiRequest<{ data: Theme[] }>("/api/themes")
      .then((res) => {
        if (active) setThemes(res.data);
      })
      .catch(() => null);

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);

    const params = new URLSearchParams();
    if (initialQ) params.set("q", initialQ);
    if (initialTheme) params.set("theme", initialTheme);
    if (initialSort !== "relevance") params.set("sort", initialSort);
    params.set("page", String(initialPage));
    params.set("limit", "12");

    apiRequest<PaginatedResponse<Book>>(`/api/books?${params.toString()}`)
      .then((res) => {
        if (!active) return;
        setBooks(res.data);
        setMeta(res.meta);
      })
      .catch(() => {
        if (active) setError("Gagal memuat katalog buku. Silakan coba lagi.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [initialPage, initialQ, initialSort, initialTheme]);

  const activeThemeName = themes.find((t) => t.slug === initialTheme)?.name;

  function handleSearchSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    pushFilters({ q: queryInput, page: 1 });
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#F9F8F4]">
      <VisitorNavbar userName={user?.full_name} />

      <main className="mx-auto w-full max-w-[1200px] flex-1 px-4 py-8 sm:px-6 lg:px-8">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.06em] text-[#294BB8]">
            Koleksi perpustakaan
          </p>
          <h1 className="mt-1.5 font-serif text-[36px] font-medium leading-[1.15] text-[#172349] sm:text-[40px]">
            Katalog buku
          </h1>
          <p className="mt-2 text-[15px] text-[#55617C]">
            Cari judul, penulis, atau tema. Buku berstatus tersedia dapat
            ditemukan di rak.
          </p>
        </div>

        {/* Search Input */}
        <form
          onSubmit={handleSearchSubmit}
          className="mt-6 flex items-center gap-2 rounded-[14px] border border-[#DCE1EC] bg-white p-2 focus-within:border-[#294BB8] focus-within:ring-2 focus-within:ring-[#294BB8]/15"
        >
          <Search
            className="ml-2.5 h-5 w-5 shrink-0 text-[#55617C]"
            strokeWidth={1.75}
          />
          <input
            type="text"
            value={queryInput}
            onChange={(e) => setQueryInput(e.target.value)}
            placeholder="Cari judul, penulis, atau tema buku"
            className="h-[42px] w-full bg-transparent px-1 text-[15px] text-[#172349] placeholder:text-[#6A748C] focus:outline-none"
          />
          <Button type="submit" size="md" className="shrink-0 px-6">
            Cari buku
          </Button>
        </form>

        {/* Theme Pills */}
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => pushFilters({ theme: "", page: 1 })}
            className={`cursor-pointer rounded-full px-4 py-1.5 text-[13px] font-bold transition-colors ${
              !initialTheme
                ? "bg-[#294BB8] text-white"
                : "bg-[#EDF1FF] text-[#294BB8] hover:bg-[#DFE7FF]"
            }`}
          >
            Semua tema
          </button>
          {themes.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => pushFilters({ theme: t.slug, page: 1 })}
              className={`cursor-pointer rounded-full px-4 py-1.5 text-[13px] font-bold transition-colors ${
                initialTheme === t.slug
                  ? "bg-[#294BB8] text-white"
                  : "bg-[#EDF1FF] text-[#294BB8] hover:bg-[#DFE7FF]"
              }`}
            >
              {t.name}
            </button>
          ))}
        </div>

        {/* Summary Bar & Sort */}
        <div className="mt-7 mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-[19px] font-bold text-[#172349]">
            {loading
              ? "Memuat koleksi..."
              : `${meta.total} buku tersedia${activeThemeName ? ` · ${activeThemeName}` : ""}`}
          </h2>

          <label className="inline-flex items-center gap-2 text-[13px] font-semibold text-[#55617C]">
            <span>Urutkan:</span>
            <select
              value={initialSort}
              onChange={(e) => pushFilters({ sort: e.target.value, page: 1 })}
              className="rounded-[10px] border border-[#DCE1EC] bg-white px-3 py-1.5 text-[13px] font-semibold text-[#172349] focus:border-[#294BB8] focus:outline-none"
            >
              <option value="relevance">Relevansi</option>
              <option value="newest">Terbaru</option>
              <option value="available">Stok terbanyak</option>
              <option value="title_desc">Judul Z–A</option>
            </select>
          </label>
        </div>

        {/* Book Cards */}
        {loading ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2].map((i) => (
              <Skeleton key={i} className="h-[340px] w-full rounded-[16px]" />
            ))}
          </div>
        ) : error ? (
          <div
            role="alert"
            className="rounded-[16px] border border-[#DCE1EC] bg-white p-8 text-center text-[14px] font-semibold text-[#922C38]"
          >
            {error}
          </div>
        ) : books.length === 0 ? (
          <div className="rounded-[16px] border border-[#DCE1EC] bg-white p-10 text-center">
            <p className="text-[16px] font-bold text-[#172349]">
              Buku tidak ditemukan
            </p>
            <p className="mt-1 text-[14px] text-[#55617C]">
              Coba ubah kata kunci pencarian atau pilih tema lain.
            </p>
            <Button
              variant="outline-accent"
              className="mt-4"
              onClick={() => pushFilters({ q: "", theme: "", page: 1 })}
            >
              Reset pencarian
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {books.map((book) => {
              const isLightCover =
                book.cover_color_hex.toUpperCase() === "#EED6AF" ||
                book.cover_color_hex.toUpperCase() === "#F1D7AA";
              return (
                <article
                  key={book.id}
                  className="flex flex-col rounded-[16px] border border-[#DCE1EC] bg-white p-4"
                >
                  {/* Stylized Miniature Book Cover */}
                  <div className="flex h-[156px] items-center justify-center rounded-[12px] bg-[#EDF1FF]">
                    <div
                      className="flex h-[126px] w-[88px] flex-col justify-between rounded-[4px] p-2.5 shadow-sm"
                      style={{
                        backgroundColor: book.cover_color_hex || "#263F86",
                        color: isLightCover ? "#172349" : "#FFFFFF",
                      }}
                    >
                      <div>
                        <p className="text-[7px] font-bold uppercase tracking-[0.06em] opacity-80">
                          {book.cover_code || book.theme_name.slice(0, 3)}
                        </p>
                        <p className="mt-1 font-serif text-[11px] leading-[1.2] line-clamp-3">
                          {book.title}
                        </p>
                      </div>
                      <div
                        className="h-[2px] w-7 rounded-full opacity-70"
                        style={{
                          backgroundColor: isLightCover ? "#172349" : "#FFFFFF",
                        }}
                      />
                    </div>
                  </div>

                  <div className="mt-4 flex flex-1 flex-col">
                    <h3 className="text-[19px] font-bold leading-snug text-[#172349]">
                      {book.title}
                    </h3>
                    <p className="mt-1 text-[13px] text-[#55617C]">
                      {book.author}
                    </p>
                    <p className="mt-0.5 text-[12px] font-medium text-[#55617C]">
                      {book.call_number} · {book.rack_name}
                    </p>

                    <div className="mt-3">
                      <Badge tone="success">
                        {book.available_copies} eksemplar tersedia
                      </Badge>
                    </div>

                    <div className="mt-4 pt-1">
                      <Link
                        href={`/denah/${encodeURIComponent(book.rack_code)}?bookId=${encodeURIComponent(book.id)}`}
                        className="inline-flex w-full items-center justify-center gap-2 rounded-[10px] border border-[#DCE1EC] bg-white px-3 py-2.5 text-[13px] font-semibold text-[#294BB8] transition-colors hover:bg-[#EDF1FF]"
                      >
                        <MapPin className="h-4 w-4 shrink-0" strokeWidth={1.75} />
                        Arahkan saya ke rak tema buku ini
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* Pagination */}
        {meta.total_pages > 1 ? (
          <div className="mt-8 flex items-center justify-center gap-3">
            <Button
              variant="secondary"
              size="sm"
              disabled={meta.page <= 1}
              onClick={() => pushFilters({ page: meta.page - 1 })}
            >
              <ChevronLeft className="h-4 w-4" />
              Sebelumnya
            </Button>
            <span className="text-[13px] font-semibold text-[#55617C]">
              Halaman {meta.page} dari {meta.total_pages}
            </span>
            <Button
              variant="secondary"
              size="sm"
              disabled={meta.page >= meta.total_pages}
              onClick={() => pushFilters({ page: meta.page + 1 })}
            >
              Berikutnya
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        ) : null}
      </main>

      <VisitorFooter />
    </div>
  );
}

export default function KatalogPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#F9F8F4] p-8">
          <div className="mx-auto max-w-[1200px] space-y-6">
            <Skeleton className="h-14 w-64" />
            <Skeleton className="h-[58px] w-full" />
          </div>
        </div>
      }
    >
      <KatalogContent />
    </Suspense>
  );
}
