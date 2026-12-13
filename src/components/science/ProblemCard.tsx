"use client";

import { CheckCircle2, Eye, EyeOff, XCircle } from "lucide-react";
import type { AnswerCheckState } from "@/hooks/usePracticeProgress";
import type { ExtractedProblem } from "@/types/lesson-content";
import { ProblemBody } from "./ProblemBody";
import { SolutionDrawer } from "./SolutionDrawer";

interface ProblemCardProps {
  problem: ExtractedProblem;
  checkState?: AnswerCheckState;
  isRevealed: boolean;
  onInputChange: (value: string) => void;
  onCheckAnswer: () => void;
  onToggleReveal: () => void;
}

export function ProblemCard({
  problem,
  checkState,
  isRevealed,
  onInputChange,
  onCheckAnswer,
  onToggleReveal,
}: ProblemCardProps) {
  const hasNumericAnswer = typeof problem.expectedAnswer === "number";

  return (
    <article
      data-testid={`problem-card-${problem.id}`}
      className="sci-problem-card rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="inline-flex h-7 min-w-7 items-center justify-center rounded-lg bg-indigo-600 px-2 text-xs font-bold text-white">
            ข้อ {problem.num}
          </span>
          {problem.badge && (
            <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">
              {problem.badge}
            </span>
          )}
        </div>
      </div>

      <div className="mt-3">
        <ProblemBody problem={problem} />
      </div>

      {/* Action Bar */}
      <div className="mt-4 flex flex-wrap items-center gap-2.5 border-t border-slate-100 pt-4">
        {hasNumericAnswer && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              onCheckAnswer();
            }}
            className="flex flex-wrap items-center gap-2"
          >
            <input
              type="text"
              inputMode="decimal"
              data-testid={`problem-answer-input-${problem.id}`}
              value={checkState?.input ?? ""}
              onChange={(e) => onInputChange(e.target.value)}
              placeholder="พิมพ์คำตอบตัวเลข"
              aria-label={`คำตอบข้อ ${problem.num}`}
              className="w-36 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none focus-visible:outline-2 focus-visible:outline-indigo-600"
            />
            {problem.unit && (
              <span className="text-xs font-medium text-slate-500">
                {problem.unit}
              </span>
            )}
            <button
              type="submit"
              data-testid={`problem-check-btn-${problem.id}`}
              className="rounded-lg bg-sky-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-sky-700 focus-visible:outline-2 focus-visible:outline-sky-700"
            >
              ตรวจคำตอบ
            </button>

            {checkState?.isCorrect === true && (
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                ถูกต้อง!
              </span>
            )}
            {checkState?.isCorrect === false && (
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-rose-700">
                <XCircle className="h-4 w-4 text-rose-600" />
                ยังไม่ตรง ลองดูวิธีทำด้านล่าง
              </span>
            )}
          </form>
        )}

        <button
          type="button"
          data-testid={`problem-toggle-solution-${problem.id}`}
          onClick={onToggleReveal}
          className="ml-auto inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-indigo-600"
        >
          {isRevealed ? (
            <>
              <EyeOff className="h-3.5 w-3.5" />
              ซ่อนเฉลย
            </>
          ) : (
            <>
              <Eye className="h-3.5 w-3.5" />
              แสดงเฉลยวิธีทำ
            </>
          )}
        </button>
      </div>

      {isRevealed && <SolutionDrawer problem={problem} />}
    </article>
  );
}
