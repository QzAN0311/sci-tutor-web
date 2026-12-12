"use client";

import { useState } from "react";
import { Download, ExternalLink, Eye, EyeOff, FileText } from "lucide-react";

export interface ExerciseSetPdfLink {
  id: string;
  label: string;
  pdfUrl: string;
}

interface PdfSheetViewerProps {
  lessonTitle: string;
  pdfUrl?: string | null;
  exerciseSetPdfs?: ExerciseSetPdfLink[];
  combinedSetPdfs?: ExerciseSetPdfLink[];
}

export function PdfSheetViewer({
  lessonTitle,
  pdfUrl,
  exerciseSetPdfs = [],
  combinedSetPdfs = [],
}: PdfSheetViewerProps) {
  const [previewTarget, setPreviewTarget] = useState<{
    title: string;
    url: string;
  } | null>(null);

  const togglePreview = (title: string, url: string) => {
    setPreviewTarget((prev) => (prev?.url === url ? null : { title, url }));
  };

  return (
    <div className="no-print space-y-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
      {/* Main Lesson Summary PDF */}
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
                ? `ไฟล์ PDF บท "${lessonTitle}" จัดหน้าขนาด A4 แบบไม่ตัดครึ่งหัวข้อ`
                : `กำลังเตรียมไฟล์ PDF สำหรับบท "${lessonTitle}"`}
            </p>
          </div>
        </div>

        {pdfUrl && (
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() =>
                togglePreview(`ชีทสรุป PDF: ${lessonTitle}`, pdfUrl)
              }
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100"
            >
              {previewTarget?.url === pdfUrl ? (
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

      {/* Exercise Set PDFs Grid */}
      {exerciseSetPdfs.length > 0 && (
        <div className="border-t border-slate-100 pt-4">
          <h4 className="text-xs font-bold uppercase tracking-wide text-slate-500">
            ชีทเฉพาะแบบฝึกหัดแยกตามชุด (PDF สำเร็จรูป)
          </h4>
          <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {exerciseSetPdfs.map((setPdf) => {
              const isPreviewing = previewTarget?.url === setPdf.pdfUrl;
              return (
                <div
                  key={setPdf.id}
                  className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5"
                >
                  <p className="text-xs font-bold text-slate-800">
                    {setPdf.label}
                  </p>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() =>
                        togglePreview(
                          `แบบฝึกหัด ${lessonTitle} — ${setPdf.label}`,
                          setPdf.pdfUrl
                        )
                      }
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 transition hover:bg-slate-100"
                    >
                      {isPreviewing ? (
                        <>
                          <EyeOff className="h-3.5 w-3.5" />
                          ซ่อน
                        </>
                      ) : (
                        <>
                          <Eye className="h-3.5 w-3.5" />
                          ดูตัวอย่าง
                        </>
                      )}
                    </button>
                    <a
                      href={setPdf.pdfUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1.5 text-[11px] font-semibold text-amber-900 transition hover:bg-amber-100"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                      เปิดอ่าน
                    </a>
                    <a
                      href={setPdf.pdfUrl}
                      download
                      className="inline-flex items-center gap-1 rounded-lg bg-amber-600 px-2.5 py-1.5 text-[11px] font-semibold text-white transition hover:bg-amber-700"
                    >
                      <Download className="h-3.5 w-3.5" />
                      ดาวน์โหลด
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Combined Notes + Interleaved Exercises PDFs Grid */}
      {combinedSetPdfs.length > 0 && (
        <div className="border-t border-slate-100 pt-4">
          <h4 className="text-xs font-bold uppercase tracking-wide text-indigo-700">
            ชีทแบบรวม: เนื้อหา + แบบฝึกหัดแทรกตามหัวข้อ (ไฟล์เดียวครบทั้งบท)
          </h4>
          <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {combinedSetPdfs.map((setPdf) => {
              const isPreviewing = previewTarget?.url === setPdf.pdfUrl;
              return (
                <div
                  key={`comb-${setPdf.id}`}
                  className="flex flex-col justify-between gap-3 rounded-xl border border-indigo-200 bg-indigo-50/50 p-3.5"
                >
                  <p className="text-xs font-bold text-indigo-950">
                    เนื้อหา + {setPdf.label}
                  </p>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() =>
                        togglePreview(
                          `ชีทรวม ${lessonTitle} — ${setPdf.label}`,
                          setPdf.pdfUrl
                        )
                      }
                      className="inline-flex items-center gap-1 rounded-lg border border-indigo-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-indigo-900 transition hover:bg-indigo-50"
                    >
                      {isPreviewing ? (
                        <>
                          <EyeOff className="h-3.5 w-3.5" />
                          ซ่อน
                        </>
                      ) : (
                        <>
                          <Eye className="h-3.5 w-3.5" />
                          ดูตัวอย่าง
                        </>
                      )}
                    </button>
                    <a
                      href={setPdf.pdfUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded-lg border border-indigo-200 bg-indigo-100 px-2.5 py-1.5 text-[11px] font-semibold text-indigo-900 transition hover:bg-indigo-200"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                      เปิดอ่าน
                    </a>
                    <a
                      href={setPdf.pdfUrl}
                      download
                      className="inline-flex items-center gap-1 rounded-lg bg-indigo-600 px-2.5 py-1.5 text-[11px] font-semibold text-white transition hover:bg-indigo-700"
                    >
                      <Download className="h-3.5 w-3.5" />
                      ดาวน์โหลด
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Inline PDF Preview Iframe */}
      {previewTarget && (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
          <div className="flex items-center justify-between border-b border-slate-200 bg-slate-100 px-4 py-2 text-xs font-semibold text-slate-700">
            <span>{previewTarget.title}</span>
            <button
              type="button"
              onClick={() => setPreviewTarget(null)}
              className="text-slate-500 hover:text-slate-900"
            >
              ปิดตัวอย่าง
            </button>
          </div>
          <iframe
            src={previewTarget.url}
            title={previewTarget.title}
            className="h-[680px] w-full"
          />
        </div>
      )}
    </div>
  );
}
