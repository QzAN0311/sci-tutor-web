"use client";

import { useState } from "react";
import { BookOpen } from "lucide-react";
import type { ExtractedSection } from "@/types/lesson-content";

interface StudyNotesViewerProps {
  sections: ExtractedSection[];
}

export function StudyNotesViewer({ sections }: StudyNotesViewerProps) {
  const [activeSectionId, setActiveSectionId] = useState<string>("all");

  if (sections.length === 0) {
    return null;
  }

  const visibleSections =
    activeSectionId === "all"
      ? sections
      : sections.filter((s) => s.id === activeSectionId);

  return (
    <div className="space-y-6">
      {/* Section Filter Pills */}
      <div className="no-print flex flex-wrap items-center gap-2 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500">
          <BookOpen className="h-4 w-4 text-indigo-600" />
          หัวข้อย่อย:
        </span>
        <button
          type="button"
          onClick={() => setActiveSectionId("all")}
          className={`rounded-full px-3 py-1 text-xs font-medium transition ${
            activeSectionId === "all"
              ? "bg-indigo-600 text-white"
              : "bg-slate-100 text-slate-700 hover:bg-slate-200"
          }`}
        >
          ทั้งหมด ({sections.length})
        </button>
        {sections.map((section) => (
          <button
            key={section.id}
            type="button"
            onClick={() => setActiveSectionId(section.id)}
            className={`rounded-full px-3 py-1 text-xs font-medium transition ${
              activeSectionId === section.id
                ? "bg-indigo-600 text-white"
                : "bg-slate-100 text-slate-700 hover:bg-slate-200"
            }`}
          >
            {section.shortTitle}
          </button>
        ))}
      </div>

      {/* Rendered Sections */}
      <div className="space-y-6">
        {visibleSections.map((section) => (
          <section
            key={section.id}
            id={`note-${section.id}`}
            className="sci-section-card rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8"
          >
            <div className="sci-section-header mb-4 border-b border-slate-100 pb-3">
              <span className="inline-block rounded-md bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-700">
                หัวข้อ {section.code}
              </span>
              <h2 className="mt-2 text-lg font-bold text-slate-900 sm:text-xl">
                {section.title}
              </h2>
              {section.subtitle && (
                <p className="mt-1 text-sm text-slate-500">
                  {section.subtitle}
                </p>
              )}
            </div>

            <div
              className="sci-notes-prose"
              dangerouslySetInnerHTML={{ __html: section.notesHtml }}
            />
          </section>
        ))}
      </div>
    </div>
  );
}
