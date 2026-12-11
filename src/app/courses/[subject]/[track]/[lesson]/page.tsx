import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  Atom,
  ChevronRight,
  Clock,
  FileText,
  FlaskConical,
  HelpCircle,
  Sliders,
} from "lucide-react";
import {
  getLesson,
  getTrack,
  LESSONS,
  SUBJECTS,
  type SubjectId,
} from "@/data/curriculum";
import { getLessonMdx } from "@/lib/mdx";

interface LessonPageProps {
  params: Promise<{
    subject: string;
    track: string;
    lesson: string;
  }>;
}

export function generateStaticParams() {
  return LESSONS.filter((item) => item.hasMdxContent).map((item) => ({
    subject: item.subjectId,
    track: item.trackSlug,
    lesson: item.slug,
  }));
}

export async function generateMetadata({
  params,
}: LessonPageProps): Promise<Metadata> {
  const { subject, track, lesson } = await params;
  if (subject !== "physics" && subject !== "chemistry") {
    return { title: "ไม่พบบทเรียน | SciTutor" };
  }
  const lessonMeta = getLesson(subject, track, lesson);
  if (!lessonMeta) {
    return { title: "ไม่พบบทเรียน | SciTutor" };
  }
  return {
    title: `${lessonMeta.title} | SciTutor`,
    description: lessonMeta.summary,
  };
}

export default async function LessonPage({ params }: LessonPageProps) {
  const { subject, track, lesson } = await params;

  if (subject !== "physics" && subject !== "chemistry") {
    notFound();
  }

  const subjectId: SubjectId = subject;
  const subjectInfo = SUBJECTS[subjectId];
  const trackInfo = getTrack(subjectId, track);
  const lessonMeta = getLesson(subjectId, track, lesson);

  if (!trackInfo || !lessonMeta) {
    notFound();
  }

  const mdxResult = await getLessonMdx(subjectId, track, lesson);
  if (!mdxResult) {
    notFound();
  }

  const isPhysics = subjectId === "physics";

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-12">
      {/* Breadcrumb */}
      <nav
        aria-label="Breadcrumb"
        className="mb-6 flex flex-wrap items-center gap-1.5 text-xs font-medium text-slate-500 sm:text-sm"
      >
        <Link href="/courses" className="hover:text-indigo-600">
          สารบัญบทเรียน
        </Link>
        <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
        <Link
          href={`/courses?subject=${subjectId}`}
          className="hover:text-indigo-600"
        >
          {subjectInfo.title}
        </Link>
        <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
        <span className="text-slate-700">{trackInfo.title}</span>
      </nav>

      {/* Lesson Header */}
      <header className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
              isPhysics
                ? "bg-sky-50 text-sky-700"
                : "bg-emerald-50 text-emerald-700"
            }`}
          >
            {isPhysics ? (
              <Atom className="h-3.5 w-3.5" />
            ) : (
              <FlaskConical className="h-3.5 w-3.5" />
            )}
            {subjectInfo.title} • {trackInfo.title}
          </span>

          <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
            {lessonMeta.gradeLevel}
          </span>

          {mdxResult.frontmatter.duration && (
            <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-700">
              <Clock className="h-3.5 w-3.5" />
              เวลาเรียนประมาณ {mdxResult.frontmatter.duration}
            </span>
          )}
        </div>

        <h1 className="mt-4 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          {mdxResult.frontmatter.title ?? lessonMeta.title}
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-600 sm:text-base">
          {lessonMeta.summary}
        </p>

        <div className="mt-4 flex flex-wrap gap-1.5">
          {lessonMeta.tags.map((tag) => (
            <span
              key={tag}
              className="rounded-md bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600"
            >
              {tag}
            </span>
          ))}
        </div>
      </header>

      {/* Rendered MDX Content */}
      <article className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
        {mdxResult.content}
      </article>

      {/* Phase 3 Placeholders */}
      <section className="mt-6 grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-800">
            <Sliders className="h-4 w-4 text-sky-600" />
            <span>สื่อจำลองเชิงโต้ตอบ</span>
          </div>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-500">
            เตรียมเชื่อมต่อ Interactive Simulation สำหรับบทนี้ในเฟสที่ 3
          </p>
        </div>

        <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-800">
            <FileText className="h-4 w-4 text-amber-600" />
            <span>ชีทสรุป PDF</span>
          </div>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-500">
            เตรียมเชื่อมต่อไฟล์ชีทสรุปจาก Supabase Storage ในเฟสที่ 2–3
          </p>
        </div>

        <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-800">
            <HelpCircle className="h-4 w-4 text-emerald-600" />
            <span>แบบฝึกหัดท้ายบท</span>
          </div>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-500">
            เตรียมระบบ Quiz พร้อมตรวจคำตอบและเฉลยละเอียดในเฟสที่ 3
          </p>
        </div>
      </section>

      {/* Back Link */}
      <div className="mt-8">
        <Link
          href="/courses"
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 shadow-xs transition hover:bg-slate-50"
        >
          <ArrowLeft className="h-4 w-4" />
          กลับไปหน้าสารบัญบทเรียน
        </Link>
      </div>
    </div>
  );
}
