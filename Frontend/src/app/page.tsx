"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { apiRequest } from "@/lib/api";
import type { User } from "@/types";
import { Skeleton } from "@/components/ui/Skeleton";

export default function HomePage() {
  const router = useRouter();

  useEffect(() => {
    apiRequest<{ user: User }>("/api/auth/me")
      .then((res) => {
        if (res.user.role === "admin") {
          router.replace("/admin/dashboard");
        } else {
          router.replace("/beranda");
        }
      })
      .catch(() => {
        router.replace("/login");
      });
  }, [router]);

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F9F8F4] p-6">
      <div className="w-full max-w-[360px] space-y-4">
        <Skeleton className="h-10 w-2/3" />
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-11 w-full" />
      </div>
    </main>
  );
}
