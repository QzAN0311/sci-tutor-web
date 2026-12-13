import type { ExtractedProblem } from "@/types/lesson-content";

interface PrintAnswerKeyProps {
  setLabel: string;
  items: ExtractedProblem[];
  keyPrefix?: string;
}

export function PrintAnswerKey({
  setLabel,
  items,
  keyPrefix = "ans",
}: PrintAnswerKeyProps) {
  if (items.length === 0) {
    return null;
  }

  return (
    <section className="sci-page-break rounded-2xl border border-slate-200 bg-white p-5">
      <h2 className="sci-group-heading border-b border-slate-200 pb-2 text-base font-bold text-slate-900">
        เฉลยคำตอบย่อท้ายชุด — {setLabel}
      </h2>
      <div className="mt-3 grid gap-2 sm:grid-cols-2">
        {items.map((item) => (
          <div
            key={`${keyPrefix}-${item.id}`}
            className="sci-answer-key-item flex items-baseline justify-between gap-2 rounded-lg border border-slate-100 bg-slate-50 px-3 py-1.5 text-xs"
          >
            <span className="font-semibold text-slate-700">ข้อ {item.num}</span>
            <span
              className="font-medium text-emerald-800"
              dangerouslySetInnerHTML={{
                __html:
                  item.finalAnswer ?? `${item.expectedAnswer} ${item.unit ?? ""}`,
              }}
            />
          </div>
        ))}
      </div>
    </section>
  );
}
