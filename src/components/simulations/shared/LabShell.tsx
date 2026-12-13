import type { ReactNode } from "react";

interface LabShellProps {
  accent: "sky" | "emerald";
  icon: ReactNode;
  title: string;
  subtitle: string;
  actions?: ReactNode;
  sidebarWidth?: "260" | "270";
  controls: ReactNode;
  children: ReactNode;
}

const BORDER_CLASS: Record<LabShellProps["accent"], string> = {
  sky: "border-sky-200",
  emerald: "border-emerald-200",
};

const ICON_BADGE_CLASS: Record<LabShellProps["accent"], string> = {
  sky: "bg-sky-100 text-sky-700",
  emerald: "bg-emerald-100 text-emerald-700",
};

const GRID_CLASS: Record<NonNullable<LabShellProps["sidebarWidth"]>, string> = {
  "260": "lg:grid-cols-[260px_1fr]",
  "270": "lg:grid-cols-[270px_1fr]",
};

export function LabShell({
  accent,
  icon,
  title,
  subtitle,
  actions,
  sidebarWidth = "260",
  controls,
  children,
}: LabShellProps) {
  return (
    <div
      className={`rounded-2xl border ${BORDER_CLASS[accent]} bg-white p-5 shadow-xs sm:p-6`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
        <div className="flex items-center gap-2">
          <span
            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${ICON_BADGE_CLASS[accent]}`}
          >
            {icon}
          </span>
          <div>
            <h3 className="text-base font-bold text-slate-900">{title}</h3>
            <p className="text-xs text-slate-500">{subtitle}</p>
          </div>
        </div>
        {actions && <div className="flex items-center gap-1.5">{actions}</div>}
      </div>

      <div className={`mt-5 grid gap-6 ${GRID_CLASS[sidebarWidth]}`}>
        <div className="space-y-4 rounded-xl bg-slate-50 p-4">{controls}</div>
        {children}
      </div>
    </div>
  );
}
