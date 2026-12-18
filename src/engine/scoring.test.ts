import { describe, it, expect } from 'vitest';
import {
  calculateScore,
  calculateStars,
  isStageUnlocked,
  evaluateNumericAnswer,
  evaluateBalanceScale,
  evaluateCoordinateAnswer,
} from './scoring';
import type { PlayerProgress, StageConfig } from '../types/game';

describe('scoring engine', () => {
  it('calculates score with combo and time bonus', () => {
    const res = calculateScore({
      correctCount: 5,
      totalQuestions: 5,
      maxCombo: 4,
      timeRemainingSec: 30,
      timedOut: false,
    });
    expect(res.baseScore).toBe(500);
    expect(res.comboBonus).toBe(80);
    expect(res.timeBonus).toBe(150);
    expect(res.totalScore).toBe(730);
  });

  it('gives zero time bonus when timed out', () => {
    const res = calculateScore({
      correctCount: 2,
      totalQuestions: 5,
      maxCombo: 1,
      timeRemainingSec: 0,
      timedOut: true,
    });
    expect(res.timeBonus).toBe(0);
    expect(res.totalScore).toBe(200);
  });

  it('assigns 0-3 stars based on accuracy and timeout', () => {
    expect(calculateStars(5, 5, false)).toBe(3);
    expect(calculateStars(4, 5, false)).toBe(2);
    expect(calculateStars(3, 5, false)).toBe(1);
    expect(calculateStars(2, 5, false)).toBe(0);
    expect(calculateStars(5, 5, true)).toBe(0);
  });

  it('unlocks stage 1 of every chapter by default and subsequent stages after 1+ star', () => {
    const stages: Pick<StageConfig, 'id' | 'stageNumber'>[] = [
      { id: 'eq-1', stageNumber: 1 },
      { id: 'eq-2', stageNumber: 2 },
      { id: 'eq-3', stageNumber: 3 },
    ];
    const progress: PlayerProgress = {
      playerName: 'Test',
      stages: {
        'eq-1': { stars: 1, bestScore: 300, bestTimeRemainingSec: 10, completed: true },
      },
    };
    expect(isStageUnlocked('eq-1', stages, progress)).toBe(true);
    expect(isStageUnlocked('eq-2', stages, progress)).toBe(true);
    expect(isStageUnlocked('eq-3', stages, progress)).toBe(false);
  });

  it('evaluates numeric answers including fractions and decimals', () => {
    expect(evaluateNumericAnswer('12', 12)).toBe(true);
    expect(evaluateNumericAnswer('-4.5', -4.5)).toBe(true);
    expect(evaluateNumericAnswer('3/4', 0.75)).toBe(true);
    expect(evaluateNumericAnswer('abc', 5)).toBe(false);
  });

  it('evaluates balance scale equality', () => {
    expect(evaluateBalanceScale(15, 9, 6)).toBe(true);
    expect(evaluateBalanceScale(15, 9, 5)).toBe(false);
  });

  it('evaluates coordinate grid points order-independently', () => {
    expect(
      evaluateCoordinateAnswer(
        [{ x: 2, y: -3 }, { x: 0, y: 1 }],
        [{ x: 0, y: 1 }, { x: 2, y: -3 }]
      )
    ).toBe(true);
    expect(evaluateCoordinateAnswer([{ x: 1, y: 1 }], [{ x: 1, y: 2 }])).toBe(false);
  });
});
