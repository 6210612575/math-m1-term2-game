import type { PlayerProgress, StageProgress } from '../types/game';

export const STORAGE_KEY = 'math_quest_m1_t2_v1';

const DEFAULT_PROGRESS: PlayerProgress = {
  playerName: 'นักผจญภัย',
  stages: {},
};

export function loadProgress(): PlayerProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_PROGRESS, stages: {} };
    const parsed = JSON.parse(raw) as Partial<PlayerProgress> | null;
    if (!parsed || typeof parsed !== 'object') {
      return { ...DEFAULT_PROGRESS, stages: {} };
    }
    return {
      playerName:
        typeof parsed.playerName === 'string' && parsed.playerName.trim()
          ? parsed.playerName.trim()
          : DEFAULT_PROGRESS.playerName,
      stages:
        parsed.stages && typeof parsed.stages === 'object' && !Array.isArray(parsed.stages)
          ? parsed.stages
          : {},
    };
  } catch {
    return { ...DEFAULT_PROGRESS, stages: {} };
  }
}

function persist(progress: PlayerProgress): PlayerProgress {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore quota errors gracefully
  }
  return progress;
}

export function saveStageResult(stageId: string, result: StageProgress): PlayerProgress {
  const current = loadProgress();
  const prev = current.stages[stageId];
  const bestTimeRemainingSec = result.completed
    ? Math.max(prev?.bestTimeRemainingSec ?? 0, result.bestTimeRemainingSec)
    : (prev?.bestTimeRemainingSec ?? 0);
  const merged: StageProgress = prev
    ? {
        stars: Math.max(prev.stars, result.stars) as 0 | 1 | 2 | 3,
        bestScore: Math.max(prev.bestScore, result.bestScore),
        bestTimeRemainingSec,
        completed: prev.completed || result.completed,
      }
    : {
        ...result,
        bestTimeRemainingSec,
      };
  return persist({
    ...current,
    stages: { ...current.stages, [stageId]: merged },
  });
}

export function updatePlayerName(name: string): PlayerProgress {
  const current = loadProgress();
  const clean = name.trim() || DEFAULT_PROGRESS.playerName;
  return persist({ ...current, playerName: clean });
}

export function resetProgress(): PlayerProgress {
  return persist({ ...DEFAULT_PROGRESS, stages: {} });
}

export function getTotalStars(progress: PlayerProgress): number {
  return Object.values(progress.stages).reduce((sum, s) => sum + (s.stars || 0), 0);
}
