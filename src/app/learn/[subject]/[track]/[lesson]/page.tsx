import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Clock } from "lucide-react";
import { LessonView } from "@/components/science/LessonView";
import { SubjectBadge } from "@/components/ui/SubjectBadge";
import {
  getLesson,
  getTrack,
  isLessonReady,
  LESSONS,
  SUBJECTS,
  type SubjectId,
} from "@/data/curriculum";
import { getExtractedLesson } from "@/lib/extracted-lessons";
import { getLessonMdx } from "@/lib/mdx";
import { getLessonSummaryPdfUrl } from "@/lib/pdf-paths";

interface LearnLessonPageProps {
  params: Promise<{
    subject: string;
    track: string;
    lesson: string;
  }>;
}

export function generateStaticParams() {
  return LESSONS.filter((item) => isLessonReady(item) || item.isPlaceholder).map((item) => ({
    subject: item.subjectId,
    track: item.trackSlug,
    lesson: item.slug,
  }));
}

export async function generateMetadata({
  params,
}: LearnLessonPageProps): Promise<Metadata> {
  const { subject, track, lesson } = await params;
  if (subject !== "physics" && subject !== "chemistry") {
    return { title: "ห้องเรียนออนไลน์ | SciTutor" };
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

export default async function LearnLessonPage({ params }: LearnLessonPageProps) {
  const { subject, track, lesson } = await params;

  if (subject !== "physics" && subject !== "chemistry") {
    notFound();
  }

  const subjectId: SubjectId = subject;
  const subjectInfo = SUBJECTS[subjectId];
  const trackInfo = getTrack(subjectId, track);
  const lessonMeta = getLesson(subjectId, track, lesson);

  if (!trackInfo || !lessonMeta || (!isLessonReady(lessonMeta) && !lessonMeta.isPlaceholder)) {
    notFound();
  }

  if (lessonMeta.isPlaceholder && !isLessonReady(lessonMeta)) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-2 text-xs font-medium text-slate-500"
          >
            <Link href="/courses" className="hover:text-slate-800">
              สารบัญบทเรียน
            </Link>
            <span>/</span>
            <span>{subjectInfo.title}</span>
            <span>/</span>
            <span className="text-slate-700">{trackInfo.title}</span>
          </nav>

          <Link
            href="/courses"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            กลับไปหน้าสารบัญบทเรียน
          </Link>
        </div>

        <header className="mb-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
          <div className="flex flex-wrap items-center gap-2">
            <SubjectBadge
              subjectId={lessonMeta.subjectId}
              label={`${subjectInfo.title} • ${lessonMeta.gradeLevel}`}
            />
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
              <Clock className="h-3 w-3" />
              Coming Soon
            </span>
          </div>
          <h1 className="mt-3 text-2xl font-bold text-slate-900 sm:text-3xl">
            {lessonMeta.title}
          </h1>
        </header>

        <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
          <Clock className="mx-auto h-10 w-10 text-slate-400" />
          <p className="mt-4 text-lg font-bold text-slate-800">Coming Soon</p>
          <p className="mt-2 text-sm text-slate-500">
            เนื้อหา แบบฝึกหัด และสื่อการสอนสำหรับบทนี้กำลังอยู่ระหว่างการจัดเตรียม
          </p>
        </div>
      </div>
    );
  }

  const [mdxResult, extractedBundle] = await Promise.all([
    getLessonMdx(subjectId, track, lesson),
    getExtractedLesson(subjectId, track, lesson),
  ]);

  if (!mdxResult && !extractedBundle) {
    notFound();
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
      <LessonView
        subjectInfo={subjectInfo}
        trackInfo={trackInfo}
        lessonMeta={lessonMeta}
        mdxContent={mdxResult?.content}
        mdxDuration={mdxResult?.frontmatter.duration}
        extractedBundle={extractedBundle}
        pdfUrl={getLessonSummaryPdfUrl(lessonMeta.sheetPdfPath)}
        backHref="/courses"
        backLabel="กลับไปหน้าสารบัญบทเรียน"
        rootCrumbHref="/courses"
        rootCrumbLabel="สารบัญบทเรียน"
      />
    </div>
  );
}
