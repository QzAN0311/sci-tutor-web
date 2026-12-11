import type { GradeLevel, SubjectId } from "@/data/curriculum";

export interface ExtractedSection {
  id: string;
  code: string;
  shortTitle: string;
  title: string;
  subtitle?: string;
  notesHtml: string;
}

export interface ExtractedProblem {
  id: string;
  num: string;
  badge?: string;
  topicLabel?: string;
  promptHtml: string;
  expectedAnswer?: number;
  unit?: string;
  givenHtml?: string;
  formulaHtml?: string;
  stepsHtml?: string[];
  solutionHtml?: string;
  finalAnswer?: string;
  extraSvg?: string;
}

export interface ExtractedProblemGroup {
  sectionId?: string;
  heading?: string;
  problems: ExtractedProblem[];
}

export interface ExtractedProblemSet {
  id: string;
  label: string;
  badge?: string;
  groups: ExtractedProblemGroup[];
}

export interface ExtractedLessonBundle {
  subjectId: SubjectId;
  trackSlug: string;
  lessonSlug: string;
  chapterCode: string;
  title: string;
  subtitle: string;
  gradeLevel: GradeLevel;
  noteFormat: "html" | "mdx";
  sections: ExtractedSection[];
  problemSets: ExtractedProblemSet[];
  totalProblems: number;
}
