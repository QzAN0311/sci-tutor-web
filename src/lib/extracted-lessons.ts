import type { SubjectId } from "@/data/curriculum";
import type { ExtractedLessonBundle } from "@/types/lesson-content";

type LessonLoader = () => Promise<{ default: unknown }>;

const LESSON_LOADERS: Record<string, LessonLoader> = {
  "physics/mechanics/mechanical-equilibrium": () =>
    import("@/data/extracted/physics-ch4.json"),
  "physics/mechanics/work-and-energy": () =>
    import("@/data/extracted/physics-ch5.json"),
  "physics/mechanics/momentum-and-collisions": () =>
    import("@/data/extracted/physics-ch6.json"),
  "physics/mechanics/projectile-motion": () =>
    import("@/data/extracted/physics-ch7.json"),
  "chemistry/stoichiometry-gases/mole-and-chemical-formulas": () =>
    import("@/data/extracted/chemistry-ch4.json"),
  "chemistry/stoichiometry-gases/solutions": () =>
    import("@/data/extracted/chemistry-ch5.json"),
};

export async function getExtractedLesson(
  subjectId: SubjectId,
  trackSlug: string,
  lessonSlug: string
): Promise<ExtractedLessonBundle | null> {
  const loader = LESSON_LOADERS[`${subjectId}/${trackSlug}/${lessonSlug}`];
  if (!loader) {
    return null;
  }

  const mod = await loader();
  return mod.default as ExtractedLessonBundle;
}

export async function getAllExtractedLessons(): Promise<
  ExtractedLessonBundle[]
> {
  const modules = await Promise.all(
    Object.values(LESSON_LOADERS).map((loader) => loader())
  );
  return modules.map((mod) => mod.default as ExtractedLessonBundle);
}
