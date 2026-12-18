import { describe, it, expect } from 'vitest';
import { CHAPTERS, getStageById } from './index';

describe('chapters dataset', () => {
  it('contains 4 chapters with 4 stages each (16 stages total)', () => {
    expect(CHAPTERS).toHaveLength(4);
    for (const ch of CHAPTERS) {
      expect(ch.stages).toHaveLength(4);
      expect(ch.stages[3].isBoss).toBe(true);
      expect(ch.stages[3].bossName).toBeTruthy();
      for (const st of ch.stages) {
        expect(st.timeLimitSec).toBeGreaterThanOrEqual(45);
        expect(st.briefing.title).toBeTruthy();
        expect(st.briefing.points.length).toBeGreaterThan(0);
        expect(st.briefing.example).toBeTruthy();
        expect(st.questions.length).toBeGreaterThanOrEqual(5);
      }
    }
  });

  it('has unique stage IDs and valid getStageById lookup', () => {
    const ids = CHAPTERS.flatMap((c) => c.stages.map((s) => s.id));
    expect(new Set(ids).size).toBe(16);
    expect(getStageById(ids[0])?.stage.id).toBe(ids[0]);
    expect(getStageById('non-existent-stage')).toBeNull();
  });

  it('has unique question IDs and valid mechanic payloads for every question', () => {
    const questionIds: string[] = [];
    for (const ch of CHAPTERS) {
      for (const st of ch.stages) {
        for (const q of st.questions) {
          questionIds.push(q.id);
          expect(q.prompt.trim().length).toBeGreaterThan(0);
          expect(q.explanation.trim().length).toBeGreaterThan(0);

          if (q.mechanic === 'choice') {
            expect(q.options?.length).toBeGreaterThanOrEqual(2);
            expect(q.correctIndex).toBeGreaterThanOrEqual(0);
            expect(q.correctIndex).toBeLessThan(q.options!.length);
          } else if (q.mechanic === 'numeric') {
            expect(typeof q.numericAnswer).toBe('number');
            expect(Number.isFinite(q.numericAnswer)).toBe(true);
          } else if (q.mechanic === 'balance-scale') {
            expect(q.balanceData).toBeDefined();
            const bd = q.balanceData!;
            expect(bd.options.length).toBeGreaterThanOrEqual(2);
            const hasBalancingOption = bd.options.some(
              (opt) => bd.rightBaseValue + opt.value === bd.leftValue
            );
            expect(hasBalancingOption).toBe(true);
          } else if (q.mechanic === 'coordinate-grid') {
            expect(q.coordinateData).toBeDefined();
            const cd = q.coordinateData!;
            expect(cd.targets.length).toBeGreaterThanOrEqual(1);
            if (cd.mode === 'plot-line') {
              const distinctTargets = new Set(
                cd.targets.map((pt) => `${pt.x},${pt.y}`)
              );
              expect(distinctTargets.size).toBeGreaterThanOrEqual(2);
            }
            for (const pt of cd.targets) {
              expect(pt.x).toBeGreaterThanOrEqual(cd.min);
              expect(pt.x).toBeLessThanOrEqual(cd.max);
              expect(pt.y).toBeGreaterThanOrEqual(cd.min);
              expect(pt.y).toBeLessThanOrEqual(cd.max);
            }
          } else if (q.mechanic === 'chart-analysis') {
            expect(q.chartData).toBeDefined();
            const chd = q.chartData!;
            expect(chd.data.length).toBeGreaterThanOrEqual(2);
            if (chd.inputType === 'choice') {
              expect(chd.options).toBeDefined();
              expect(chd.options).toContain(String(chd.answer));
            } else {
              expect(typeof chd.answer).toBe('number');
            }
          }
        }
      }
    }
    expect(new Set(questionIds).size).toBe(questionIds.length);
  });
});
