export type AssessmentKind = 'KSQ' | 'BSQ';

export type SourceMode = 'builtin' | 'internet' | 'document';

export type QuestionType =
  | 'mcq'
  | 'matching'
  | 'true_false'
  | 'fill_blank'
  | 'open_situation';

export type DifficultyLevel = 1 | 2 | 3 | 4;

export type ScoringMode = 'equal' | 'tiered';

export type VisualType = 'table' | 'chart' | 'diagram' | 'image';

export type ChartKind = 'bar' | 'line' | 'pie';

export type DiagramKind =
  | 'food_pyramid'
  | 'pennett_square'
  | 'cell_structure'
  | 'photosynthesis'
  | 'cycle_flow';

export interface TableVisual {
  type: 'table';
  title: string;
  headers: string[];
  rows: string[][];
}

export interface ChartDataPoint {
  label: string;
  value: number;
  color?: string;
}

export interface ChartVisual {
  type: 'chart';
  chartType: ChartKind;
  title: string;
  xLabel: string;
  yLabel: string;
  data: ChartDataPoint[];
}

export interface DiagramNode {
  id: string;
  label: string;
  sublabel?: string;
}

export interface DiagramVisual {
  type: 'diagram';
  diagramKind: DiagramKind;
  title: string;
  nodes: DiagramNode[];
  caption?: string;
}

export interface ImageVisual {
  type: 'image';
  title: string;
  dataUrl: string;
  caption?: string;
}

export type QuestionVisual =
  | TableVisual
  | ChartVisual
  | DiagramVisual
  | ImageVisual;

export interface MatchingItem {
  id: string; // "1", "2", "3"
  prompt: string;
}

export interface MatchingOption {
  key: string; // "a", "b", "c", "d", "e"
  text: string;
}

export interface RubricStep {
  criterion: string;
  points: number;
}

export interface AssessmentQuestion {
  id: string;
  type: QuestionType;
  difficulty: DifficultyLevel;
  points: number;
  standardCode: string;
  prompt: string;
  // MCQ
  options?: string[];
  correctOptionIndex?: number;
  // Matching
  matchingLeft?: MatchingItem[];
  matchingRight?: MatchingOption[];
  matchingAnswers?: Record<string, string>; // e.g. { "1": "b", "2": "a", "3": "d" }
  // True / False
  trueFalseAnswer?: boolean;
  trueFalseExplanation?: string;
  // Fill in the blank
  fillBlankText?: string; // uses ___ for blanks
  wordBank?: string[];
  fillBlankAnswers?: string[];
  // Open / Situation
  subQuestions?: string[];
  expectedAnswer?: string;
  rubricSteps?: RubricStep[];
  // Visual attachment
  visual?: QuestionVisual;
}

export interface DifficultyDistribution {
  level1: number; // %
  level2: number; // %
  level3: number; // %
  level4: number; // %
}

export interface AssessmentConfig {
  schoolName: string;
  teacherName: string;
  grade: number; // 1..11
  subject: string;
  customSubject: string;
  kind: AssessmentKind;
  semester: 'I yarımil' | 'II yarımil';
  assessmentNumber: number; // KSQ №1..6 or BSQ №1..2
  unitTitle: string;
  topicFocus: string;
  durationMinutes: number;
  variant: 'A' | 'B';
  sourceMode: SourceMode;
  documentName: string;
  documentText: string;
  questionCount: number;
  mcqOptionCount: 4 | 5;
  scoringMode: ScoringMode;
  difficultyMode: 'mixed' | DifficultyLevel;
  difficultyDistribution: DifficultyDistribution;
  enabledTypes: QuestionType[];
  includeVisuals: boolean;
}

export interface AssessmentDocument {
  id: string;
  config: AssessmentConfig;
  questions: AssessmentQuestion[];
  sourceSummary: string;
  createdAt: string;
}

export interface CurriculumUnit {
  id: string;
  title: string;
  standards: string[];
  factualSummary: string;
  keyFacts: string[];
}

export interface BuiltinSubjectBank {
  grade: number;
  subject: string;
  units: CurriculumUnit[];
  questions: Omit<AssessmentQuestion, 'points'>[];
}

export interface PortalBook {
  id: string;
  bookId: string;
  portal: 'trims' | 'ederslik';
  title: string;
  grade: number;
  resourceType: string;
  coverUrl: string;
  detailUrl: string;
  readUrl?: string;
}

