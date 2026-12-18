import { describe, it, expect, beforeEach } from 'vitest';
import {
  STORAGE_KEY,
  loadProgress,
  saveStageResult,
  updatePlayerName,
  resetProgress,
  getTotalStars,
} from './storage';

describe('storage engine', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('returns default progress and recovers from corrupt JSON', () => {
    localStorage.setItem(STORAGE_KEY, '{bad-json');
    const p = loadProgress();
    expect(p.playerName).toBe('นักผจญภัย');
    expect(p.stages).toEqual({});
  });

  it('keeps best stars and best score across replays', () => {
    saveStageResult('eq-1', { stars: 3, bestScore: 650, bestTimeRemainingSec: 22, completed: true });
    const updated = saveStageResult('eq-1', {
      stars: 1,
      bestScore: 300,
      bestTimeRemainingSec: 5,
      completed: true,
    });
    expect(updated.stages['eq-1'].stars).toBe(3);
    expect(updated.stages['eq-1'].bestScore).toBe(650);
    expect(updated.stages['eq-1'].bestTimeRemainingSec).toBe(22);
    expect(getTotalStars(updated)).toBe(3);
  });

  it('does not poison bestTimeRemainingSec on failed runs', () => {
    const firstFailed = saveStageResult('eq-2', {
      stars: 0,
      bestScore: 100,
      bestTimeRemainingSec: 45,
      completed: false,
    });
    expect(firstFailed.stages['eq-2'].bestTimeRemainingSec).toBe(0);
    expect(firstFailed.stages['eq-2'].completed).toBe(false);

    const passed = saveStageResult('eq-2', {
      stars: 2,
      bestScore: 500,
      bestTimeRemainingSec: 18,
      completed: true,
    });
    expect(passed.stages['eq-2'].bestTimeRemainingSec).toBe(18);
    expect(passed.stages['eq-2'].completed).toBe(true);

    const laterFailed = saveStageResult('eq-2', {
      stars: 0,
      bestScore: 100,
      bestTimeRemainingSec: 60,
      completed: false,
    });
    expect(laterFailed.stages['eq-2'].bestTimeRemainingSec).toBe(18);
    expect(laterFailed.stages['eq-2'].completed).toBe(true);
  });

  it('updates player name and resets progress', () => {
    const renamed = updatePlayerName('น้องต้นกล้า');
    expect(renamed.playerName).toBe('น้องต้นกล้า');
    const wiped = resetProgress();
    expect(wiped.stages).toEqual({});
    expect(wiped.playerName).toBe('นักผจญภัย');
  });

  it('falls back to default name when updating with whitespace', () => {
    updatePlayerName('น้องต้นกล้า');
    const blank = updatePlayerName('   ');
    expect(blank.playerName).toBe('นักผจญภัย');
  });
});
