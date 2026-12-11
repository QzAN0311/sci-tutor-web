import chemistryCh4 from "@/data/extracted/chemistry-ch4.json";
import chemistryCh5 from "@/data/extracted/chemistry-ch5.json";
import physicsCh4 from "@/data/extracted/physics-ch4.json";
import physicsCh5 from "@/data/extracted/physics-ch5.json";
import physicsCh6 from "@/data/extracted/physics-ch6.json";
import physicsCh7 from "@/data/extracted/physics-ch7.json";
import type { SubjectId } from "@/data/curriculum";
import type { ExtractedLessonBundle } from "@/types/lesson-content";

const EXTRACTED_BUNDLES: ExtractedLessonBundle[] = [
  physicsCh4 as ExtractedLessonBundle,
  physicsCh5 as ExtractedLessonBundle,
  physicsCh6 as ExtractedLessonBundle,
  physicsCh7 as ExtractedLessonBundle,
  chemistryCh4 as ExtractedLessonBundle,
  chemistryCh5 as ExtractedLessonBundle,
];

export function getExtractedLesson(
  subjectId: SubjectId,
  trackSlug: string,
  lessonSlug: string
): ExtractedLessonBundle | null {
  return (
    EXTRACTED_BUNDLES.find(
      (bundle) =>
        bundle.subjectId === subjectId &&
        bundle.trackSlug === trackSlug &&
        bundle.lessonSlug === lessonSlug
    ) ?? null
  );
}

export function getAllExtractedLessons(): ExtractedLessonBundle[] {
  return EXTRACTED_BUNDLES;
}
