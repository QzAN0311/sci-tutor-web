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
import { interleaveLessonContent } from "@/lib/interleave-lesson";

interface PrintCombinedPageProps {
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
}: PrintCombinedPageProps): Promise<Metadata> {
  const { subject, track, lesson, setId } = await params;
  if (subject !== "physics" && subject !== "chemistry") {
    return { title: "ชีทเรียนรวม | SciTutor" };
  }
  const bundle = await getExtractedLesson(subject, track, lesson);
  const setItem = bundle?.problemSets.find((s) => s.id === setId);
  if (!bundle || !setItem) {
    return { title: "ชีทเรียนรวม | SciTutor" };
  }
  return {
    title: `${bundle.title} (เนื้อหา + ${setItem.label}) | SciTutor`,
  };
}

export default async function PrintCombinedPage({
  params,
}: PrintCombinedPageProps) {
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
  const interleaved = interleaveLessonContent(bundle, setId);
  const allProblems = interleaved.flatMap((item) => item.problems);
  const answerKeyItems = allProblems.filter(
    (p) => Boolean(p.finalAnswer) || typeof p.expectedAnswer === "number"
  );

  return (
    <div className="mx-auto max-w-4xl space-y-4 px-4 py-4 sm:px-6">
      {/* Combined Sheet Header */}
      <PrintStudentHeader
        subjectTitle={subjectInfo.title}
        gradeLevel={bundle.gradeLevel}
        chapterCode={bundle.chapterCode}
        lessonTitle={bundle.title}
        rightMeta={`ชีทเรียนรวม (เนื้อหา + ${problemSet.label} • ${allProblems.length} ข้อ)`}
        heading={`${bundle.title} — เนื้อหาและแบบฝึกหัดแทรกตามหัวข้อ`}
        subtitle={bundle.subtitle}
      />

      {/* Interleaved Sections & Matching Problems */}
      {interleaved.map(({ section, problems }) => (
        <div key={section.id} className="space-y-3">
          <section className="sci-section-card rounded-2xl border border-slate-200 bg-white p-6">
            <div className="sci-section-header mb-3 border-b border-slate-100 pb-2">
              <span className="inline-block rounded-md bg-indigo-50 px-2 py-0.5 text-xs font-semibold text-indigo-700">
                หัวข้อ {section.code}
              </span>
              <h2 className="mt-1.5 text-lg font-bold text-slate-900">
                {section.title}
              </h2>
              {section.subtitle && (
                <p className="mt-0.5 text-xs text-slate-500">
                  {section.subtitle}
                </p>
              )}
            </div>

            <div
              className="sci-notes-prose"
              dangerouslySetInnerHTML={{ __html: section.notesHtml }}
            />
          </section>

          {problems.length > 0 && (
            <div className="space-y-2.5">
              <h3 className="sci-group-heading rounded-xl bg-slate-100 px-4 py-1.5 text-xs font-bold text-slate-800">
                แบบฝึกหัดประจำหัวข้อ {section.code} ({problems.length} ข้อ)
              </h3>

              {problems.map((problem) => (
                <article
                  key={problem.id}
                  className="sci-problem-card rounded-xl border border-slate-200 bg-white p-4"
                >
                  <PrintProblemBadge num={problem.num} badge={problem.badge} />

                  <div className="mt-2">
                    <ProblemBody problem={problem} />
                  </div>

                  <div
                    className={`mt-2.5 rounded-lg border border-slate-200/80 bg-slate-50/30 px-3 py-1.5 ${
                      subjectId === "physics" ? "min-h-[42mm]" : "min-h-[24mm]"
                    }`}
                  >
                    <span className="text-[10px] font-medium text-slate-400">
                      วิธีทำ
                    </span>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      ))}

      {/* Optional Compact Answer Key on New Page */}
      <PrintAnswerKey
        setLabel={problemSet.label}
        items={answerKeyItems}
        keyPrefix="comb-ans"
      />
    </div>
  );
}
