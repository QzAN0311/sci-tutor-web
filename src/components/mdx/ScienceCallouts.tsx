import type { ReactNode } from "react";
import { BookOpen, Calculator } from "lucide-react";

interface CalloutProps {
  title?: string;
  children: ReactNode;
}

export function FormulaBox({ title = "สูตรสำคัญ", children }: CalloutProps) {
  return (
    <div className="sci-callout-block my-6 rounded-xl border border-indigo-200 bg-indigo-50/70 p-5 shadow-xs">
      <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-indigo-900">
        <Calculator className="h-4 w-4 text-indigo-600" />
        <span>{title}</span>
      </div>
      <div className="text-slate-800 [&_.katex-display]:my-3">{children}</div>
    </div>
  );
}

export function ConceptNote({
  title = "ข้อควรรู้และเทคนิคทำโจทย์",
  children,
}: CalloutProps) {
  return (
    <div className="sci-callout-block my-6 rounded-xl border border-emerald-200 bg-emerald-50/70 p-5 shadow-xs">
      <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-emerald-900">
        <BookOpen className="h-4 w-4 text-emerald-600" />
        <span>{title}</span>
      </div>
      <div className="text-sm leading-relaxed text-slate-800 sm:text-base">
        {children}
      </div>
    </div>
  );
}
