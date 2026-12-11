import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  Atom,
  BookOpen,
  FlaskConical,
  HelpCircle,
  Sliders,
} from "lucide-react";
import { isLessonReady, LESSONS, TRACKS } from "@/data/curriculum";

export const metadata: Metadata = {
  title: "ศูนย์รวมบทเรียน | SciTutor",
  description:
    "เข้าถึงบทเรียนฟิสิกส์และเคมี ม.ปลาย แบบฝึกหัด 410 ข้อ และห้องทดลองเสมือนได้ทันทีโดยไม่ต้องเข้าสู่ระบบ",
};

export default function DashboardPage() {
  const readyLessons = LESSONS.filter((l) => isLessonReady(l));
  const physicsLessons = readyLessons.filter((l) => l.subjectId === "physics");
  const chemistryLessons = readyLessons.filter(
    (l) => l.subjectId === "chemistry"
  );
  const totalProblems = readyLessons.reduce(
    (sum, l) => sum + (l.problemCount ?? 0),
    0
  );
  const labCount = readyLessons.filter((l) => Boolean(l.simulationKey)).length;

  const trackTitleMap = new Map(
    TRACKS.map((t) => [`${t.subjectId}:${t.slug}`, t.title])
  );

  return (
    <div className="mx-auto max-w-5xl space-y-10 px-4 py-10 sm:px-6">
      {/* Study Hub Header */}
      <section className="rounded-2xl border border-indigo-200 bg-gradient-to-br from-indigo-50 via-white to-sky-50 p-6 shadow-xs sm:p-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <span className="inline-block rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-800">
              เปิดให้เข้าเรียนฟรีทุกบท — ไม่ต้องเข้าสู่ระบบ
            </span>
            <h1 className="mt-3 text-2xl font-bold text-slate-900 sm:text-3xl">
              ศูนย์รวมบทเรียนฟิสิกส์และเคมี ม.ปลาย
            </h1>
            <p className="mt-1.5 text-sm text-slate-600 sm:text-base">
              เลือกบทเรียนด้านล่างเพื่ออ่านสรุปสูตร ฝึกทำโจทย์พร้อมเฉลยละเอียด
              และทดลองใช้ Interactive Labs ได้ทันที
            </p>
          </div>
          <Link
            href="/courses"
            className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-indigo-700"
          >
            <BookOpen className="h-4 w-4" />
            ดูสารบัญทั้งหมด
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {/* Summary Stats */}
        <div className="mt-6 grid gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
              <BookOpen className="h-4 w-4 text-indigo-600" />
              บทเรียนพร้อมเรียน
            </div>
            <p className="mt-1 text-2xl font-bold text-slate-900">
              {readyLessons.length} บท
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
              <HelpCircle className="h-4 w-4 text-amber-600" />
              คลังโจทย์แบบฝึกหัด
            </div>
            <p className="mt-1 text-2xl font-bold text-slate-900">
              {totalProblems} ข้อ
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
              <Sliders className="h-4 w-4 text-emerald-600" />
              ห้องทดลองเสมือน
            </div>
            <p className="mt-1 text-2xl font-bold text-slate-900">
              {labCount} Interactive Labs
            </p>
          </div>
        </div>
      </section>

      {/* Physics Ready Lessons */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <Atom className="h-5 w-5 text-sky-600" />
          <h2 className="text-xl font-bold text-slate-900">
            วิชาฟิสิกส์ ({physicsLessons.length} บท)
          </h2>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {physicsLessons.map((lesson) => (
            <Link
              key={lesson.slug}
              href={`/learn/${lesson.subjectId}/${lesson.trackSlug}/${lesson.slug}`}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition hover:border-sky-300 hover:shadow-md"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full bg-sky-50 px-2.5 py-0.5 text-xs font-semibold text-sky-700">
                    {trackTitleMap.get(
                      `${lesson.subjectId}:${lesson.trackSlug}`
                    ) ?? lesson.trackSlug}{" "}
                    • {lesson.gradeLevel}
                  </span>
                  {typeof lesson.problemCount === "number" && (
                    <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
                      {lesson.problemCount} โจทย์
                    </span>
                  )}
                </div>
                <h3 className="mt-3 text-lg font-bold text-slate-900">
                  {lesson.title}
                </h3>
                <p className="mt-1.5 text-sm text-slate-600">{lesson.summary}</p>
              </div>
              <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-sky-700">
                เข้าเรียนบทนี้
                <ArrowRight className="h-4 w-4" />
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Chemistry Ready Lessons */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <FlaskConical className="h-5 w-5 text-emerald-600" />
          <h2 className="text-xl font-bold text-slate-900">
            วิชาเคมี ({chemistryLessons.length} บท)
          </h2>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {chemistryLessons.map((lesson) => (
            <Link
              key={lesson.slug}
              href={`/learn/${lesson.subjectId}/${lesson.trackSlug}/${lesson.slug}`}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition hover:border-emerald-300 hover:shadow-md"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                    {trackTitleMap.get(
                      `${lesson.subjectId}:${lesson.trackSlug}`
                    ) ?? lesson.trackSlug}{" "}
                    • {lesson.gradeLevel}
                  </span>
                  {typeof lesson.problemCount === "number" && (
                    <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
                      {lesson.problemCount} โจทย์
                    </span>
                  )}
                </div>
                <h3 className="mt-3 text-lg font-bold text-slate-900">
                  {lesson.title}
                </h3>
                <p className="mt-1.5 text-sm text-slate-600">{lesson.summary}</p>
              </div>
              <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-emerald-700">
                เข้าเรียนบทนี้
                <ArrowRight className="h-4 w-4" />
              </span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
