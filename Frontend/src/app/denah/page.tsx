"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { apiRequest } from "@/lib/api";
import type { Rack } from "@/types";
import { Skeleton } from "@/components/ui/Skeleton";

export default function DenahIndexPage() {
  const router = useRouter();

  useEffect(() => {
    apiRequest<{ data: Rack[] }>("/api/racks")
      .then((res) => {
        const preferred =
          res.data.find((r) => r.code.toUpperCase() === "B2") || res.data[0];
        if (preferred) {
          router.replace(`/denah/${encodeURIComponent(preferred.code)}`);
        } else {
          router.replace("/katalog");
        }
      })
      .catch(() => {
        router.replace("/denah/B2");
      });
  }, [router]);

  return (
    <div className="min-h-screen bg-[#F9F8F4] p-8">
      <div className="mx-auto max-w-[1200px] space-y-4">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-[460px] w-full rounded-[16px]" />
      </div>
    </div>
  );
}
