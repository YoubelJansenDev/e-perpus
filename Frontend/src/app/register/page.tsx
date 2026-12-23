"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, Eye, EyeOff } from "lucide-react";
import { ApiError, apiRequest, saveVirtualNfcUid } from "@/lib/api";
import type { AuthResponse } from "@/types";
import { AuthSplitLayout } from "@/components/layout/AuthSplitLayout";
import { Button } from "@/components/ui/Button";

export default function RegisterPage() {
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    if (password.length < 8) {
      setError("Password wajib minimal 8 karakter.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Konfirmasi password tidak cocok.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await apiRequest<AuthResponse>("/api/auth/register", {
        method: "POST",
        body: JSON.stringify({
          full_name: fullName,
          password,
          confirm_password: confirmPassword,
        }),
      });
      saveVirtualNfcUid(res.user.nfc_card_uid);
      router.push("/beranda?welcome=new");
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : "Gagal mendaftarkan akun. Silakan coba lagi."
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
          Kembali ke absen
        </Link>
      }
      footer={
        <>
          Sudah punya akun?{" "}
          <Link
            href="/login"
            className="font-bold text-[#294BB8] hover:text-[#1F3C96]"
          >
            Masuk dan absen
          </Link>
        </>
      }
    >
      <div>
        <p className="text-[11px] font-bold uppercase tracking-[0.06em] text-[#294BB8]">
          Keanggotaan baru
        </p>
        <h1 className="mt-2 font-serif text-[38px] font-medium leading-[1.12] text-[#172349]">
          Daftar akun
        </h1>
        <p className="mt-2 text-[14px] text-[#55617C]">
          Buat akun untuk mencatat kunjungan Anda.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="reg-fullname"
              className="mb-1.5 block text-[13px] font-semibold text-[#172349]"
            >
              Nama lengkap
            </label>
            <input
              id="reg-fullname"
              type="text"
              required
              minLength={2}
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Contoh: Nabila Putri"
              autoComplete="name"
              className="h-[44px] w-full rounded-[10px] border border-[#DCE1EC] bg-white px-3.5 text-[14px] text-[#172349] placeholder:text-[#6A748C] focus:border-[#294BB8] focus:outline-none focus:ring-2 focus:ring-[#294BB8]/20"
            />
          </div>

          <div>
            <label
              htmlFor="reg-password"
              className="mb-1.5 block text-[13px] font-semibold text-[#172349]"
            >
              Password
            </label>
            <div className="relative">
              <input
                id="reg-password"
                type={showPassword ? "text" : "password"}
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimal 8 karakter"
                autoComplete="new-password"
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

          <div>
            <label
              htmlFor="reg-confirm"
              className="mb-1.5 block text-[13px] font-semibold text-[#172349]"
            >
              Konfirmasi password
            </label>
            <div className="relative">
              <input
                id="reg-confirm"
                type={showConfirm ? "text" : "password"}
                required
                minLength={8}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Ketik ulang password"
                autoComplete="new-password"
                className="h-[44px] w-full rounded-[10px] border border-[#DCE1EC] bg-white pl-3.5 pr-11 text-[14px] text-[#172349] placeholder:text-[#6A748C] focus:border-[#294BB8] focus:outline-none focus:ring-2 focus:ring-[#294BB8]/20"
              />
              <button
                type="button"
                onClick={() => setShowConfirm((prev) => !prev)}
                className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer text-[#55617C] hover:text-[#172349]"
                aria-label={
                  showConfirm
                    ? "Sembunyikan konfirmasi password"
                    : "Tampilkan konfirmasi password"
                }
              >
                {showConfirm ? (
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
            {submitting ? "Mendaftarkan..." : "Daftar dan absen"}
            <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
          </Button>
        </form>
      </div>
    </AuthSplitLayout>
  );
}
