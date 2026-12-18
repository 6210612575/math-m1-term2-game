import { chapter1 } from './chapter1';
import { chapter2 } from './chapter2';
import { chapter3 } from './chapter3';
import { chapter4 } from './chapter4';
import type { ChapterConfig, StageConfig } from '../../types/game';

export const CHAPTERS: ChapterConfig[] = [chapter1, chapter2, chapter3, chapter4];

export function getStageById(
  stageId: string
): { chapter: ChapterConfig; stage: StageConfig } | null {
  for (const chapter of CHAPTERS) {
    const stage = chapter.stages.find((s) => s.id === stageId);
    if (stage) return { chapter, stage };
  }
  return null;
}
