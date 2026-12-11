import type { Metadata } from "next";
import Link from "next/link";
import { Geist_Mono, Noto_Sans_Thai } from "next/font/google";
import { Atom } from "lucide-react";
import "katex/dist/katex.min.css";
import "./globals.css";

const notoSansThai = Noto_Sans_Thai({
  variable: "--font-noto-sans-thai",
  subsets: ["thai", "latin"],
  weight: ["400", "500", "600", "700"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "SciTutor — สื่อการสอนฟิสิกส์และเคมี ม.ปลาย",
  description:
    "แพลตฟอร์มสื่อการสอนฟิสิกส์และเคมี ม.4–ม.6 รองรับสมการวิทยาศาสตร์ สื่อจำลองเชิงโต้ตอบ ชีทสรุป และแนวข้อสอบ A-Level",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="th"
      className={`${notoSansThai.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-slate-50 text-slate-900">
        <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/90 backdrop-blur-md">
          <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
            <Link
              href="/"
              className="flex items-center gap-2.5 font-bold text-slate-900"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-600 text-white shadow-xs">
                <Atom className="h-5 w-5" />
              </span>
              <div className="leading-tight">
                <span className="block text-base tracking-tight">SciTutor</span>
                <span className="block text-[11px] font-medium text-slate-500">
                  Physics & Chemistry ม.ปลาย
                </span>
              </div>
            </Link>

            <nav className="flex items-center gap-1 text-sm font-medium text-slate-600 sm:gap-2">
              <Link
                href="/"
                className="rounded-lg px-2.5 py-1.5 transition hover:bg-slate-100 hover:text-slate-900 sm:px-3"
              >
                หน้าแรก
              </Link>
              <Link
                href="/courses"
                className="rounded-lg px-2.5 py-1.5 transition hover:bg-slate-100 hover:text-slate-900 sm:px-3"
              >
                สารบัญบทเรียน
              </Link>
              <Link
                href="/courses/physics/mechanics/projectile-motion"
                className="hidden rounded-lg px-3 py-1.5 text-sky-700 transition hover:bg-sky-50 md:inline-block"
              >
                ตัวอย่างฟิสิกส์
              </Link>
              <Link
                href="/courses/chemistry/kinetics-equilibrium/acid-base-titration"
                className="hidden rounded-lg px-3 py-1.5 text-emerald-700 transition hover:bg-emerald-50 md:inline-block"
              >
                ตัวอย่างเคมี
              </Link>
              <Link
                href="/dashboard"
                className="rounded-lg px-2.5 py-1.5 transition hover:bg-slate-100 hover:text-slate-900 sm:px-3"
              >
                แดชบอร์ด
              </Link>
              <Link
                href="/login"
                className="rounded-lg bg-indigo-600 px-3 py-1.5 text-white shadow-xs transition hover:bg-indigo-700"
              >
                เข้าสู่ระบบ
              </Link>
            </nav>
          </div>
        </header>

        <main className="flex-1">{children}</main>

        <footer className="border-t border-slate-200 bg-white py-6 text-center text-xs text-slate-500 sm:text-sm">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            SciTutor MVP (Phase 1) — สื่อการสอนฟิสิกส์และเคมี ม.4–ม.6
            ด้วย Next.js, Tailwind CSS, MDX และ KaTeX/mhchem
          </div>
        </footer>
      </body>
    </html>
  );
}
