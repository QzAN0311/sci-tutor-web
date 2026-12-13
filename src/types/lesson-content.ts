import type { GradeLevel, SubjectId } from "@/data/curriculum";

export interface ExtractedSection {
  id: string;
  code: string;
  shortTitle: string;
  title: string;
  subtitle?: string;
  notesHtml: string;
}

export type ExtractedProblemType =
  | "calc"
  | "inline-list"
  | "sub-calc"
  | "fill-table"
  | "exp-table-calc"
  | "mcq";

export interface ExtractedSubQuestion {
  labelHtml: string;
  solutionHtml?: string;
}

export interface ExtractedTableCell {
  html: string;
  given: boolean;
}

export interface ExtractedTableData {
  headersHtml: string[];
  rows: ExtractedTableCell[][];
}

export interface ExtractedProblem {
  id: string;
  num: string;
  badge?: string;
  topicLabel?: string;
  problemType?: ExtractedProblemType;
  promptHtml: string;
  tableData?: ExtractedTableData;
  choicesHtml?: string[];
  subQuestions?: ExtractedSubQuestion[];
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
