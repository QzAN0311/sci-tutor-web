"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowRight,
  Atom,
  BookOpen,
  Clock,
  FlaskConical,
  Search,
  Sparkles,
} from "lucide-react";
import {
  FILTER_TAGS,
  isLessonReady,
  LESSONS,
  SUBJECTS,
  TRACKS,
  type GradeLevel,
  type SubjectId,
} from "@/data/curriculum";

const GRADES: Array<"all" | GradeLevel> = ["all", "ม.4", "ม.5", "ม.6"];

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
  }, [
    selectedSubject,
    selectedGrade,
    selectedTag,
    searchQuery,
    trackLookup,
  ]);

  const resetFilters = () => {
    setSelectedSubject("all");
    setSelectedGrade("all");
    setSelectedTag("all");
    setSearchQuery("");
  };

  return (
    <div className="space-y-6">
      {/* Filter Controls Card */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="grid gap-4 lg:grid-cols-[1fr_auto] lg:items-center">
          {/* Subject Tabs */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="mr-1 text-xs font-semibold uppercase tracking-wide text-slate-500">
              รายวิชา:
            </span>
            <button
              type="button"
              onClick={() => setSelectedSubject("all")}
              className={`rounded-lg px-3.5 py-2 text-sm font-medium transition ${
                selectedSubject === "all"
                  ? "bg-indigo-600 text-white shadow-xs"
                  : "bg-slate-100 text-slate-700 hover:bg-slate-200"
              }`}
            >
              ทั้งหมด
            </button>
            <button
              type="button"
              onClick={() => setSelectedSubject("physics")}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-sm font-medium transition ${
                selectedSubject === "physics"
                  ? "bg-sky-600 text-white shadow-xs"
                  : "bg-sky-50 text-sky-800 hover:bg-sky-100"
              }`}
            >
              <Atom className="h-4 w-4" />
              ฟิสิกส์
            </button>
            <button
              type="button"
              onClick={() => setSelectedSubject("chemistry")}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-sm font-medium transition ${
                selectedSubject === "chemistry"
                  ? "bg-emerald-600 text-white shadow-xs"
                  : "bg-emerald-50 text-emerald-800 hover:bg-emerald-100"
              }`}
            >
              <FlaskConical className="h-4 w-4" />
              เคมี
            </button>
          </div>

          {/* Search Input */}
          <div className="relative w-full lg:w-72">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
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
                onClick={() => setSelectedGrade(grade)}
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
              onClick={() => setSelectedTag("all")}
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
                onClick={() =>
                  setSelectedTag((prev) => (prev === tag ? "all" : tag))
                }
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
          {filteredLessons.map((lesson) => {
            const subject = SUBJECTS[lesson.subjectId];
            const track = trackLookup.get(
              `${lesson.subjectId}:${lesson.trackSlug}`
            );
            const isPhysics = lesson.subjectId === "physics";
            const ready = isLessonReady(lesson);

            return (
              <article
                key={`${lesson.subjectId}-${lesson.slug}`}
                className={`flex flex-col justify-between rounded-2xl border bg-white p-5 shadow-xs transition ${
                  ready
                    ? "border-indigo-200 ring-1 ring-indigo-100 hover:shadow-md"
                    : "border-slate-200 hover:border-slate-300"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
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
                      {subject.title} • {lesson.gradeLevel}
                    </span>

                    <div className="flex items-center gap-1.5">
                      {typeof lesson.problemCount === "number" && (
                        <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800">
                          {lesson.problemCount} โจทย์
                        </span>
                      )}
                      {ready ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-700">
                          <Sparkles className="h-3 w-3" />
                          พร้อมเรียน
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-500">
                          <Clock className="h-3 w-3" />
                          เฟสถัดไป
                        </span>
                      )}
                    </div>
                  </div>

                  <p className="mt-3 text-xs font-medium text-slate-500">
                    หมวด: {track?.title ?? lesson.trackSlug}
                  </p>
                  <h3 className="mt-1 text-lg font-bold text-slate-900">
                    {lesson.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    {lesson.summary}
                  </p>

                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {lesson.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-5 border-t border-slate-100 pt-4">
                  {ready ? (
                    <Link
                      href={`/courses/${lesson.subjectId}/${lesson.trackSlug}/${lesson.slug}`}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700"
                    >
                      <BookOpen className="h-4 w-4" />
                      เข้าสู่บทเรียน
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  ) : (
                    <span className="inline-flex w-full items-center justify-center rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs font-medium text-slate-500">
                      เตรียมเนื้อหาในเฟสถัดไป
                    </span>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
