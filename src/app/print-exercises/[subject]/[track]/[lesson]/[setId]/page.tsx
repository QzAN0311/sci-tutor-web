import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SUBJECTS, type SubjectId } from "@/data/curriculum";
import {
  getAllExtractedLessons,
  getExtractedLesson,
} from "@/lib/extracted-lessons";
import type { ExtractedProblem } from "@/types/lesson-content";

interface PrintExerciseSetPageProps {
  params: Promise<{
    subject: string;
    track: string;
    lesson: string;
    setId: string;
  }>;
}

export async function generateStaticParams() {
  const paths: Array<{
    subject: string;
    track: string;
    lesson: string;
    setId: string;
  }> = [];

  const bundles = await getAllExtractedLessons();
  for (const bundle of bundles) {
    for (const setItem of bundle.problemSets) {
      paths.push({
        subject: bundle.subjectId,
        track: bundle.trackSlug,
        lesson: bundle.lessonSlug,
        setId: setItem.id,
      });
    }
  }
  return paths;
}

export async function generateMetadata({
  params,
}: PrintExerciseSetPageProps): Promise<Metadata> {
  const { subject, track, lesson, setId } = await params;
  if (subject !== "physics" && subject !== "chemistry") {
    return { title: "ชุดแบบฝึกหัด | SciTutor" };
  }
  const bundle = await getExtractedLesson(subject, track, lesson);
  const setItem = bundle?.problemSets.find((s) => s.id === setId);
  if (!bundle || !setItem) {
    return { title: "ชุดแบบฝึกหัด | SciTutor" };
  }
  return {
    title: `${bundle.title} — ${setItem.label} | SciTutor`,
  };
}

function chunkIntoPairs(items: ExtractedProblem[]): ExtractedProblem[][] {
  const pairs: ExtractedProblem[][] = [];
  for (let i = 0; i < items.length; i += 2) {
    pairs.push(items.slice(i, i + 2));
  }
  return pairs;
}

