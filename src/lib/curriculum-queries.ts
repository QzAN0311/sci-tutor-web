import type { LessonItem, SubjectId, Track } from "@/types/curriculum";

export function isLessonReady(lesson: LessonItem): boolean {
  return Boolean(lesson.hasMdxContent || lesson.hasExtractedContent);
}

export function findTrack(
  tracks: readonly Track[],
  subjectId: SubjectId,
  trackSlug: string
): Track | undefined {
  return tracks.find(
    (t) => t.subjectId === subjectId && t.slug === trackSlug
  );
}

export function findLesson(
  lessons: readonly LessonItem[],
  subjectId: SubjectId,
  trackSlug: string,
  lessonSlug: string
): LessonItem | undefined {
  return lessons.find(
    (l) =>
      l.subjectId === subjectId &&
      l.trackSlug === trackSlug &&
      l.slug === lessonSlug
  );
}
