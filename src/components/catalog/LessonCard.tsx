import Link from "next/link";
import { ArrowRight, BookOpen, Clock, Sparkles } from "lucide-react";
import { SubjectBadge } from "@/components/ui/SubjectBadge";
import {
  isLessonReady,
  SUBJECTS,
  type LessonItem,
  type Track,
} from "@/data/curriculum";

interface LessonCardProps {
  lesson: LessonItem;
  track?: Track;
}

export function LessonCard({ lesson, track }: LessonCardProps) {
  const subject = SUBJECTS[lesson.subjectId];
  const ready = isLessonReady(lesson);

  return (
    <article
      className={`flex flex-col justify-between rounded-2xl border bg-white p-5 shadow-xs transition ${
        ready
          ? "border-indigo-200 ring-1 ring-indigo-100 hover:shadow-md"
          : "border-slate-200 hover:border-slate-300"
      }`}
    >
      <div>
        <div className="flex items-center justify-between gap-2">
          <SubjectBadge
            subjectId={lesson.subjectId}
            label={`${subject.title} • ${lesson.gradeLevel}`}
          />

          <div className="flex items-center gap-1.5">
            {typeof lesson.problemCount === "number" && (
              <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800">
                {lesson.problemCount} โจทย์
              </span>
            )}
            {ready ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-700">
                <Sparkles className="h-3 w-3" />
                พร้อมเรียน
              </span>
            ) : lesson.isPlaceholder ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800">
                <Clock className="h-3 w-3" />
                Coming Soon
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-500">
                <Clock className="h-3 w-3" />
                เฟสถัดไป
              </span>
            )}
          </div>
        </div>

        <p className="mt-3 text-xs font-medium text-slate-500">
          หมวด: {track?.title ?? lesson.trackSlug}
        </p>
        <h3 className="mt-1 text-lg font-bold text-slate-900">
          {lesson.title}
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">
          {lesson.summary}
        </p>

        <div className="mt-4 flex flex-wrap gap-1.5">
          {lesson.tags.map((tag) => (
            <span
              key={tag}
              className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600"
            >
              {tag}
            </span>
          ))}
        </div>
      </div>

      <div className="mt-5 border-t border-slate-100 pt-4">
        {ready ? (
          <Link
            href={`/learn/${lesson.subjectId}/${lesson.trackSlug}/${lesson.slug}`}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700"
          >
            <BookOpen className="h-4 w-4" />
            เข้าสู่บทเรียน
            <ArrowRight className="h-4 w-4" />
          </Link>
        ) : lesson.isPlaceholder ? (
          <Link
            href={`/learn/${lesson.subjectId}/${lesson.trackSlug}/${lesson.slug}`}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-amber-200 bg-amber-50/70 px-4 py-2.5 text-sm font-semibold text-amber-900 transition hover:bg-amber-100"
          >
            <Clock className="h-4 w-4" />
            เปิดดูหน้าบทเรียน (Coming Soon)
            <ArrowRight className="h-4 w-4" />
          </Link>
        ) : (
          <span className="inline-flex w-full items-center justify-center rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs font-medium text-slate-500">
            เตรียมเนื้อหาในเฟสถัดไป
          </span>
        )}
      </div>
    </article>
  );
}