export default async function PrintExerciseSetPage({
  params,
}: PrintExerciseSetPageProps) {
  const { subject, track, lesson, setId } = await params;

  if (subject !== "physics" && subject !== "chemistry") {
    notFound();
  }

  const subjectId: SubjectId = subject;
  const bundle = await getExtractedLesson(subjectId, track, lesson);
  const problemSet = bundle?.problemSets.find((s) => s.id === setId);

  if (!bundle || !problemSet) {
    notFound();
  }

  const subjectInfo = SUBJECTS[subjectId];
  const allProblems = problemSet.groups.flatMap((g) => g.problems);
  const answerKeyItems = allProblems.filter(
    (p) => Boolean(p.finalAnswer) || typeof p.expectedAnswer === "number"
  );

  // Physics worksheets: strictly 2 problems per A4 page with spacious blank workspace (no dashed lines)
  if (subjectId === "physics") {
    const pairs = chunkIntoPairs(allProblems);

    return (
      <div className="mx-auto max-w-4xl px-4 py-4 sm:px-6">
        {pairs.map((pair, pageIdx) => {
          const isFirstPage = pageIdx === 0;
          const isLastPage = pageIdx === pairs.length - 1;

          return (
            <div
              key={`phys-page-${pageIdx}`}
              className={`sci-phys-ex-page ${isLastPage ? "sci-phys-ex-page-last" : ""}`}
            >
              {isFirstPage && (
                <div className="shrink-0 rounded-xl border border-slate-200 bg-white px-4 py-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-semibold text-slate-600">
                    <span>
                      วิชา{subjectInfo.title} ({bundle.gradeLevel}) •{" "}
                      {bundle.chapterCode} {bundle.title}
                    </span>
                    <span>
                      {problemSet.label} • จำนวน {allProblems.length} ข้อ
                    </span>
                  </div>
                  <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-1.5 text-[11px] text-slate-600">
                    <span>
                      ชื่อ–นามสกุล: ____________________________________
                    </span>
                    <span>ชั้น / วันที่: _________________________</span>
                  </div>
                </div>
              )}

              {pair.map((problem) => (
                <article
                  key={problem.id}
                  className="sci-phys-problem-slot rounded-xl border border-slate-200 bg-white p-4"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex h-6 min-w-6 items-center justify-center rounded-md bg-slate-900 px-2 text-xs font-bold text-white">
                      ข้อ {problem.num}
                    </span>
                    {problem.badge && (
                      <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-700">
                        {problem.badge}
                      </span>
                    )}
                  </div>

                  <div
                    className="sci-notes-prose mt-2 text-slate-800"
                    dangerouslySetInnerHTML={{ __html: problem.promptHtml }}
                  />

                  {problem.extraSvg && (
                    <div
                      className="mt-2 overflow-visible"
                      dangerouslySetInnerHTML={{ __html: problem.extraSvg }}
                    />
                  )}

                  {/* Clean blank solution area (no lines) */}
                  <div className="sci-blank-workspace mt-2.5 rounded-lg border border-slate-200/80 bg-slate-50/30 px-3 py-2">
                    <span className="text-[10px] font-medium text-slate-400">
                      วิธีทำ
                    </span>
                  </div>
                </article>
              ))}
            </div>
          );
        })}

        {answerKeyItems.length > 0 && (
          <section className="sci-page-break rounded-2xl border border-slate-200 bg-white p-5">
            <h2 className="sci-group-heading border-b border-slate-200 pb-2 text-base font-bold text-slate-900">
              เฉลยคำตอบย่อท้ายชุด — {problemSet.label}
            </h2>
            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              {answerKeyItems.map((item) => (
                <div
                  key={`ans-${item.id}`}
                  className="sci-answer-key-item flex items-baseline justify-between gap-2 rounded-lg border border-slate-100 bg-slate-50 px-3 py-1.5 text-xs"
                >
                  <span className="font-semibold text-slate-700">
                    ข้อ {item.num}
                  </span>
                  <span className="font-medium text-emerald-800">
                    {item.finalAnswer ??
                      `${item.expectedAnswer} ${item.unit ?? ""}`}
                  </span>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    );
  }

  // Chemistry worksheets: compact no-split cards with clean blank workspace (no lines)
  return (
    <div className="mx-auto max-w-4xl space-y-4 px-4 py-4 sm:px-6">
      <div className="sci-lesson-header rounded-2xl border border-slate-200 bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-slate-600">
          <span>
            วิชา{subjectInfo.title} ({bundle.gradeLevel}) • {bundle.chapterCode}{" "}
            {bundle.title}
          </span>
          <span>จำนวน {allProblems.length} ข้อ</span>
        </div>

        <h1 className="mt-1.5 text-xl font-bold text-slate-900">
          แบบฝึกหัด: {bundle.title} — {problemSet.label}
        </h1>
        {problemSet.badge && (
          <p className="mt-0.5 text-xs text-slate-500">{problemSet.badge}</p>
        )}

        <div className="mt-3 grid gap-2 border-t border-slate-200 pt-2.5 text-xs text-slate-600 sm:grid-cols-2">
          <div>ชื่อ–นามสกุล: __________________________________________</div>
          <div>ชั้น / วันที่: ___________________________________________</div>
        </div>
      </div>

      {problemSet.groups.map((group, gIdx) => (
        <section key={group.sectionId ?? `g-${gIdx}`} className="space-y-2.5">
          {group.heading && (
            <h2 className="sci-group-heading rounded-xl bg-slate-100 px-4 py-1.5 text-sm font-bold text-slate-900">
              {group.heading}
            </h2>
          )}

          <div className="space-y-2.5">
            {group.problems.map((problem) => (
              <article
                key={problem.id}
                className="sci-problem-card rounded-xl border border-slate-200 bg-white p-4"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex h-6 min-w-6 items-center justify-center rounded-md bg-slate-900 px-2 text-xs font-bold text-white">
                    ข้อ {problem.num}
                  </span>
                  {problem.badge && (
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-700">
                      {problem.badge}
                    </span>
                  )}
                </div>

                <div
                  className="sci-notes-prose mt-2 text-slate-800"
                  dangerouslySetInnerHTML={{ __html: problem.promptHtml }}
                />

                {problem.extraSvg && (
                  <div
                    className="mt-2 overflow-visible"
                    dangerouslySetInnerHTML={{ __html: problem.extraSvg }}
                  />
                )}

                <div className="mt-2.5 min-h-[26mm] rounded-lg border border-slate-200/80 bg-slate-50/30 px-3 py-1.5">
                  <span className="text-[10px] font-medium text-slate-400">
                    วิธีทำ
                  </span>
                </div>
              </article>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
