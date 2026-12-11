import type { ExtractedProblem } from "@/types/lesson-content";

interface SolutionDrawerProps {
  problem: ExtractedProblem;
}

export function SolutionDrawer({ problem }: SolutionDrawerProps) {
  return (
    <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50/60 p-4 text-sm text-slate-800">
      {problem.solutionHtml ? (
        <div
          className="sci-notes-prose"
          dangerouslySetInnerHTML={{ __html: problem.solutionHtml }}
        />
      ) : (
        <div className="space-y-2">
          {problem.givenHtml && (
            <p>
              <strong className="text-emerald-950">กำหนดให้: </strong>
              <span dangerouslySetInnerHTML={{ __html: problem.givenHtml }} />
            </p>
          )}
          {problem.formulaHtml && (
            <p>
              <strong className="text-emerald-950">สูตรที่ใช้: </strong>
              <span
                dangerouslySetInnerHTML={{ __html: problem.formulaHtml }}
              />
            </p>
          )}
          {problem.stepsHtml && problem.stepsHtml.length > 0 && (
            <div>
              <strong className="text-emerald-950">วิธีทำทีละขั้นตอน:</strong>
              <ol className="mt-1 list-decimal space-y-1 pl-5">
                {problem.stepsHtml.map((step, sIdx) => (
                  <li
                    key={sIdx}
                    dangerouslySetInnerHTML={{ __html: step }}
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
  );
}
