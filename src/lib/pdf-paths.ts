import type { SubjectId } from "@/data/curriculum";

export function getLessonSummaryPdfUrl(
  sheetPdfPath?: string | null
): string | null {
  if (!sheetPdfPath) return null;
  const trimmed = sheetPdfPath.replace(/^\/+/, "");
  return `/sheets/${trimmed}`;
}

export function getExerciseSetPdfUrl(
  subjectId: SubjectId,
  lessonSlug: string,
  setId: string
): string {
  return `/sheets/${subjectId}/${lessonSlug}-${setId}.pdf`;
}

export function getCombinedLessonPdfUrl(
  subjectId: SubjectId,
  lessonSlug: string,
  setId: string
): string {
  return `/sheets/${subjectId}/${lessonSlug}-combined-${setId}.pdf`;
}
