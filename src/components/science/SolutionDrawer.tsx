import type { ExtractedProblem } from "@/types/lesson-content";

interface SolutionDrawerProps {
  problem: ExtractedProblem;
}

export function SolutionDrawer({ problem }: SolutionDrawerProps) {
  const hasChemistrySubSolutions = Boolean(
    problem.subQuestions?.some((s) => Boolean(s.solutionHtml))
  );
  const hasCompletedTable = Boolean(problem.tableData);

  return (
    <div className="mt-4 space-y-3 rounded-xl border border-emerald-200 bg-emerald-50/60 p-4 text-sm text-slate-800">
      {/* Chemistry completed table (highlights previously blank cells) */}
      {hasCompletedTable && problem.tableData && (
        <div className="space-y-1.5">
          <p className="text-xs font-bold text-emerald-950">
            ตารางเฉลยสมบูรณ์ (ช่องสีเขียวคือคำตอบที่ต้องเติม):
          </p>
          <div className="overflow-x-auto rounded-lg border border-emerald-200 bg-white">
            <table className="w-full border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="bg-emerald-100/70 text-emerald-950">
                  {problem.tableData.headersHtml.map((header, idx) => (
                    <th
                      key={idx}
                      className="border-b border-r border-emerald-200 px-3 py-2 text-left font-semibold last:border-r-0"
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
                        className={`border-b border-r border-emerald-100 px-3 py-2 last:border-r-0 ${
                          cell.given
                            ? "text-slate-700"
                            : "bg-emerald-50 font-semibold text-emerald-900"
                        }`}
                      >
                        <span
                          className="sci-notes-prose"
                          dangerouslySetInnerHTML={{ __html: cell.html }}
                        />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Chemistry line-by-line sub-question solutions */}
      {hasChemistrySubSolutions && problem.subQuestions && (
        <div className="space-y-2">
          <p className="text-xs font-bold text-emerald-950">
            เฉลยทีละข้อย่อย:
          </p>
          <div className="space-y-2">
            {problem.subQuestions.map((sub, idx) => (
              <div
                key={idx}
                className="rounded-lg border border-emerald-200/80 bg-white p-3"
              >
                <div
                  className="sci-notes-prose font-semibold text-slate-900"
                  dangerouslySetInnerHTML={{ __html: sub.labelHtml }}
                />
                {sub.solutionHtml && (
                  <div
                    className="sci-notes-prose mt-1.5 border-t border-emerald-100 pt-1.5 text-emerald-900"
                    dangerouslySetInnerHTML={{ __html: sub.solutionHtml }}
                  />
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Standard Chemistry single-problem solution */}
      {problem.solutionHtml && (
        <div
          className="sci-notes-prose"
          dangerouslySetInnerHTML={{ __html: problem.solutionHtml }}
        />
      )}

      {/* Structured Physics line-by-line LaTeX solution */}
      {!problem.solutionHtml &&
        !hasChemistrySubSolutions &&
        !hasCompletedTable && (
          <div className="space-y-3">
            {problem.givenHtml && (
              <div className="rounded-lg border border-emerald-200/80 bg-white px-3.5 py-2.5">
                <p className="text-xs font-bold text-slate-500">
                  สิ่งที่โจทย์กำหนด
                </p>
                <div
                  className="sci-notes-prose mt-1 text-slate-800"
                  dangerouslySetInnerHTML={{ __html: problem.givenHtml }}
                />
              </div>
            )}

            {problem.formulaHtml && (
              <div className="rounded-lg border border-indigo-200 bg-indigo-50/70 px-3.5 py-2.5">
                <p className="text-xs font-bold text-indigo-800">สูตรที่ใช้</p>
                <div
                  className="sci-notes-prose mt-1 text-indigo-950 [&_.katex-display]:my-1"
                  dangerouslySetInnerHTML={{ __html: problem.formulaHtml }}
                />
              </div>
            )}

            {problem.stepsHtml && problem.stepsHtml.length > 0 && (
              <div className="space-y-2">
                <p className="text-xs font-bold text-emerald-950">
                  วิธีทำทีละขั้นตอน:
                </p>
                <ol className="space-y-2">
                  {problem.stepsHtml.map((step, sIdx) => (
                    <li
                      key={sIdx}
                      className="flex items-start gap-2.5 rounded-lg border border-emerald-200/80 bg-white px-3.5 py-2.5"
                    >
                      <span className="mt-0.5 inline-flex h-5 shrink-0 items-center justify-center rounded-md bg-emerald-600 px-1.5 text-[11px] font-bold text-white">
                        ขั้นที่ {sIdx + 1}
                      </span>
                      <div
                        className="sci-notes-prose min-w-0 flex-1 text-slate-800"
                        dangerouslySetInnerHTML={{ __html: step }}
                      />
                    </li>
                  ))}
                </ol>
              </div>
            )}

            {problem.finalAnswer && (
              <div className="flex flex-wrap items-center gap-2 rounded-lg bg-emerald-600 px-3.5 py-2 text-sm font-bold text-white">
                <span>คำตอบ:</span>
                <span
                  className="[&_.katex]:text-white"
                  dangerouslySetInnerHTML={{ __html: problem.finalAnswer }}
                />
              </div>
            )}
          </div>
        )}
    </div>
  );
}
