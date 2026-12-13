interface PrintProblemBadgeProps {
  num: string;
  badge?: string;
}

export function PrintProblemBadge({ num, badge }: PrintProblemBadgeProps) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="inline-flex h-6 min-w-6 items-center justify-center rounded-md bg-slate-900 px-2 text-xs font-bold text-white">
        ข้อ {num}
      </span>
      {badge && (
        <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-700">
          {badge}
        </span>
      )}
    </div>
  );
}
