"use client";

import { useMemo, useState } from "react";
import {
  CheckCircle2,
  Eye,
  EyeOff,
  HelpCircle,
  Save,
  Search,
  Trophy,
  XCircle,
} from "lucide-react";
import type { SubjectId } from "@/data/curriculum";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";
import type { ExtractedProblem, ExtractedProblemSet } from "@/types/lesson-content";

interface PracticeWorkspaceProps {
  subjectId: SubjectId;
  trackSlug: string;
  lessonSlug: string;
  problemSets: ExtractedProblemSet[];
}

interface AnswerCheckState {
  input: string;
  isCorrect: boolean | null;
}

export function PracticeWorkspace({
  subjectId,
  trackSlug,
  lessonSlug,
  problemSets,
}: PracticeWorkspaceProps) {
  const [activeSetId, setActiveSetId] = useState<string>(
    problemSets[0]?.id ?? ""
  );
  const [selectedGroupId, setSelectedGroupId] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});
  const [checkedAnswers, setCheckedAnswers] = useState<
    Record<string, AnswerCheckState>
  >({});
  const [saveStatus, setSaveStatus] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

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

  const numericCheckSummary = useMemo(() => {
    if (!activeSet) return { totalNumeric: 0, correct: 0, attempted: 0 };
    const allProblems = activeSet.groups.flatMap((g) => g.problems);
    const numericProblems = allProblems.filter(
      (p) => typeof p.expectedAnswer === "number"
    );
    let correct = 0;
    let attempted = 0;
    for (const p of numericProblems) {
      const state = checkedAnswers[p.id];
      if (state && state.isCorrect !== null) {
        attempted += 1;
        if (state.isCorrect) correct += 1;
      }
    }
    return { totalNumeric: numericProblems.length, correct, attempted };
  }, [activeSet, checkedAnswers]);

  if (problemSets.length === 0 || !activeSet) {
    return null;
  }

  const toggleReveal = (problemId: string) => {
    setRevealedIds((prev) => ({ ...prev, [problemId]: !prev[problemId] }));
  };

  const handleCheckNumeric = (problem: ExtractedProblem) => {
    if (typeof problem.expectedAnswer !== "number") return;
    const raw = checkedAnswers[problem.id]?.input ?? "";
    const parsed = Number.parseFloat(raw.replace(/,/g, "").trim());
    if (Number.isNaN(parsed)) {
      setCheckedAnswers((prev) => ({
        ...prev,
        [problem.id]: { input: raw, isCorrect: false },
      }));
      return;
    }

    const expected = problem.expectedAnswer;
    const tolerance = Math.max(0.02, Math.abs(expected) * 0.02);
    const isCorrect = Math.abs(parsed - expected) <= tolerance;

    setCheckedAnswers((prev) => ({
      ...prev,
      [problem.id]: { input: raw, isCorrect },
    }));
  };

  const handleSaveProgress = async () => {
    setSaveStatus(null);
    const supabase = createBrowserSupabaseClient();
    if (!supabase) {
      setSaveStatus(
        `บันทึกผลชั่วคราวบนหน้าจอ: ถูก ${numericCheckSummary.correct} จาก ${numericCheckSummary.totalNumeric} ข้อ (เชื่อมต่อ Supabase เพื่อบันทึกลงบัญชี)`
      );
      return;
    }

    setSaving(true);
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        setSaveStatus(
          "กรุณาเข้าสู่ระบบก่อนบันทึกคะแนนลงในแดชบอร์ดผู้เรียน"
        );
        return;
      }

      const { data: lessonRow } = await supabase
        .from("lessons")
        .select("id, tracks!inner(subjects!inner(slug))")
        .eq("slug", lessonSlug)
        .eq("tracks.slug", trackSlug)
        .eq("tracks.subjects.slug", subjectId)
        .maybeSingle();

      if (!lessonRow) {
        setSaveStatus(
          "ยังไม่พบข้อมูลบทเรียนนี้ในฐานข้อมูล Supabase (กรุณารัน 0003_seed_curriculum.sql)"
        );
        return;
      }

      const { error } = await supabase.from("quiz_attempts").insert({
        user_id: user.id,
        lesson_id: lessonRow.id,
        score: numericCheckSummary.correct,
        total_questions: numericCheckSummary.totalNumeric,
        answers_snapshot: {
          setId: activeSet.id,
          attempted: numericCheckSummary.attempted,
        },
      });

      if (error) {
        setSaveStatus(`บันทึกคะแนนไม่สำเร็จ: ${error.message}`);
      } else {
        setSaveStatus(
          `บันทึกคะแนนเรียบร้อยแล้ว (${numericCheckSummary.correct}/${numericCheckSummary.totalNumeric} ข้อ)`
        );
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Controls & Set Selector */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            {problemSets.map((setItem) => (
              <button
                key={setItem.id}
                type="button"
                onClick={() => {
                  setActiveSetId(setItem.id);
                  setSelectedGroupId("all");
                  setSaveStatus(null);
                }}
                className={`rounded-xl px-4 py-2 text-sm font-semibold transition ${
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

          {numericCheckSummary.totalNumeric > 0 && (
            <div className="flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-800">
                <Trophy className="h-3.5 w-3.5 text-amber-600" />
                ตอบถูก {numericCheckSummary.correct} /{" "}
                {numericCheckSummary.totalNumeric} ข้อ (ตรวจแล้ว{" "}
                {numericCheckSummary.attempted})
              </span>
              <button
                type="button"
                onClick={handleSaveProgress}
                disabled={saving}
                className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-emerald-700 disabled:bg-slate-300"
              >
                <Save className="h-3.5 w-3.5" />
                {saving ? "กำลังบันทึก..." : "บันทึกคะแนน"}
              </button>
            </div>
          )}
        </div>

        {saveStatus && (
          <p className="mt-3 rounded-xl bg-slate-50 px-3.5 py-2 text-xs font-medium text-slate-700">
            {saveStatus}
          </p>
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
                {group.problems.map((problem) => {
                  const isRevealed = Boolean(revealedIds[problem.id]);
                  const checkState = checkedAnswers[problem.id];
                  const hasNumericAnswer =
                    typeof problem.expectedAnswer === "number";

                  return (
                    <article
                      key={problem.id}
                      className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6"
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

                      <div
                        className="sci-notes-prose mt-3 text-slate-800"
                        dangerouslySetInnerHTML={{ __html: problem.promptHtml }}
                      />

                      {problem.extraSvg && (
                        <div
                          className="mt-3 overflow-x-auto"
                          dangerouslySetInnerHTML={{ __html: problem.extraSvg }}
                        />
                      )}

                      {/* Numeric Check Bar (for Physics problems with numeric answers) */}
                      <div className="mt-4 flex flex-wrap items-center gap-2.5 border-t border-slate-100 pt-4">
                        {hasNumericAnswer && (
                          <div className="flex flex-wrap items-center gap-2">
                            <input
                              type="text"
                              inputMode="decimal"
                              value={checkState?.input ?? ""}
                              onChange={(e) =>
                                setCheckedAnswers((prev) => ({
                                  ...prev,
                                  [problem.id]: {
                                    input: e.target.value,
                                    isCorrect: null,
                                  },
                                }))
                              }
                              placeholder="พิมพ์คำตอบตัวเลข"
                              aria-label={`คำตอบข้อ ${problem.num}`}
                              className="w-36 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none"
                            />
                            {problem.unit && (
                              <span className="text-xs font-medium text-slate-500">
                                {problem.unit}
                              </span>
                            )}
                            <button
                              type="button"
                              onClick={() => handleCheckNumeric(problem)}
                              className="rounded-lg bg-sky-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-sky-700"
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
                          </div>
                        )}

                        <button
                          type="button"
                          onClick={() => toggleReveal(problem.id)}
                          className="ml-auto inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100"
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

                      {/* Solution Drawer */}
                      {isRevealed && (
                        <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50/60 p-4 text-sm text-slate-800">
                          {problem.solutionHtml ? (
                            <div
                              className="sci-notes-prose"
                              dangerouslySetInnerHTML={{
                                __html: problem.solutionHtml,
                              }}
                            />
                          ) : (
                            <div className="space-y-2">
                              {problem.givenHtml && (
                                <p>
                                  <strong className="text-emerald-950">
                                    กำหนดให้:{" "}
                                  </strong>
                                  <span
                                    dangerouslySetInnerHTML={{
                                      __html: problem.givenHtml,
                                    }}
                                  />
                                </p>
                              )}
                              {problem.formulaHtml && (
                                <p>
                                  <strong className="text-emerald-950">
                                    สูตรที่ใช้:{" "}
                                  </strong>
                                  <span
                                    dangerouslySetInnerHTML={{
                                      __html: problem.formulaHtml,
                                    }}
                                  />
                                </p>
                              )}
                              {problem.stepsHtml && problem.stepsHtml.length > 0 && (
                                <div>
                                  <strong className="text-emerald-950">
                                    วิธีทำทีละขั้นตอน:
                                  </strong>
                                  <ol className="mt-1 list-decimal space-y-1 pl-5">
                                    {problem.stepsHtml.map((step, sIdx) => (
                                      <li
                                        key={sIdx}
                                        dangerouslySetInnerHTML={{
                                          __html: step,
                                        }}
                                      />
                                    ))}
                                  </ol>
                                </div>
                              )}
                              {problem.finalAnswer && (
                                <p className="pt-1 font-semibold text-emerald-900">
                                  คำตอบ: {problem.finalAnswer}
                                </p>
                              )}
                            </div>
                          )}
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
