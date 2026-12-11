"use client";

import { Atom, FlaskConical, Search } from "lucide-react";
import {
  FILTER_TAGS,
  type GradeLevel,
  type SubjectId,
} from "@/data/curriculum";
import { SUBJECT_THEME } from "@/lib/subject-theme";

const GRADES: Array<"all" | GradeLevel> = ["all", "ม.4", "ม.5", "ม.6"];

interface CatalogFiltersProps {
  selectedSubject: "all" | SubjectId;
  selectedGrade: "all" | GradeLevel;
  selectedTag: string;
  searchQuery: string;
  onSubjectChange: (subject: "all" | SubjectId) => void;
  onGradeChange: (grade: "all" | GradeLevel) => void;
  onTagChange: (tag: string) => void;
  onSearchChange: (query: string) => void;
}

export function CatalogFilters({
  selectedSubject,
  selectedGrade,
  selectedTag,
  searchQuery,
  onSubjectChange,
  onGradeChange,
  onTagChange,
  onSearchChange,
}: CatalogFiltersProps) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
      <div className="grid gap-4 lg:grid-cols-[1fr_auto] lg:items-center">
        {/* Subject Tabs */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="mr-1 text-xs font-semibold uppercase tracking-wide text-slate-500">
            รายวิชา:
          </span>
          <button
            type="button"
            onClick={() => onSubjectChange("all")}
            className={`rounded-lg px-3.5 py-2 text-sm font-medium transition ${
              selectedSubject === "all"
                ? "bg-indigo-600 text-white shadow-xs"
                : "bg-slate-100 text-slate-700 hover:bg-slate-200"
            }`}
          >
            ทั้งหมด
          </button>
          {(["physics", "chemistry"] as const).map((subjectId) => {
            const theme = SUBJECT_THEME[subjectId];
            const Icon = subjectId === "physics" ? Atom : FlaskConical;
            const active = selectedSubject === subjectId;
            return (
              <button
                key={subjectId}
                type="button"
                onClick={() => onSubjectChange(subjectId)}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-sm font-medium transition ${
                  active ? theme.activeTabClass : theme.inactiveTabClass
                }`}
              >
                <Icon className="h-4 w-4" />
                {subjectId === "physics" ? "ฟิสิกส์" : "เคมี"}
              </button>
            );
          })}
        </div>

        {/* Search Input */}
        <div className="relative w-full lg:w-72">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="ค้นหาชื่อบทเรียน หรือคำสำคัญ..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pr-3 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none"
          />
        </div>
      </div>

      {/* Grade & Tag Filters */}
      <div className="mt-4 flex flex-col gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="mr-1 text-xs font-semibold text-slate-500">
            ระดับชั้น:
          </span>
          {GRADES.map((grade) => (
            <button
              key={grade}
              type="button"
              onClick={() => onGradeChange(grade)}
              className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                selectedGrade === grade
                  ? "bg-slate-900 text-white"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              {grade === "all" ? "ทุกระดับชั้น" : grade}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <span className="mr-1 text-xs font-semibold text-slate-500">
            แท็ก:
          </span>
          <button
            type="button"
            onClick={() => onTagChange("all")}
            className={`rounded-full px-3 py-1 text-xs font-medium transition ${
              selectedTag === "all"
                ? "bg-indigo-100 text-indigo-800 ring-1 ring-indigo-300"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            }`}
          >
            ทั้งหมด
          </button>
          {FILTER_TAGS.map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={() => onTagChange(selectedTag === tag ? "all" : tag)}
              className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                selectedTag === tag
                  ? "bg-indigo-100 text-indigo-800 ring-1 ring-indigo-300"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              {tag}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
