export type ChapterId = 'equations' | 'ratios' | 'graphs' | 'statistics';

export type MechanicType =
  | 'choice'
  | 'numeric'
  | 'balance-scale'
  | 'coordinate-grid'
  | 'chart-analysis';

export interface BriefingCard {
  title: string;
  formula?: string;
  points: string[];
  example: string;
}

export interface BalanceScaleData {
  leftLabel: string;
  leftValue: number;
  rightBaseLabel: string;
  rightBaseValue: number;
  options: { label: string; value: number }[];
}

export interface CoordinateGridData {
  mode: 'plot-point' | 'plot-line';
  min: number;
  max: number;
  targets: { x: number; y: number }[];
  hintEquation?: string;
}

export interface ChartDataPoint {
  label: string;
  value: number;
  color?: string;
}

export interface ChartAnalysisData {
  chartType: 'bar' | 'line' | 'pie';
  title: string;
  unit: string;
  data: ChartDataPoint[];
  inputType: 'choice' | 'numeric';
  options?: string[];
  answer: string | number;
}

export interface Question {
  id: string;
  mechanic: MechanicType;
  prompt: string;
  explanation: string;
  // choice
  options?: string[];
  correctIndex?: number;
  // numeric
  numericAnswer?: number;
  tolerance?: number;
  unit?: string;
  // specialized
  balanceData?: BalanceScaleData;
  coordinateData?: CoordinateGridData;
  chartData?: ChartAnalysisData;
}

export interface StageConfig {
  id: string;
  chapterId: ChapterId;
  stageNumber: number;
  title: string;
  subtitle: string;
  isBoss: boolean;
  bossName?: string;
  timeLimitSec: number;
  briefing: BriefingCard;
  questions: Question[];
}

export interface ChapterConfig {
  id: ChapterId;
  order: number;
  title: string;
  shortTitle: string;
  description: string;
  themeColor: string;
  badgeIcon: string;
  stages: StageConfig[];
}

export interface StageProgress {
  stars: 0 | 1 | 2 | 3;
  bestScore: number;
  bestTimeRemainingSec: number;
  completed: boolean;
}

export interface StageCustomSettings {
  timeLimitSec?: number;
  questionCount?: number;
  unlimitedQuestions?: boolean;
}

export interface PlayerProgress {
  playerName: string;
  stages: Record<string, StageProgress>;
  customSettings?: Record<string, StageCustomSettings>;
  teacherMode?: boolean;
}
