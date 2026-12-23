"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowRight,
  BookOpen,
  Check,
  FlaskConical,
  Plus,
  Scale,
  Search,
} from "lucide-react";
import { apiRequest } from "@/lib/api";
import type { Theme, User } from "@/types";
import {
  VisitorFooter,
  VisitorNavbar,
} from "@/components/layout/VisitorNavbar";
import { BookStackIllustration } from "@/components/ui/BookStackIllustration";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";

function ThemeIcon({ name, color }: { name: string; color: string }) {
  const props = { className: "h-5 w-5", strokeWidth: 1.75, style: { color } };
  switch (name) {
    case "plus":
      return <Plus {...props} />;
    case "scale":
      return <Scale {...props} />;
    case "flask-conical":
      return <FlaskConical {...props} />;
    default:
      return <BookOpen {...props} />;
  }
}

function BerandaContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const isNewUser = searchParams.get("welcome") === "new";

  const [user, setUser] = useState<User | null>(null);
  const [themes, setThemes] = useState<Theme[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState("");

  useEffect(() => {
    let active = true;
    Promise.all([
      apiRequest<{ user: User }>("/api/auth/me").catch(() => null),
      apiRequest<{ data: Theme[] }>("/api/themes"),
    ])
      .then(([meRes, themeRes]) => {
        if (!active) return;
        if (meRes) setUser(meRes.user);
        setThemes(themeRes.data);
      })
      .catch(() => {
        if (active) setError("Gagal memuat daftar tema buku.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  function handleSearch(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const trimmed = query.trim();
    router.push(
      trimmed ? `/katalog?q=${encodeURIComponent(trimmed)}` : "/katalog"
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#F9F8F4]">
      <VisitorNavbar userName={user?.full_name} />

      <main className="mx-auto w-full max-w-[1200px] flex-1 px-4 py-8 sm:px-6 lg:px-8">
        {/* Hero Welcome Banner */}
        <section className="overflow-hidden rounded-[18px] bg-[#17264F] px-7 py-9 text-white sm:px-11 sm:py-11">
          <div className="flex flex-col items-start justify-between gap-8 md:flex-row md:items-center">
            <div className="max-w-[560px]">
              <p className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.08em] text-[#E5A65F]">
                <Check className="h-3.5 w-3.5" strokeWidth={2.5} />
                Kunjungan tercatat
              </p>
              <h1 className="mt-3 font-serif text-[34px] font-medium leading-[1.15] sm:text-[44px]">
                {isNewUser
                  ? "Selamat datang di Perpustakaan Karawang"
                  : user?.full_name
                    ? `Selamat datang kembali, ${user.full_name}, di Perpustakaan Karawang`
                    : "Selamat datang di Perpustakaan Karawang"}
              </h1>
              <p className="mt-3.5 text-[15px] text-[#DCE1EC]">
                {isNewUser
                  ? "Akun Anda sudah siap. Yuk, temukan bacaan pertama Anda."
                  : "Mau baca apa hari ini? Cari buku atau jelajahi koleksi berdasarkan tema."}
              </p>
            </div>
            <div className="shrink-0">
              <BookStackIllustration compact />
            </div>
          </div>
        </section>

        {/* Quick Search Bar */}
        <form
          onSubmit={handleSearch}
          className="mt-6 flex items-center gap-2 rounded-[14px] border border-[#DCE1EC] bg-white p-2 focus-within:border-[#294BB8] focus-within:ring-2 focus-within:ring-[#294BB8]/15"
        >
          <Search
            className="ml-2.5 h-5 w-5 shrink-0 text-[#55617C]"
            strokeWidth={1.75}
          />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari judul, penulis, atau tema buku"
            className="h-[42px] w-full bg-transparent px-1 text-[15px] text-[#172349] placeholder:text-[#6A748C] focus:outline-none"
          />
          <Button type="submit" size="md" className="shrink-0 px-6">
            Cari buku
          </Button>
        </form>

        {/* Theme Grid */}
        <section className="mt-10">
          <div className="mb-5 flex items-center justify-between gap-4">
            <h2 className="font-serif text-[28px] font-medium text-[#172349]">
              Jelajahi berdasarkan tema
            </h2>
            <Link
              href="/katalog"
              className="inline-flex items-center gap-1 text-[14px] font-bold text-[#294BB8] hover:text-[#1F3C96]"
            >
              Lihat semua koleksi
              <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
            </Link>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[0, 1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-[158px] w-full rounded-[16px]" />
              ))}
            </div>
          ) : error ? (
            <div className="rounded-[16px] border border-[#DCE1EC] bg-white p-6 text-center text-[14px] font-medium text-[#922C38]">
              {error}
            </div>
          ) : themes.length === 0 ? (
            <div className="rounded-[16px] border border-[#DCE1EC] bg-white p-8 text-center text-[14px] text-[#55617C]">
              Belum ada tema koleksi yang terdaftar.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {themes.map((theme) => (
                <Link
                  key={theme.id}
                  href={`/katalog?theme=${encodeURIComponent(theme.slug)}`}
                  className="group rounded-[16px] border border-[#DCE1EC] bg-white p-5 transition-colors hover:border-[#294BB8]/50"
                >
                  <div
                    className="mb-4 flex h-10 w-10 items-center justify-center rounded-[10px]"
                    style={{ backgroundColor: theme.accent_bg_hex }}
                  >
                    <ThemeIcon
                      name={theme.icon_name}
                      color={theme.accent_fg_hex}
                    />
                  </div>
                  <h3 className="text-[19px] font-bold text-[#172349]">
                    {theme.name}
                  </h3>
                  <p className="mt-1 text-[13px] text-[#55617C]">
                    {theme.description}
                  </p>
                  <p className="mt-3 inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-[0.06em] text-[#294BB8] group-hover:underline">
                    {theme.primary_rack_code
                      ? `RAK ${theme.primary_rack_code}`
                      : "LIHAT KOLEKSI"}
                    <ArrowRight className="h-3.5 w-3.5" strokeWidth={2} />
                  </p>
                </Link>
              ))}
            </div>
          )}
        </section>
      </main>

      <VisitorFooter />
    </div>
  );
}

export default function BerandaPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#F9F8F4] p-8">
          <div className="mx-auto max-w-[1200px] space-y-6">
            <Skeleton className="h-[220px] w-full rounded-[18px]" />
            <Skeleton className="h-[58px] w-full rounded-[14px]" />
          </div>
        </div>
      }
    >
      <BerandaContent />
    </Suspense>
  );
}
