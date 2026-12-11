"use client";

import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  LESSONS,
  TRACKS,
  type GradeLevel,
  type SubjectId,
} from "@/data/curriculum";
import { CatalogFilters } from "./catalog/CatalogFilters";
import { LessonCard } from "./catalog/LessonCard";

function parseSubjectParam(value: string | null): "all" | SubjectId {
  return value === "physics" || value === "chemistry" ? value : "all";
}

function parseGradeParam(value: string | null): "all" | GradeLevel {
  return value === "ม.4" || value === "ม.5" || value === "ม.6" ? value : "all";
}

export function CourseCatalog() {
  const searchParams = useSearchParams();
  const subjectParam = searchParams.get("subject");
  const gradeParam = searchParams.get("grade");

  return (
    <CourseCatalogInner
      key={`${subjectParam ?? ""}:${gradeParam ?? ""}`}
      initialSubject={parseSubjectParam(subjectParam)}
      initialGrade={parseGradeParam(gradeParam)}
    />
  );
}

function CourseCatalogInner({
  initialSubject,
  initialGrade,
}: {
  initialSubject: "all" | SubjectId;
  initialGrade: "all" | GradeLevel;
}) {
  const [selectedSubject, setSelectedSubject] = useState<"all" | SubjectId>(
    initialSubject
  );
  const [selectedGrade, setSelectedGrade] = useState<"all" | GradeLevel>(
    initialGrade
  );
  const [selectedTag, setSelectedTag] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");

  const trackLookup = useMemo(() => {
    const map = new Map<string, (typeof TRACKS)[number]>();
    for (const track of TRACKS) {
      map.set(`${track.subjectId}:${track.slug}`, track);
    }
    return map;
  }, []);

  const filteredLessons = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return LESSONS.filter((lesson) => {
      if (selectedSubject !== "all" && lesson.subjectId !== selectedSubject) {
        return false;
      }
      if (selectedGrade !== "all" && lesson.gradeLevel !== selectedGrade) {
        return false;
      }
      if (selectedTag !== "all" && !lesson.tags.includes(selectedTag)) {
        return false;
      }
      if (query) {
        const track = trackLookup.get(`${lesson.subjectId}:${lesson.trackSlug}`);
        const haystack =
          `${lesson.title} ${lesson.summary} ${track?.title ?? ""} ${lesson.tags.join(" ")}`.toLowerCase();
        if (!haystack.includes(query)) {
          return false;
        }
      }
      return true;
    });
  }, [selectedSubject, selectedGrade, selectedTag, searchQuery, trackLookup]);

  const resetFilters = () => {
    setSelectedSubject("all");
    setSelectedGrade("all");
    setSelectedTag("all");
    setSearchQuery("");
  };

  return (
    <div className="space-y-6">
      <CatalogFilters
        selectedSubject={selectedSubject}
        selectedGrade={selectedGrade}
        selectedTag={selectedTag}
        searchQuery={searchQuery}
        onSubjectChange={setSelectedSubject}
        onGradeChange={setSelectedGrade}
        onTagChange={setSelectedTag}
        onSearchChange={setSearchQuery}
      />

      {/* Results Header */}
      <div className="flex items-center justify-between text-sm text-slate-600">
        <span>
          พบ <strong className="text-slate-900">{filteredLessons.length}</strong>{" "}
          บทเรียน
        </span>
        {(selectedSubject !== "all" ||
          selectedGrade !== "all" ||
          selectedTag !== "all" ||
          searchQuery) && (
          <button
            type="button"
            onClick={resetFilters}
            className="font-medium text-indigo-600 hover:text-indigo-700"
          >
            ล้างตัวกรองทั้งหมด
          </button>
        )}
      </div>

      {/* Lesson Grid */}
      {filteredLessons.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <p className="text-base font-medium text-slate-700">
            ไม่พบบทเรียนที่ตรงกับเงื่อนไขที่เลือก
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-3 rounded-lg bg-indigo-50 px-4 py-2 text-sm font-semibold text-indigo-700 hover:bg-indigo-100"
          >
            แสดงบทเรียนทั้งหมด
          </button>
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {filteredLessons.map((lesson) => (
            <LessonCard
              key={`${lesson.subjectId}-${lesson.slug}`}
              lesson={lesson}
              track={trackLookup.get(`${lesson.subjectId}:${lesson.trackSlug}`)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
