"use client";

import { useState } from "react";
import { Download, ExternalLink, Eye, EyeOff, FileText } from "lucide-react";

interface PdfSheetViewerProps {
  lessonTitle: string;
  pdfUrl?: string | null;
}

export function PdfSheetViewer({ lessonTitle, pdfUrl }: PdfSheetViewerProps) {
  const [showPreview, setShowPreview] = useState(false);

  return (
    <div className="no-print space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
            <FileText className="h-5 w-5" />
          </span>
          <div>
            <h3 className="text-sm font-bold text-slate-900 sm:text-base">
              ชีทสรุปและเอกสารประกอบการเรียน (PDF สำเร็จรูป)
            </h3>
            <p className="mt-0.5 text-xs text-slate-500">
              {pdfUrl
                ? `ไฟล์ PDF บท "${lessonTitle}" จัดหน้าขนาด A4 พร้อมใช้งานแล้ว`
                : `กำลังเตรียมไฟล์ PDF สำหรับบท "${lessonTitle}"`}
            </p>
          </div>
        </div>

        {pdfUrl && (
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowPreview((prev) => !prev)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100"
            >
              {showPreview ? (
                <>
                  <EyeOff className="h-4 w-4" />
                  ซ่อนตัวอย่าง PDF
                </>
              ) : (
                <>
                  <Eye className="h-4 w-4" />
                  แสดงตัวอย่าง PDF ในหน้านี้
                </>
              )}
            </button>

            <a
              href={pdfUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2 text-xs font-semibold text-amber-900 transition hover:bg-amber-100"
            >
              <ExternalLink className="h-4 w-4" />
              เปิดอ่านชีท PDF
            </a>

            <a
              href={pdfUrl}
              download
              className="inline-flex items-center gap-1.5 rounded-xl bg-amber-600 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-amber-700"
            >
              <Download className="h-4 w-4" />
              ดาวน์โหลด PDF
            </a>
          </div>
        )}
      </div>

      {pdfUrl && showPreview && (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
          <iframe
            src={pdfUrl}
            title={`ชีทสรุป PDF: ${lessonTitle}`}
            className="h-[680px] w-full"
          />
        </div>
      )}
    </div>
  );
}
