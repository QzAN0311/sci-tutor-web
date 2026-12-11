import Link from "next/link";
import { ArrowLeft, BookOpen, SearchX } from "lucide-react";

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-2xl flex-col items-center justify-center px-4 py-20 text-center sm:px-6">
      <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
        <SearchX className="h-8 w-8" />
      </span>

      <p className="mt-5 text-sm font-semibold text-indigo-600">404</p>
      <h1 className="mt-1 text-2xl font-bold text-slate-900 sm:text-3xl">
        ไม่พบหน้าที่คุณต้องการ
      </h1>
      <p className="mt-2.5 text-sm leading-relaxed text-slate-600 sm:text-base">
        ลิงก์บทเรียนหรือหน้านี้อาจถูกย้ายชื่อ หรือยังอยู่ในระหว่างการจัดทำเนื้อหา
      </p>

      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 shadow-xs transition hover:bg-slate-50"
        >
          <ArrowLeft className="h-4 w-4" />
          กลับหน้าแรก
        </Link>
        <Link
          href="/courses"
          className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-indigo-700"
        >
          <BookOpen className="h-4 w-4" />
          ดูสารบัญบทเรียนทั้งหมด
        </Link>
      </div>
    </div>
  );
}
