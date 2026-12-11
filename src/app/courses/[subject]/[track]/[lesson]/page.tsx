import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  getLesson,
  getTrack,
  isLessonReady,
  LESSONS,
  SUBJECTS,
  type SubjectId,
} from "@/data/curriculum";
import { LessonView } from "@/components/science/LessonView";
import { getExtractedLesson } from "@/lib/extracted-lessons";
import { getLessonMdx } from "@/lib/mdx";

interface LessonPageProps {
  params: Promise<{
    subject: string;
    track: string;
    lesson: string;
  }>;
}

export function generateStaticParams() {
  return LESSONS.filter((item) => isLessonReady(item)).map((item) => ({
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

  if (!trackInfo || !lessonMeta || !isLessonReady(lessonMeta)) {
    notFound();
  }

  const [mdxResult, extractedBundle] = await Promise.all([
    getLessonMdx(subjectId, track, lesson),
    Promise.resolve(getExtractedLesson(subjectId, track, lesson)),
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
        backHref="/courses"
        backLabel="กลับไปหน้าสารบัญบทเรียน"
        rootCrumbHref="/courses"
        rootCrumbLabel="สารบัญบทเรียน"
      />
    </div>
  );
}
