"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, Eye, EyeOff } from "lucide-react";
import { ApiError, apiRequest } from "@/lib/api";
import type { AuthResponse } from "@/types";
import { AuthSplitLayout } from "@/components/layout/AuthSplitLayout";
import { Button } from "@/components/ui/Button";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await apiRequest<AuthResponse>("/api/admin/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });
      router.push("/admin/dashboard");
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : "Email atau password petugas tidak sesuai."
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthSplitLayout
      topRightAction={
        <Link
          href="/login"
          className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-[#294BB8] hover:text-[#1F3C96]"
        >
          <ArrowLeft className="h-4 w-4" strokeWidth={1.75} />
          Check-in pengunjung
        </Link>
      }
      footer={<span>Hanya untuk petugas resmi Perpustakaan Karawang.</span>}
    >
      <div>
        <p className="text-[11px] font-bold uppercase tracking-[0.06em] text-[#294BB8]">
          Panel petugas
        </p>
        <h1 className="mt-2 font-serif text-[38px] font-medium leading-[1.12] text-[#172349]">
          Masuk petugas
        </h1>
        <p className="mt-2 text-[14px] text-[#55617C]">
          Kelola koleksi buku, peminjaman, dan pengingat pengembalian.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="admin-email"
              className="mb-1.5 block text-[13px] font-semibold text-[#172349]"
            >
              Email petugas
            </label>
            <input
              id="admin-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="petugas@eperpus-karawang.local"
              autoComplete="email"
              className="h-[44px] w-full rounded-[10px] border border-[#DCE1EC] bg-white px-3.5 text-[14px] text-[#172349] placeholder:text-[#6A748C] focus:border-[#294BB8] focus:outline-none focus:ring-2 focus:ring-[#294BB8]/20"
            />
          </div>

          <div>
            <label
              htmlFor="admin-password"
              className="mb-1.5 block text-[13px] font-semibold text-[#172349]"
            >
              Password
            </label>
            <div className="relative">
              <input
                id="admin-password"
                type={showPassword ? "text" : "password"}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Masukkan password"
                autoComplete="current-password"
                className="h-[44px] w-full rounded-[10px] border border-[#DCE1EC] bg-white pl-3.5 pr-11 text-[14px] text-[#172349] placeholder:text-[#6A748C] focus:border-[#294BB8] focus:outline-none focus:ring-2 focus:ring-[#294BB8]/20"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer text-[#55617C] hover:text-[#172349]"
                aria-label={
                  showPassword ? "Sembunyikan password" : "Tampilkan password"
                }
              >
                {showPassword ? (
                  <EyeOff className="h-4.5 w-4.5" strokeWidth={1.75} />
                ) : (
                  <Eye className="h-4.5 w-4.5" strokeWidth={1.75} />
                )}
              </button>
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

          <Button
            type="submit"
            size="lg"
            disabled={submitting}
            className="w-full"
          >
            {submitting ? "Memverifikasi..." : "Masuk ke panel petugas"}
            <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
          </Button>
        </form>
      </div>
    </AuthSplitLayout>
  );
}
