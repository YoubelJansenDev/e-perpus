import Link from "next/link";
import { BookOpen } from "lucide-react";
import { BookStackIllustration } from "@/components/ui/BookStackIllustration";

interface AuthSplitLayoutProps {
  topRightAction?: React.ReactNode;
  children: React.ReactNode;
  footer?: React.ReactNode;
}

export function AuthSplitLayout({
  topRightAction,
  children,
  footer,
}: AuthSplitLayoutProps) {
  return (
    <div className="grid min-h-screen grid-cols-1 lg:grid-cols-2">
      {/* Left Navy Brand Panel */}
      <aside className="hidden flex-col justify-between bg-[#17264F] px-12 py-10 text-white lg:flex">
        <Link href="/login" className="inline-flex items-center gap-3 w-fit">
          <span className="flex h-10 w-10 items-center justify-center rounded-[10px] bg-[#344B8B]">
            <BookOpen className="h-5 w-5 text-white" strokeWidth={1.75} />
          </span>
          <span className="text-[20px] font-bold tracking-tight">E-Perpus</span>
        </Link>

        <div className="my-auto max-w-[460px] py-10">
          <p className="mb-4 text-[11px] font-bold uppercase tracking-[0.08em] text-[#E5A65F]">
            Perpustakaan Karawang
          </p>
          <h1 className="font-serif text-[52px] font-medium leading-[1.08] tracking-tight text-white">
            Temukan bacaan, buka wawasan.
          </h1>
          <p className="mt-5 text-[16px] leading-relaxed text-[#DCE1EC]">
            Ruang bersama untuk membaca, belajar, dan menemukan hal baru di
            Karawang.
          </p>
          <div className="mt-12">
            <BookStackIllustration />
          </div>
        </div>

        <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-[0.06em] text-[#DCE1EC]/80">
          <span>Karawang, Jawa Barat</span>
          <span>Layanan Pengunjung</span>
        </div>
      </aside>

      {/* Right Form Panel */}
      <main className="flex min-h-screen flex-col justify-between bg-[#F9F8F4] px-6 py-8 sm:px-12">
        <div className="flex items-center justify-between">
          <Link href="/login" className="inline-flex items-center gap-2.5 lg:invisible">
            <span className="flex h-9 w-9 items-center justify-center rounded-[10px] bg-[#294BB8]">
              <BookOpen className="h-4 w-4 text-white" strokeWidth={1.75} />
            </span>
            <span className="text-[17px] font-bold text-[#172349]">
              E-Perpus
            </span>
          </Link>
          <div>{topRightAction}</div>
        </div>

        <div className="mx-auto my-auto w-full max-w-[400px] py-10">
          {children}
        </div>

        <div className="text-center text-[14px] text-[#55617C]">{footer}</div>
      </main>
    </div>
  );
}
