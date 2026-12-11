import { Suspense } from "react";
import type { Metadata } from "next";
import { CourseCatalog } from "@/components/CourseCatalog";

export const metadata: Metadata = {
  title: "สารบัญบทเรียน | SciTutor",
  description:
    "เลือกดูบทเรียนฟิสิกส์และเคมี ม.4–ม.6 พร้อมตัวกรองระดับชั้นและแท็กเตรียมสอบ A-Level",
};

export default function CoursesPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
          สารบัญบทเรียนฟิสิกส์และเคมี ม.ปลาย
        </h1>
        <p className="mt-2 text-sm text-slate-600 sm:text-base">
          กรองบทเรียนตามรายวิชา ระดับชั้น (ม.4–ม.6) หรือแท็กเป้าหมายการสอบ
          เพื่อทดลองเปิดอ่านบทเรียนตัวอย่างในเฟสที่ 1
        </p>
      </div>

      <Suspense
        fallback={
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
            กำลังโหลดรายการบทเรียน...
          </div>
        }
      >
        <CourseCatalog />
      </Suspense>
    </div>
  );
}
