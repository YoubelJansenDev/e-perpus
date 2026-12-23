"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, Check } from "lucide-react";
import { apiRequest } from "@/lib/api";
import type { Book, RackDetailResponse, User } from "@/types";
import {
  VisitorFooter,
  VisitorNavbar,
} from "@/components/layout/VisitorNavbar";
import { LibraryFloorMap2D } from "@/components/map/LibraryFloorMap2D";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";

function DenahDetailContent() {
  const params = useParams<{ rackCode: string }>();
  const searchParams = useSearchParams();
  const router = useRouter();

  const rackCode = params.rackCode || "B2";
  const bookId = searchParams.get("bookId");

  const [user, setUser] = useState<User | null>(null);
  const [rackDetail, setRackDetail] = useState<RackDetailResponse | null>(null);
  const [book, setBook] = useState<Book | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);

    const requests: Promise<unknown>[] = [
      apiRequest<{ user: User }>("/api/auth/me")
        .then((res) => {
          if (active) setUser(res.user);
        })
        .catch(() => null),
      apiRequest<{ data: RackDetailResponse }>(
        `/api/racks/${encodeURIComponent(rackCode)}`
      ).then((res) => {
        if (active) setRackDetail(res.data);
      }),
    ];

    if (bookId) {
      requests.push(
        apiRequest<{ data: Book }>(`/api/books/${encodeURIComponent(bookId)}`)
          .then((res) => {
            if (active) setBook(res.data);
          })
          .catch(() => null)
      );
    }

    Promise.all(requests)
      .catch(() => {
        if (active) setError("Denah rak yang diminta belum tersedia.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [bookId, rackCode]);

  const targetRack = rackDetail?.rack;

  return (
    <div className="flex min-h-screen flex-col bg-[#F9F8F4]">
      <VisitorNavbar userName={user?.full_name} />

      <main className="mx-auto w-full max-w-[1200px] flex-1 px-4 py-8 sm:px-6 lg:px-8">
        <Link
          href="/katalog"
          className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-[#294BB8] hover:text-[#1F3C96]"
        >
          <ArrowLeft className="h-4 w-4" strokeWidth={1.75} />
          Kembali ke katalog
        </Link>

        <h1 className="mt-2 font-serif text-[38px] font-medium leading-[1.15] text-[#172349]">
          Petunjuk ke rak
        </h1>
        <p className="mt-1.5 text-[15px] text-[#55617C]">
          Ikuti rute dari area layar pencarian menuju rak tema buku yang Anda
          pilih.
        </p>

        {loading ? (
          <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[1fr_360px]">
            <Skeleton className="h-[460px] w-full rounded-[16px]" />
            <Skeleton className="h-[340px] w-full rounded-[16px]" />
          </div>
        ) : error || !rackDetail || !targetRack ? (
          <div className="mt-6 rounded-[16px] border border-[#DCE1EC] bg-white p-8 text-center">
            <p className="text-[15px] font-semibold text-[#922C38]">
              {error || "Denah rak tidak ditemukan."}
            </p>
            <Button
              variant="outline-accent"
              className="mt-4"
              onClick={() => router.push("/katalog")}
            >
              Kembali ke katalog
            </Button>
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[1fr_360px]">
            <LibraryFloorMap2D
              targetRack={targetRack}
              floorRacks={rackDetail.floor_racks}
              bookId={bookId}
            />

            {/* Side Direction Card */}
            <aside className="h-fit rounded-[16px] border border-[#DCE1EC] bg-white p-6">
              <span className="inline-block rounded-full bg-[#EDF1FF] px-3 py-1 text-[11px] font-bold uppercase tracking-[0.06em] text-[#294BB8]">
                {targetRack.name.toUpperCase()} · LANTAI {targetRack.floor}
              </span>

              <h2 className="mt-4 font-serif text-[32px] font-medium leading-tight text-[#172349]">
                {targetRack.theme_name || targetRack.zone_label || targetRack.name}
              </h2>
              <p className="mt-1.5 text-[14px] text-[#55617C]">
                {book
                  ? `Tujuan untuk buku ${book.title}.`
                  : `Rak berada di sebelah ${targetRack.side_direction}.`}
              </p>

              <ol className="mt-6 space-y-4">
                {targetRack.directions.map((step) => (
                  <li key={step.step} className="flex items-start gap-3">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#EDF1FF] text-[12px] font-bold text-[#294BB8]">
                      {step.step}
                    </span>
                    <div>
                      <p className="text-[14px] font-bold text-[#172349]">
                        {step.title}
                      </p>
                      <p className="mt-0.5 text-[13px] text-[#55617C]">
                        {step.detail}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>

              <Button
                variant="primary"
                size="lg"
                className="mt-7 w-full"
                onClick={() => router.push("/beranda")}
              >
                <Check className="h-4.5 w-4.5" strokeWidth={2} />
                Selesai, terima kasih banyak
              </Button>
            </aside>
          </div>
        )}
      </main>

      <VisitorFooter />
    </div>
  );
}

export default function DenahRackPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#F9F8F4] p-8">
          <div className="mx-auto max-w-[1200px] space-y-4">
            <Skeleton className="h-10 w-64" />
            <Skeleton className="h-[460px] w-full rounded-[16px]" />
          </div>
        </div>
      }
    >
      <DenahDetailContent />
    </Suspense>
  );
}
