interface PrintStudentHeaderProps {
  subjectTitle: string;
  gradeLevel: string;
  chapterCode: string;
  lessonTitle: string;
  rightMeta: string;
  heading?: string;
  subtitle?: string;
  compact?: boolean;
}

export function PrintStudentHeader({
  subjectTitle,
  gradeLevel,
  chapterCode,
  lessonTitle,
  rightMeta,
  heading,
  subtitle,
  compact = false,
}: PrintStudentHeaderProps) {
  if (compact) {
    return (
      <div className="shrink-0 rounded-xl border border-slate-200 bg-white px-4 py-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-semibold text-slate-600">
          <span>
            วิชา{subjectTitle} ({gradeLevel}) • {chapterCode} {lessonTitle}
          </span>
          <span>{rightMeta}</span>
        </div>
        <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-1.5 text-[11px] text-slate-600">
          <span>ชื่อ–นามสกุล: ____________________________________</span>
          <span>ชั้น / วันที่: _________________________</span>
        </div>
      </div>
    );
  }

  return (
    <header className="sci-lesson-header rounded-2xl border border-slate-200 bg-white p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-slate-600">
        <span>
          วิชา{subjectTitle} ({gradeLevel}) • {chapterCode} {lessonTitle}
        </span>
        <span>{rightMeta}</span>
      </div>

      {heading && (
        <h1 className="mt-1.5 text-xl font-bold text-slate-900 sm:text-2xl">
          {heading}
        </h1>
      )}
      {subtitle && <p className="mt-0.5 text-xs text-slate-500">{subtitle}</p>}

      <div className="mt-3 grid gap-2 border-t border-slate-200 pt-2.5 text-xs text-slate-600 sm:grid-cols-2">
        <div>ชื่อ–นามสกุล: __________________________________________</div>
        <div>ชั้น / วันที่: ___________________________________________</div>
      </div>
    </header>
  );
}
