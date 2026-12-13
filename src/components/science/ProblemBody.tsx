import type { ExtractedProblem } from "@/types/lesson-content";

interface ProblemBodyProps {
  problem: ExtractedProblem;
}

export function ProblemBody({ problem }: ProblemBodyProps) {
  const isInlineList = problem.problemType === "inline-list";

  return (
    <div className="space-y-3">
      {/* Main Instruction / Scenario */}
      <div
        className="sci-notes-prose text-slate-800"
        dangerouslySetInnerHTML={{ __html: problem.promptHtml }}
      />

      {/* Data Table (for fill-table and exp-table-calc) */}
      {problem.tableData && (
        <div className="table-wrap overflow-x-auto rounded-xl border border-slate-200">
          <table className="w-full border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="bg-slate-100 text-slate-800">
                {problem.tableData.headersHtml.map((header, idx) => (
                  <th
                    key={idx}
                    className="border-b border-r border-slate-200 px-3 py-2 text-left font-semibold last:border-r-0"
                    dangerouslySetInnerHTML={{ __html: header }}
                  />
                ))}
              </tr>
            </thead>
            <tbody>
              {problem.tableData.rows.map((row, rIdx) => (
                <tr key={rIdx} className="even:bg-slate-50/50">
                  {row.map((cell, cIdx) => (
                    <td
                      key={cIdx}
                      className="border-b border-r border-slate-200 px-3 py-2 last:border-r-0"
                    >
                      {cell.given ? (
                        <span
                          className="sci-notes-prose"
                          dangerouslySetInnerHTML={{ __html: cell.html }}
                        />
                      ) : (
                        <span className="inline-block min-w-[4.5rem] border-b border-dashed border-slate-400 text-center text-[11px] text-slate-400">
                          &nbsp;
                        </span>
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Multiple Choice Options */}
      {problem.choicesHtml && problem.choicesHtml.length > 0 && (
        <ul className="grid gap-1.5 rounded-xl border border-slate-100 bg-slate-50/70 p-3 text-sm text-slate-800 sm:grid-cols-2">
          {problem.choicesHtml.map((choice, idx) => (
            <li
              key={idx}
              className="sci-notes-prose rounded-lg bg-white px-3 py-1.5 shadow-2xs"
              dangerouslySetInnerHTML={{ __html: choice }}
            />
          ))}
        </ul>
      )}

      {/* Grouped Sub-Questions underneath Main Prompt */}
      {problem.subQuestions && problem.subQuestions.length > 0 && (
        <div
          className={`rounded-xl border border-slate-200/80 bg-slate-50/60 p-3 ${
            isInlineList
              ? "grid gap-2 sm:grid-cols-2"
              : "flex flex-col gap-2"
          }`}
        >
          {problem.subQuestions.map((sub, idx) => (
            <div
              key={idx}
              className="sci-answer-key-item sci-notes-prose rounded-lg border border-slate-200/70 bg-white px-3 py-2 text-sm text-slate-800"
              dangerouslySetInnerHTML={{ __html: sub.labelHtml }}
            />
          ))}
        </div>
      )}

      {/* Diagram SVG */}
      {problem.extraSvg && (
        <div
          className="sci-problem-diagram-host my-2.5 w-full max-w-[460px] overflow-x-auto print:max-w-[330px]"
          dangerouslySetInnerHTML={{ __html: problem.extraSvg }}
        />
      )}
    </div>
  );
}
