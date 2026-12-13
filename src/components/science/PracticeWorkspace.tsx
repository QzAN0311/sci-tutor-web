"use client";

import { useMemo, useState } from "react";
import {
  Download,
  ExternalLink,
  Eye,
  EyeOff,
  HelpCircle,
  RotateCcw,
  Search,
  Trophy,
} from "lucide-react";
import type { SubjectId } from "@/data/curriculum";
import { usePracticeProgress } from "@/hooks/usePracticeProgress";
import { getExerciseSetPdfUrl } from "@/lib/pdf-paths";
import type { ExtractedProblemSet } from "@/types/lesson-content";
import { ProblemCard } from "./ProblemCard";

interface PracticeWorkspaceProps {
  subjectId: SubjectId;
  lessonSlug: string;
  problemSets: ExtractedProblemSet[];
}

export function PracticeWorkspace({
  subjectId,
  lessonSlug,
  problemSets,
}: PracticeWorkspaceProps) {
  const [activeSetId, setActiveSetId] = useState<string>(
    problemSets[0]?.id ?? ""
  );
  const [selectedGroupId, setSelectedGroupId] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");

  const {
    checkedAnswers,
    revealedIds,
    setAnswerInput,
    checkNumericAnswer,
    toggleReveal,
    setAllRevealed,
    resetProblems,
    getSummary,
  } = usePracticeProgress(subjectId, lessonSlug);

  const activeSet = useMemo(
    () => problemSets.find((s) => s.id === activeSetId) ?? problemSets[0],
    [problemSets, activeSetId]
  );

  const filteredGroups = useMemo(() => {
    if (!activeSet) return [];
    const q = searchQuery.trim().toLowerCase();

    return activeSet.groups
      .filter(
        (g) => selectedGroupId === "all" || g.sectionId === selectedGroupId
      )
      .map((g) => ({
        ...g,
        problems: g.problems.filter((p) => {
          if (!q) return true;
          const text =
            `${p.num} ${p.badge ?? ""} ${p.topicLabel ?? ""} ${p.promptHtml}`.toLowerCase();
          return text.includes(q);
        }),
      }))
      .filter((g) => g.problems.length > 0);
  }, [activeSet, selectedGroupId, searchQuery]);

  const activeSetProblems = useMemo(
    () => (activeSet ? activeSet.groups.flatMap((g) => g.problems) : []),
    [activeSet]
  );

  const visibleProblemIds = useMemo(
    () => filteredGroups.flatMap((g) => g.problems.map((p) => p.id)),
    [filteredGroups]
  );

  const allVisibleRevealed =
    visibleProblemIds.length > 0 &&
    visibleProblemIds.every((id) => Boolean(revealedIds[id]));

  const numericCheckSummary = useMemo(
    () => getSummary(activeSetProblems),
    [getSummary, activeSetProblems]
  );

  if (problemSets.length === 0 || !activeSet) {
    return null;
  }

  const activeSetPdfUrl = getExerciseSetPdfUrl(
    subjectId,
    lessonSlug,
    activeSet.id
  );
  const progressPercent =
    numericCheckSummary.totalNumeric > 0
      ? Math.round(
          (numericCheckSummary.correct / numericCheckSummary.totalNumeric) * 100
        )
      : 0;

  return (
    <div data-testid="practice-workspace" className="space-y-6">
      {/* Controls & Set Selector */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            {problemSets.map((setItem) => (
              <button
                key={setItem.id}
                type="button"
                data-testid={`problem-set-tab-${setItem.id}`}
                onClick={() => {
                  setActiveSetId(setItem.id);
                  setSelectedGroupId("all");
                }}
                className={`rounded-xl px-4 py-2 text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-indigo-600 ${
                  activeSet.id === setItem.id
                    ? "bg-indigo-600 text-white shadow-xs"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                {setItem.label}
              </button>
            ))}
          </div>

          <div className="relative w-full md:w-64">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ค้นหาโจทย์หรือหัวข้อ..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pr-3 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
          <div className="flex flex-wrap items-center gap-2">
            {activeSet.badge && (
              <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-700">
                {activeSet.badge}
              </span>
            )}
            {activeSet.groups.length > 1 && (
              <select
                value={selectedGroupId}
                onChange={(e) => setSelectedGroupId(e.target.value)}
                aria-label="กรองตามหัวข้อย่อย"
                className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700"
              >
                <option value="all">ทุกหัวข้อในชุดนี้</option>
                {activeSet.groups.map((g, i) => (
                  <option
                    key={g.sectionId ?? String(i)}
                    value={g.sectionId ?? String(i)}
                  >
                    {g.heading ?? g.sectionId}
                  </option>
                ))}
              </select>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {visibleProblemIds.length > 0 && (
              <button
                type="button"
                onClick={() =>
                  setAllRevealed(visibleProblemIds, !allVisibleRevealed)
                }
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-indigo-600"
              >
                {allVisibleRevealed ? (
                  <>
                    <EyeOff className="h-3.5 w-3.5" />
                    ซ่อนเฉลยทั้งหมด
                  </>
                ) : (
                  <>
                    <Eye className="h-3.5 w-3.5" />
                    ขยายเฉลยทั้งหมด
                  </>
                )}
              </button>
            )}

            <a
              href={activeSetPdfUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-900 transition hover:bg-amber-100"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              เปิดอ่าน PDF ชุดนี้
            </a>
            <a
              href={activeSetPdfUrl}
              download
              className="inline-flex items-center gap-1.5 rounded-lg bg-amber-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-amber-700"
            >
              <Download className="h-3.5 w-3.5" />
              ดาวน์โหลด PDF ชุดนี้
            </a>

            {numericCheckSummary.totalNumeric > 0 && (
              <>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-800">
                  <Trophy className="h-3.5 w-3.5 text-amber-600" />
                  ตอบถูก {numericCheckSummary.correct} /{" "}
                  {numericCheckSummary.totalNumeric} ข้อ (ตรวจแล้ว{" "}
                  {numericCheckSummary.attempted})
                </span>
                <button
                  type="button"
                  onClick={() =>
                    resetProblems(activeSetProblems.map((p) => p.id))
                  }
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-indigo-600"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  รีเซ็ตคำตอบชุดนี้
                </button>
              </>
            )}
          </div>
        </div>

        {/* Numeric Progress Bar */}
        {numericCheckSummary.totalNumeric > 0 && (
          <div className="mt-4 space-y-1.5 border-t border-slate-100 pt-3">
            <div className="flex items-center justify-between text-xs text-slate-600">
              <span>
                ความคืบหน้า: ตรวจแล้ว {numericCheckSummary.attempted} /{" "}
                {numericCheckSummary.totalNumeric} ข้อ
              </span>
              <span className="font-semibold text-emerald-700">
                ถูกต้อง {numericCheckSummary.correct} ข้อ ({progressPercent}%)
              </span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-emerald-500 transition-all duration-300"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>
        )}
      </div>

      {/* Problem Groups */}
      {filteredGroups.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
          ไม่พบโจทย์ที่ตรงกับคำค้นหา
        </div>
      ) : (
        <div className="space-y-8">
          {filteredGroups.map((group, groupIdx) => (
            <div
              key={group.sectionId ?? `group-${groupIdx}`}
              className="space-y-4"
            >
              {group.heading && (
                <h3 className="flex items-center gap-2 text-base font-bold text-slate-900 sm:text-lg">
                  <HelpCircle className="h-5 w-5 text-indigo-600" />
                  <span>{group.heading}</span>
                </h3>
              )}

              <div className="space-y-4">
                {group.problems.map((problem) => (
                  <ProblemCard
                    key={problem.id}
                    problem={problem}
                    checkState={checkedAnswers[problem.id]}
                    isRevealed={Boolean(revealedIds[problem.id])}
                    onInputChange={(val) => setAnswerInput(problem.id, val)}
                    onCheckAnswer={() => checkNumericAnswer(problem)}
                    onToggleReveal={() => toggleReveal(problem.id)}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
