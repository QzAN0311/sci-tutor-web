import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PrintAnswerKey } from "@/components/print/PrintAnswerKey";
import { PrintProblemBadge } from "@/components/print/PrintProblemBadge";
import { PrintStudentHeader } from "@/components/print/PrintStudentHeader";
import { ProblemBody } from "@/components/science/ProblemBody";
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
                <PrintStudentHeader
                  compact
                  subjectTitle={subjectInfo.title}
                  gradeLevel={bundle.gradeLevel}
                  chapterCode={bundle.chapterCode}
                  lessonTitle={bundle.title}
                  rightMeta={`${problemSet.label} • จำนวน ${allProblems.length} ข้อ`}
                />
              )}

              {pair.map((problem) => (
                <article
                  key={problem.id}
                  className="sci-phys-problem-slot rounded-xl border border-slate-200 bg-white p-4"
                >
                  <PrintProblemBadge num={problem.num} badge={problem.badge} />

                  <div className="mt-2">
                    <ProblemBody problem={problem} />
                  </div>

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

        <PrintAnswerKey setLabel={problemSet.label} items={answerKeyItems} />
      </div>
    );
  }

  // Chemistry worksheets: compact no-split cards with clean blank workspace (no lines)
  return (
    <div className="mx-auto max-w-4xl space-y-4 px-4 py-4 sm:px-6">
      <PrintStudentHeader
        subjectTitle={subjectInfo.title}
        gradeLevel={bundle.gradeLevel}
        chapterCode={bundle.chapterCode}
        lessonTitle={bundle.title}
        rightMeta={`จำนวน ${allProblems.length} ข้อ`}
        heading={`แบบฝึกหัด: ${bundle.title} — ${problemSet.label}`}
        subtitle={problemSet.badge}
      />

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
                <PrintProblemBadge num={problem.num} badge={problem.badge} />

                <div className="mt-2">
                  <ProblemBody problem={problem} />
                </div>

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
