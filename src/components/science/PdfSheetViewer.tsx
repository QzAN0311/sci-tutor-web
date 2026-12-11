"use client";

import { Download, FileText, Printer } from "lucide-react";

interface PdfSheetViewerProps {
  lessonTitle: string;
  signedPdfUrl?: string | null;
}

export function PdfSheetViewer({
  lessonTitle,
  signedPdfUrl,
}: PdfSheetViewerProps) {
  return (
    <div className="no-print flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:flex-row sm:items-center">
      <div className="flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
          <FileText className="h-5 w-5" />
        </span>
        <div>
          <h3 className="text-sm font-bold text-slate-900 sm:text-base">
            ชีทสรุปและเอกสารประกอบการเรียน
          </h3>
          <p className="mt-0.5 text-xs text-slate-500">
            {signedPdfUrl
              ? `ดาวน์โหลดไฟล์ PDF ของบท "${lessonTitle}" (ลิงก์ปลอดภัยชั่วคราว 1 ชม.)`
              : `สามารถสั่งพิมพ์หรือบันทึกหน้าสรุปบท "${lessonTitle}" เป็น PDF สำหรับอ่านบน iPad ได้ทันที`}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100"
        >
          <Printer className="h-4 w-4" />
          พิมพ์ / บันทึกเป็น PDF
        </button>

        {signedPdfUrl && (
          <a
            href={signedPdfUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-xl bg-amber-600 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-amber-700"
          >
            <Download className="h-4 w-4" />
            ดาวน์โหลดชีท PDF
          </a>
        )}
      </div>
    </div>
  );
}
