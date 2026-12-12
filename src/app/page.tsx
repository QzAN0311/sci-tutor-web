import Link from "next/link";
import {
  ArrowRight,
  Atom,
  BookOpen,
  Calculator,
  CheckCircle2,
  FileText,
  FlaskConical,
  SlidersHorizontal,
} from "lucide-react";
import { isLessonReady, LESSONS, SUBJECTS } from "@/data/curriculum";

export default function HomePage() {
  const readyLessons = LESSONS.filter((l) => isLessonReady(l));
  const readyLessonsCount = readyLessons.length;
  const totalExtractedProblems = readyLessons.reduce(
    (sum, item) => sum + (item.problemCount ?? 0),
    0
  );
  const totalLabsCount = new Set(
    readyLessons.flatMap(
      (item) =>
        item.simulationKeys ??
        (item.simulationKey ? [item.simulationKey] : [])
    )
  ).size;

  return (
    <div className="pb-16">
      {/* Hero Section */}
      <section className="border-b border-slate-200 bg-gradient-to-b from-indigo-50/70 via-white to-slate-50">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
              <CheckCircle2 className="h-3.5 w-3.5" />
              พร้อมเรียนแล้ว {readyLessonsCount} บทเรียน • คลังโจทย์{" "}
              {totalExtractedProblems} ข้อ • {totalLabsCount} Interactive Labs
            </span>

            <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 sm:text-5xl sm:leading-tight">
              สื่อการสอน<span className="text-sky-600">ฟิสิกส์</span>และ
              <span className="text-emerald-600">เคมี</span> ม.ปลาย
              <span className="mt-1 block text-xl font-semibold text-slate-600 sm:text-2xl">
                เข้าใจกลไก เห็นภาพสมการ และพร้อมสอบ A-Level
              </span>
            </h1>

            <p className="mt-5 text-base leading-relaxed text-slate-600 sm:text-lg">
              รวมเนื้อหา ม.4–ม.6 จัดหมวดหมู่ตามโครงสร้างข้อสอบ TCAS / A-Level
              แสดงผลสูตรฟิสิกส์และสมการเคมีคมชัดด้วย KaTeX + mhchem
              รองรับการใช้งานทั้งบน iPad ของนักเรียนและหน้าจอคอมพิวเตอร์ของผู้สอน
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                href="/courses"
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
              >
                <BookOpen className="h-4 w-4" />
                ดูสารบัญบทเรียนทั้งหมด ({LESSONS.length} บท)
                <ArrowRight className="h-4 w-4" />
              </Link>

              <Link
                href="/learn/physics/mechanics/mechanical-equilibrium"
                className="inline-flex items-center gap-2 rounded-xl border border-sky-200 bg-sky-50 px-4 py-3 text-sm font-semibold text-sky-800 transition hover:bg-sky-100"
              >
                <Atom className="h-4 w-4 text-sky-600" />
                ฟิสิกส์ บทที่ 4–7 (240 โจทย์)
              </Link>

              <Link
                href="/learn/chemistry/stoichiometry-gases/solutions"
                className="inline-flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800 transition hover:bg-emerald-100"
              >
                <FlaskConical className="h-4 w-4 text-emerald-600" />
                เคมี บทที่ 4–5 (170 โจทย์)
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Subject Overview Cards */}
      <section className="mx-auto mt-12 max-w-6xl px-4 sm:px-6">
        <div className="mb-6 flex items-end justify-between">
          <div>
            <h2 className="text-xl font-bold text-slate-900 sm:text-2xl">
              โครงสร้างรายวิชาหลัก
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              แบ่งออกเป็น 5 หมวดสาระต่อวิชา (พร้อมบทเรียนตัวอย่างที่เปิดอ่านได้แล้ว{" "}
              {readyLessonsCount} บท)
            </p>
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          {/* Physics Card */}
          <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-xs transition hover:border-sky-300 hover:shadow-md">
            <div>
              <div className="flex items-center justify-between">
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-sky-100 text-sky-600">
                  <Atom className="h-6 w-6" />
                </span>
                <span className="rounded-full bg-sky-50 px-3 py-1 text-xs font-semibold text-sky-700">
                  {SUBJECTS.physics.totalTracks} หมวด • วางแผน{" "}
                  {SUBJECTS.physics.totalChaptersPlanned} บท
                </span>
              </div>
              <h3 className="mt-4 text-xl font-bold text-slate-900">
                วิชา{SUBJECTS.physics.title} ({SUBJECTS.physics.englishTitle})
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                {SUBJECTS.physics.description}
              </p>
              <ul className="mt-4 grid grid-cols-1 gap-1.5 text-sm text-slate-700 sm:grid-cols-2">
                <li>• กลศาสตร์ (ม.4)</li>
                <li>• คลื่นและแสง (ม.5)</li>
                <li>• ไฟฟ้าและแม่เหล็ก (ม.5–ม.6)</li>
                <li>• อุณหพลศาสตร์และของไหล (ม.6)</li>
                <li>• ฟิสิกส์แผนใหม่ (ม.6)</li>
              </ul>
            </div>
            <div className="mt-6 pt-4 border-t border-slate-100">
              <Link
                href="/courses?subject=physics"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-sky-700 hover:text-sky-800"
              >
                เลือกดูบทเรียนฟิสิกส์
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          {/* Chemistry Card */}
          <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-xs transition hover:border-emerald-300 hover:shadow-md">
            <div>
              <div className="flex items-center justify-between">
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-100 text-emerald-600">
                  <FlaskConical className="h-6 w-6" />
                </span>
                <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                  {SUBJECTS.chemistry.totalTracks} หมวด • วางแผน{" "}
                  {SUBJECTS.chemistry.totalChaptersPlanned} บท
                </span>
              </div>
              <h3 className="mt-4 text-xl font-bold text-slate-900">
                วิชา{SUBJECTS.chemistry.title} ({SUBJECTS.chemistry.englishTitle})
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                {SUBJECTS.chemistry.description}
              </p>
              <ul className="mt-4 grid grid-cols-1 gap-1.5 text-sm text-slate-700 sm:grid-cols-2">
                <li>• พื้นฐานเคมีและโครงสร้างสาร (ม.4)</li>
                <li>• ปริมาณสัมพันธ์และแก๊ส (ม.4–ม.5)</li>
                <li>• อัตรา สมดุล และกรด-เบส (ม.5)</li>
                <li>• เคมีไฟฟ้า (ม.5)</li>
                <li>• เคมีอินทรีย์และพอลิเมอร์ (ม.6)</li>
              </ul>
            </div>
            <div className="mt-6 pt-4 border-t border-slate-100">
              <Link
                href="/courses?subject=chemistry"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-700 hover:text-emerald-800"
              >
                เลือกดูบทเรียนเคมี
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* MVP Highlights */}
      <section className="mx-auto mt-14 max-w-6xl px-4 sm:px-6">
        <h2 className="text-xl font-bold text-slate-900 sm:text-2xl">
          จุดเด่นของระบบสื่อการสอน (MVP Architecture)
        </h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <Calculator className="h-6 w-6 text-indigo-600" />
            <h3 className="mt-3 font-semibold text-slate-900">
              KaTeX + mhchem
            </h3>
            <p className="mt-1.5 text-sm text-slate-600">
              แสดงสมการเวกเตอร์ เศษส่วน และสมการเคมีที่มีลูกศรผันกลับได้คมชัด
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <SlidersHorizontal className="h-6 w-6 text-sky-600" />
            <h3 className="mt-3 font-semibold text-slate-900">
              กรองตามชั้นปีและแท็ก
            </h3>
            <p className="mt-1.5 text-sm text-slate-600">
              ค้นหาบทเรียนได้ทั้งตามชั้น ม.4–ม.6 และแท็กเป้าหมาย #ALevel
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <BookOpen className="h-6 w-6 text-emerald-600" />
            <h3 className="mt-3 font-semibold text-slate-900">
              สื่อจำลองเชิงโต้ตอบ
            </h3>
            <p className="mt-1.5 text-sm text-slate-600">
              ปรับค่าตัวแปรพร้อมแอนิเมชันแบบเรียลไทม์ฝังในหัวข้อย่อยทั้ง 10
              Interactive Labs
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <FileText className="h-6 w-6 text-amber-600" />
            <h3 className="mt-3 font-semibold text-slate-900">
              ชีทสรุปและคลังข้อสอบ PDF
            </h3>
            <p className="mt-1.5 text-sm text-slate-600">
              เปิดอ่านและดาวน์โหลดชีทสรุปพร้อมชุดแบบฝึกหัดขนาด A4 ทั้ง 23 ไฟล์ได้ทันที
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
