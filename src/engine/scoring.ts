import type { PlayerProgress, StageConfig } from '../types/game';

export interface ScoreInput {
  correctCount: number;
  totalQuestions: number;
  maxCombo: number;
  timeRemainingSec: number;
  timedOut: boolean;
}

export interface ScoreBreakdown {
  baseScore: number;
  comboBonus: number;
  timeBonus: number;
  totalScore: number;
}

export function calculateScore(input: ScoreInput): ScoreBreakdown {
  const baseScore = input.correctCount * 100;
  // A single answer (maxCombo <= 1) is not a streak, so combo bonus starts at 2+.
  const comboBonus = input.maxCombo >= 2 ? input.maxCombo * 20 : 0;
  const passed =
    !input.timedOut &&
    input.totalQuestions > 0 &&
    input.correctCount / input.totalQuestions >= 0.5;
  const timeBonus = passed ? Math.max(0, Math.floor(input.timeRemainingSec)) * 5 : 0;
  return {
    baseScore,
    comboBonus,
    timeBonus,
    totalScore: baseScore + comboBonus + timeBonus,
  };
}

export function calculateStars(
  correctCount: number,
  totalQuestions: number,
  timedOut: boolean
): 0 | 1 | 2 | 3 {
  if (timedOut || totalQuestions <= 0) return 0;
  const ratio = correctCount / totalQuestions;
  if (ratio >= 0.9) return 3;
  if (ratio >= 0.7) return 2;
  if (ratio >= 0.5) return 1;
  return 0;
}

export function isStageUnlocked(
  stageId: string,
  chapterStages: Pick<StageConfig, 'id' | 'stageNumber'>[],
  progress: PlayerProgress
): boolean {
  const target = chapterStages.find((s) => s.id === stageId);
  if (!target) return false;
  if (target.stageNumber === 1) return true;
  const prev = chapterStages.find((s) => s.stageNumber === target.stageNumber - 1);
  if (!prev) return false;
  const prevProgress = progress.stages[prev.id];
  return Boolean(prevProgress && prevProgress.stars >= 1);
}

export function parseNumericInput(raw: string): number | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  if (/^-?\d+(\.\d+)?$/.test(trimmed)) {
    return Number(trimmed);
  }
  if (/^-?\d{1,3}(,\d{3})+(\.\d+)?$/.test(trimmed)) {
    return Number(trimmed.replace(/,/g, ''));
  }
  const fracMatch = trimmed.match(/^(-?\d+)\s*\/\s*(\d+)$/);
  if (fracMatch) {
    const denom = Number(fracMatch[2]);
    if (denom === 0) return null;
    return Number(fracMatch[1]) / denom;
  }
  return null;
}

export function evaluateNumericAnswer(
  raw: string,
  expected: number,
  tolerance = 0.01
): boolean {
  const parsed = parseNumericInput(raw);
  if (parsed === null || Number.isNaN(parsed)) return false;
  return Math.abs(parsed - expected) <= tolerance;
}

export function evaluateBalanceScale(
  leftValue: number,
  rightBaseValue: number,
  selectedValue: number
): boolean {
  return Math.abs(leftValue - (rightBaseValue + selectedValue)) < 0.001;
}

export function evaluateCoordinateAnswer(
  submitted: { x: number; y: number }[],
  targets: { x: number; y: number }[]
): boolean {
  if (submitted.length !== targets.length) return false;
  const key = (p: { x: number; y: number }) => `${p.x},${p.y}`;
  const setA = new Set(submitted.map(key));
  const setB = new Set(targets.map(key));
  if (setA.size !== setB.size) return false;
  for (const item of setA) {
    if (!setB.has(item)) return false;
  }
  return true;
}

export function evaluateLineCollinearity(
  submitted: { x: number; y: number }[],
  targets: { x: number; y: number }[]
): boolean {
  if (submitted.length !== 2 || targets.length < 2) {
    return false;
  }
  const [p1, p2] = submitted;
  if (p1.x === p2.x && p1.y === p2.y) {
    return false;
  }
  const [t1, t2] = targets;
  if (t1.x === t2.x && t1.y === t2.y) {
    return false;
  }
  const isCollinear = (p: { x: number; y: number }) =>
    (t2.y - t1.y) * (p.x - t1.x) === (t2.x - t1.x) * (p.y - t1.y);
  return isCollinear(p1) && isCollinear(p2);
}
