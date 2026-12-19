import type { PlayerProgress, StageConfig, StageCustomSettings, StageProgress } from '../types/game';

export const STORAGE_KEY = 'math_quest_m1_t2_v1';

const DEFAULT_PROGRESS: PlayerProgress = {
  playerName: 'นักผจญภัย',
  stages: {},
  customSettings: {},
  teacherMode: false,
};

export function loadProgress(): PlayerProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_PROGRESS, stages: {}, customSettings: {} };
    const parsed = JSON.parse(raw) as Partial<PlayerProgress> | null;
    if (!parsed || typeof parsed !== 'object') {
      return { ...DEFAULT_PROGRESS, stages: {}, customSettings: {} };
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
      customSettings:
        parsed.customSettings &&
        typeof parsed.customSettings === 'object' &&
        !Array.isArray(parsed.customSettings)
          ? parsed.customSettings
          : {},
      teacherMode: Boolean(parsed.teacherMode),
    };
  } catch {
    return { ...DEFAULT_PROGRESS, stages: {}, customSettings: {} };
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
  return persist({ ...DEFAULT_PROGRESS, stages: {}, customSettings: {}, teacherMode: false });
}

export function setTeacherMode(enabled: boolean): PlayerProgress {
  const current = loadProgress();
  return persist({ ...current, teacherMode: enabled });
}

export function clampTimeLimit(seconds: number | undefined, fallback: number): number {
  if (typeof seconds !== 'number' || !Number.isFinite(seconds)) return fallback;
  return Math.max(5, Math.min(300, Math.round(seconds)));
}

export function clampQuestionCount(count: number | undefined, fallback: number): number {
  if (typeof count !== 'number' || !Number.isFinite(count)) return fallback;
  return Math.max(1, Math.min(30, Math.round(count)));
}

export function getDefaultPerQuestionSec(stage: Pick<StageConfig, 'isBoss'>): number {
  return stage.isBoss ? 20 : 15;
}

export function getEffectiveStageConfig(
  stage: Pick<StageConfig, 'id' | 'isBoss' | 'questions'>,
  progress: PlayerProgress
): { timeLimitSec: number; questionCount: number; unlimitedQuestions: boolean } {
  const custom = progress.customSettings?.[stage.id];
  const defaultSec = getDefaultPerQuestionSec(stage);
  return {
    timeLimitSec: clampTimeLimit(custom?.timeLimitSec, defaultSec),
    questionCount: clampQuestionCount(custom?.questionCount, stage.questions.length),
    unlimitedQuestions: Boolean(custom?.unlimitedQuestions),
  };
}

export function updateStageSettings(
  stageId: string,
  settings: StageCustomSettings
): PlayerProgress {
  const current = loadProgress();
  const prev = current.customSettings?.[stageId] ?? {};
  const next: StageCustomSettings = {
    timeLimitSec:
      settings.timeLimitSec !== undefined
        ? clampTimeLimit(settings.timeLimitSec, 15)
        : prev.timeLimitSec,
    questionCount:
      settings.questionCount !== undefined
        ? clampQuestionCount(settings.questionCount, 5)
        : prev.questionCount,
    unlimitedQuestions:
      settings.unlimitedQuestions !== undefined
        ? settings.unlimitedQuestions
        : prev.unlimitedQuestions,
  };
  return persist({
    ...current,
    customSettings: {
      ...(current.customSettings ?? {}),
      [stageId]: next,
    },
  });
}

export function resetStageSettings(stageId: string): PlayerProgress {
  const current = loadProgress();
  const nextCustom = { ...(current.customSettings ?? {}) };
  delete nextCustom[stageId];
  return persist({
    ...current,
    customSettings: nextCustom,
  });
}

export function getTotalStars(progress: PlayerProgress): number {
  return Object.values(progress.stages).reduce((sum, s) => sum + (s.stars || 0), 0);
}
