export type SubjectId = "physics" | "chemistry";
export type GradeLevel = "ม.4" | "ม.5" | "ม.6";
export type SimulationKey =
  | "force-equilibrium-lab"
  | "torque-balance-lab"
  | "roller-coaster-energy-lab"
  | "collision-lab"
  | "projectile-lab"
  | "circular-motion-lab"
  | "mole-converter-lab"
  | "dilution-lab"
  | "colligative-lab";

export interface LessonItem {
  slug: string;
  trackSlug: string;
  subjectId: SubjectId;
  title: string;
  summary: string;
  gradeLevel: GradeLevel;
  tags: string[];
  hasMdxContent: boolean;
  hasExtractedContent?: boolean;
  isPlaceholder?: boolean;
  problemCount?: number;
  hasSimulation?: boolean;
  simulationKey?: SimulationKey;
  simulationKeys?: SimulationKey[];
  sheetPdfPath?: string;
}

export interface Track {
  slug: string;
  subjectId: SubjectId;
  title: string;
  englishTitle: string;
  gradeRange: string;
  description: string;
  order: number;
}

export interface SubjectInfo {
  id: SubjectId;
  title: string;
  englishTitle: string;
  description: string;
  totalTracks: number;
  totalChaptersPlanned: number;
}
