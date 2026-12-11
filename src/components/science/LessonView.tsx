"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Atom,
  BookOpen,
  ChevronRight,
  Clock,
  FlaskConical,
  HelpCircle,
  Sliders,
} from "lucide-react";
import type { LessonItem, SubjectInfo, Track } from "@/data/curriculum";
import type { ExtractedLessonBundle } from "@/types/lesson-content";
import { SimulationRegistry } from "@/components/simulations/SimulationRegistry";
import { PdfSheetViewer } from "./PdfSheetViewer";
import { PracticeWorkspace } from "./PracticeWorkspace";
import { StudyNotesViewer } from "./StudyNotesViewer";

interface LessonViewProps {
  subjectInfo: SubjectInfo;
  trackInfo: Track;
  lessonMeta: LessonItem;
  mdxContent?: ReactNode;
  mdxDuration?: string;
  extractedBundle?: ExtractedLessonBundle | null;
  pdfUrl?: string | null;
  backHref: string;
  backLabel: string;
  rootCrumbHref: string;
  rootCrumbLabel: string;
  topBanner?: ReactNode;
}

type LessonTab = "notes" | "practice" | "lab";

export function LessonView({
  subjectInfo,
  trackInfo,
  lessonMeta,
  mdxContent,
  mdxDuration,
  extractedBundle,
  pdfUrl,
  backHref,
  backLabel,
  rootCrumbHref,
  rootCrumbLabel,
  topBanner,
}: LessonViewProps) {
  const hasNotes = Boolean(
    mdxContent || (extractedBundle && extractedBundle.sections.length > 0)
  );
  const hasPractice = Boolean(
    extractedBundle && extractedBundle.problemSets.length > 0
  );
  const hasLab = Boolean(lessonMeta.simulationKey);

  const [activeTab, setActiveTab] = useState<LessonTab>(
    hasNotes ? "notes" : hasPractice ? "practice" : "lab"
  );

  const isPhysics = subjectInfo.id === "physics";
  const problemTotal = extractedBundle?.totalProblems ?? lessonMeta.problemCount ?? 0;

  return (
    <div className="space-y-6">
      {topBanner}

      {/* Breadcrumb */}
      <nav
        aria-label="Breadcrumb"
        className="no-print flex flex-wrap items-center gap-1.5 text-xs font-medium text-slate-500 sm:text-sm"
      >
        <Link href={rootCrumbHref} className="hover:text-indigo-600">
          {rootCrumbLabel}
        </Link>
        <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
        <Link
          href={`/courses?subject=${subjectInfo.id}`}
          className="hover:text-indigo-600"
        >
          {subjectInfo.title}
        </Link>
        <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
        <span className="text-slate-700">{trackInfo.title}</span>
      </nav>

      {/* Lesson Header */}
      <header className="sci-lesson-header rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
              isPhysics
                ? "bg-sky-50 text-sky-700"
                : "bg-emerald-50 text-emerald-700"
            }`}
          >
            {isPhysics ? (
              <Atom className="h-3.5 w-3.5" />
            ) : (
              <FlaskConical className="h-3.5 w-3.5" />
            )}
            {subjectInfo.title} • {trackInfo.title}
          </span>

          <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
            {lessonMeta.gradeLevel}
          </span>

          {problemTotal > 0 && (
            <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-800">
              คลังโจทย์ {problemTotal} ข้อ
            </span>
          )}

          {mdxDuration && (
            <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-700">
              <Clock className="h-3.5 w-3.5" />
              เวลาเรียนประมาณ {mdxDuration}
            </span>
          )}
        </div>

        <h1 className="mt-4 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          {lessonMeta.title}
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-600 sm:text-base">
          {lessonMeta.summary}
        </p>

        <div className="mt-4 flex flex-wrap gap-1.5">
          {lessonMeta.tags.map((tag) => (
            <span
              key={tag}
              className="rounded-md bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600"
            >
              {tag}
            </span>
          ))}
        </div>
      </header>

      {/* Workspace Tabs */}
      <div className="no-print flex flex-wrap items-center gap-2 rounded-2xl border border-slate-200 bg-white p-2 shadow-xs">
        {hasNotes && (
          <button
            type="button"
            onClick={() => setActiveTab("notes")}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
              activeTab === "notes"
                ? "bg-indigo-600 text-white shadow-xs"
                : "text-slate-700 hover:bg-slate-100"
            }`}
          >
            <BookOpen className="h-4 w-4" />
            สรุปเนื้อหาและสูตรสำคัญ
          </button>
        )}

        {hasPractice && (
          <button
            type="button"
            onClick={() => setActiveTab("practice")}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
              activeTab === "practice"
                ? "bg-indigo-600 text-white shadow-xs"
                : "text-slate-700 hover:bg-slate-100"
            }`}
          >
            <HelpCircle className="h-4 w-4" />
            แบบฝึกหัดและโจทย์ ({problemTotal} ข้อ)
          </button>
        )}

        {hasLab && (
          <button
            type="button"
            onClick={() => setActiveTab("lab")}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
              activeTab === "lab"
                ? "bg-indigo-600 text-white shadow-xs"
                : "text-slate-700 hover:bg-slate-100"
            }`}
          >
            <Sliders className="h-4 w-4" />
            ห้องทดลองเสมือน (Interactive Lab)
          </button>
        )}
      </div>

      {/* Tab Content */}
      {activeTab === "notes" && (
        <div className="space-y-6">
          {extractedBundle && extractedBundle.sections.length > 0 && (
            <StudyNotesViewer sections={extractedBundle.sections} />
          )}

          {mdxContent && (
            <article className="sci-mdx-block rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
              {mdxContent}
            </article>
          )}
        </div>
      )}

      {activeTab === "practice" && extractedBundle && (
        <PracticeWorkspace
          subjectId={subjectInfo.id}
          trackSlug={trackInfo.slug}
          lessonSlug={lessonMeta.slug}
          problemSets={extractedBundle.problemSets}
        />
      )}

      {activeTab === "lab" && hasLab && (
        <SimulationRegistry simulationKey={lessonMeta.simulationKey} />
      )}

      {/* Pre-prepared PDF Sheet Bar */}
      <PdfSheetViewer
        lessonTitle={lessonMeta.title}
        pdfUrl={
          pdfUrl ??
          (lessonMeta.sheetPdfPath ? `/sheets/${lessonMeta.sheetPdfPath}` : null)
        }
        exerciseSetPdfs={(extractedBundle?.problemSets ?? []).map((setItem) => ({
          id: setItem.id,
          label: setItem.label,
          pdfUrl: `/sheets/${subjectInfo.id}/${lessonMeta.slug}-${setItem.id}.pdf`,
        }))}
      />

      {/* Back Link */}
      <div className="no-print">
        <Link
          href={backHref}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 shadow-xs transition hover:bg-slate-50"
        >
          <ArrowLeft className="h-4 w-4" />
          {backLabel}
        </Link>
      </div>
    </div>
  );
}
