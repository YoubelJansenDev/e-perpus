"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, ArrowUpRight, Eye, EyeOff, Nfc } from "lucide-react";
import {
  ApiError,
  apiRequest,
  getSavedVirtualNfcUid,
  saveVirtualNfcUid,
} from "@/lib/api";
import type { AuthResponse } from "@/types";
import { AuthSplitLayout } from "@/components/layout/AuthSplitLayout";
import { VirtualNfcScanner } from "@/components/auth/VirtualNfcScanner";
import { Button } from "@/components/ui/Button";

type LoginTab = "password" | "nfc";

export default function LoginPage() {
  const router = useRouter();
  const [tab, setTab] = useState<LoginTab>("password");
  const [fullName, setFullName] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handlePasswordLogin(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await apiRequest<AuthResponse>("/api/auth/login", {
        method: "POST",
        body: JSON.stringify({ full_name: fullName, password }),
      });
      saveVirtualNfcUid(res.user.nfc_card_uid);
      router.push("/beranda?welcome=returning");
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : "Gagal masuk. Periksa kembali nama dan password Anda."
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function handleVirtualNfcLogin() {
    setError(null);
    setSubmitting(true);
    try {
      const savedUid = getSavedVirtualNfcUid() || "VIRTUAL-AUTO";
      const res = await apiRequest<AuthResponse>("/api/auth/nfc-checkin", {
        method: "POST",
        body: JSON.stringify({ nfc_card_uid: savedUid }),
      });
      saveVirtualNfcUid(res.user.nfc_card_uid);
      router.push("/beranda?welcome=returning");
    } catch (err) {
      const msg =
        err instanceof ApiError
          ? err.message
          : "Kartu NFC belum dapat dibaca. Silakan coba lagi.";
      setError(msg);
      throw err;
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthSplitLayout
      topRightAction={
        <Link
          href="/admin/login"
          className="inline-flex items-center gap-1 text-[14px] font-semibold text-[#294BB8] hover:text-[#1F3C96]"
        >
          Akses petugas
          <ArrowUpRight className="h-4 w-4" strokeWidth={1.75} />
        </Link>
      }
      footer={
        <>
          Belum punya akun?{" "}
          <Link
            href="/register"
            className="font-bold text-[#294BB8] hover:text-[#1F3C96]"
          >
            Daftar akun
          </Link>
        </>
      }
    >
      <div>
        <p className="text-[11px] font-bold uppercase tracking-[0.06em] text-[#294BB8]">
          Check-in pengunjung
        </p>
        <h1 className="mt-2 font-serif text-[38px] font-medium leading-[1.12] text-[#172349]">
          {tab === "nfc" ? "Absen dengan kartu NFC" : "Absen kunjungan"}
        </h1>
        <p className="mt-2 text-[14px] text-[#55617C]">
          {tab === "nfc"
            ? "Gunakan kartu perpustakaan virtual untuk check-in cepat."
            : "Silakan absen sebelum menjelajahi perpustakaan."}
        </p>

        {/* Segmented Control */}
        <div className="mt-6 grid grid-cols-2 rounded-[12px] bg-[#EDF0F7] p-1">
          <button
            type="button"
            onClick={() => {
              setTab("password");
              setError(null);
            }}
            className={`cursor-pointer rounded-[10px] px-3 py-2 text-[13px] font-semibold transition-all ${
              tab === "password"
                ? "bg-white text-[#294BB8] shadow-xs"
                : "text-[#55617C] hover:text-[#172349]"
            }`}
          >
            Nama &amp; password
          </button>
          <button
            type="button"
            onClick={() => {
              setTab("nfc");
              setError(null);
            }}
            className={`inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-[10px] px-3 py-2 text-[13px] font-semibold transition-all ${
              tab === "nfc"
                ? "bg-white text-[#294BB8] shadow-xs"
                : "text-[#55617C] hover:text-[#172349]"
            }`}
          >
            <Nfc className="h-4 w-4" strokeWidth={1.75} />
            Kartu NFC
          </button>
        </div>

        <div className="mt-6">
          {tab === "password" ? (
            <form onSubmit={handlePasswordLogin} className="space-y-4">
              <div>
                <label
                  htmlFor="login-fullname"
                  className="mb-1.5 block text-[13px] font-semibold text-[#172349]"
                >
                  Nama lengkap
                </label>
                <input
                  id="login-fullname"
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Contoh: Nabila Putri"
                  autoComplete="username"
                  className="h-[44px] w-full rounded-[10px] border border-[#DCE1EC] bg-white px-3.5 text-[14px] text-[#172349] placeholder:text-[#6A748C] focus:border-[#294BB8] focus:outline-none focus:ring-2 focus:ring-[#294BB8]/20"
                />
              </div>

              <div>
                <label
                  htmlFor="login-password"
                  className="mb-1.5 block text-[13px] font-semibold text-[#172349]"
                >
                  Password
                </label>
                <div className="relative">
                  <input
                    id="login-password"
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
                      showPassword
                        ? "Sembunyikan password"
                        : "Tampilkan password"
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
                {submitting ? "Memproses..." : "Masuk dan absen"}
                <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
              </Button>

              <button
                type="button"
                onClick={() => {
                  setTab("nfc");
                  setError(null);
                }}
                className="flex w-full cursor-pointer items-center gap-3 rounded-[10px] bg-[#EDF1FF] px-4 py-3 text-left text-[12px] leading-snug text-[#172349] transition-colors hover:bg-[#DFE7FF]"
              >
                <Nfc
                  className="h-4.5 w-4.5 shrink-0 text-[#294BB8]"
                  strokeWidth={1.75}
                />
                <span>
                  Atau tahan ikon <strong>Kartu NFC virtual</strong> untuk
                  absen tanpa mengetik password.
                </span>
              </button>
            </form>
          ) : (
            <div className="space-y-4">
              <VirtualNfcScanner
                onScanComplete={handleVirtualNfcLogin}
                busy={submitting}
                error={error}
              />
              <p className="text-center text-[13px] text-[#55617C]">
                Kartu tidak terbaca?{" "}
                <button
                  type="button"
                  onClick={() => {
                    setTab("password");
                    setError(null);
                  }}
                  className="cursor-pointer font-bold text-[#294BB8] hover:text-[#1F3C96]"
                >
                  Gunakan nama &amp; password
                </button>
              </p>
            </div>
          )}
        </div>
      </div>
    </AuthSplitLayout>
  );
}
