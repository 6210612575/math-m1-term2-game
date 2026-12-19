import React from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Flame,
  RotateCcw,
  Star,
  Timer,
  Trophy,
} from 'lucide-react';
import type { StageConfig } from '../../types/game';
import type { ScoreBreakdown } from '../../engine/scoring';

export interface StageResultProps {
  stage: StageConfig;
  stars: 0 | 1 | 2 | 3;
  score: ScoreBreakdown;
  correctCount: number;
  totalQuestions: number;
  timedOut: boolean;
  onRetry: () => void;
  onReviewBriefing?: () => void;
  onBackToChapter: () => void;
}

export const StageResult: React.FC<StageResultProps> = ({
  stage,
  stars,
  score,
  correctCount,
  totalQuestions,
  timedOut,
  onRetry,
  onReviewBriefing,
  onBackToChapter,
}) => {
  const passed = stars >= 1 && !timedOut;
  const accuracyPct = totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0;

  const heading = timedOut
    ? 'หมดเวลา!'
    : passed
      ? stage.isBoss
        ? 'ปราบบอสสำเร็จ!'
        : 'ผ่านด่านสำเร็จ!'
      : 'เกือบผ่านแล้ว! ลองใหม่อีกครั้ง';

  const subMessage = timedOut
    ? 'เวลาหมดก่อนที่จะตอบครบทุกข้อ ทบทวนสูตรแล้วลองแก้มือใหม่นะ'
    : passed
      ? 'เยี่ยมมาก! สะสมดาวและคะแนนได้ยอดเยี่ยม'
      : 'ต้องตอบถูกอย่างน้อย 50% เพื่อปลดล็อก 1 ดาว';

  return (
    <div className="mx-auto w-full max-w-xl">
      <section className="rounded-3xl border border-slate-800 bg-slate-900/95 p-6 shadow-2xl sm:p-8">
        <div className="flex flex-col items-center text-center">
          <div
            className={`mb-4 inline-flex h-16 w-16 items-center justify-center rounded-2xl ring-1 ${
              timedOut
                ? 'bg-rose-500/15 text-rose-400 ring-rose-500/40'
                : passed
                  ? 'bg-emerald-500/15 text-emerald-400 ring-emerald-500/40'
                  : 'bg-amber-500/15 text-amber-400 ring-amber-500/40'
            }`}
          >
            {timedOut ? (
              <AlertTriangle className="h-8 w-8" aria-hidden="true" />
            ) : passed ? (
              <Trophy className="h-8 w-8" aria-hidden="true" />
            ) : (
              <CheckCircle2 className="h-8 w-8" aria-hidden="true" />
            )}
          </div>

          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            ด่านที่ {stage.stageNumber}: {stage.title}
            {stage.isBoss && stage.bossName ? ` • ${stage.bossName}` : ''}
          </p>
          <h1 className="mt-1 text-2xl font-bold text-white sm:text-3xl">{heading}</h1>
          <p className="mt-1.5 text-sm text-slate-300">{subMessage}</p>

          <div
            className="my-5 flex items-center justify-center gap-3"
            aria-label={`ได้รับ ${stars} จาก 3 ดาว`}
          >
            {[0, 1, 2].map((index) => {
              const earned = index < stars;
              return (
                <Star
                  key={index}
                  className={`h-10 w-10 transition-transform duration-300 sm:h-12 sm:w-12 ${
                    earned
                      ? 'scale-105 fill-amber-400 text-amber-400 drop-shadow-[0_0_10px_rgba(251,191,36,0.45)]'
                      : 'text-slate-700'
                  }`}
                  aria-hidden="true"
                />
              );
            })}
          </div>

          <div className="mb-5 grid w-full grid-cols-3 gap-2.5 text-center">
            <div className="rounded-2xl border border-slate-800 bg-slate-950/75 px-3 py-3">
              <p className="text-xs text-slate-400">ทำทั้งหมด</p>
              <p className="mt-1 text-xl font-bold text-white tabular-nums">{totalQuestions} ข้อ</p>
            </div>
            <div className="rounded-2xl border border-slate-800 bg-slate-950/75 px-3 py-3">
              <p className="text-xs text-slate-400">ตอบถูก</p>
              <p className="mt-1 text-xl font-bold text-emerald-400 tabular-nums">{correctCount} ข้อ</p>
            </div>
            <div className="rounded-2xl border border-slate-800 bg-slate-950/75 px-3 py-3">
              <p className="text-xs text-slate-400">ความถูกต้อง</p>
              <p className="mt-1 text-xl font-bold text-sky-400 tabular-nums">{accuracyPct}%</p>
            </div>
          </div>
        </div>

        <div className="space-y-2.5 rounded-2xl border border-slate-800 bg-slate-950/70 p-4">
          <div className="flex items-center justify-between text-sm text-slate-300">
            <span className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-sky-400" aria-hidden="true" />
              คะแนนพื้นฐาน
            </span>
            <span className="font-semibold text-white tabular-nums">+{score.baseScore}</span>
          </div>

          <div className="flex items-center justify-between text-sm text-slate-300">
            <span className="flex items-center gap-2">
              <Flame className="h-4 w-4 text-amber-400" aria-hidden="true" />
              โบนัส Combo
            </span>
            <span className="font-semibold text-amber-300 tabular-nums">+{score.comboBonus}</span>
          </div>

          <div className="flex items-center justify-between text-sm text-slate-300">
            <span className="flex items-center gap-2">
              <Timer className="h-4 w-4 text-emerald-400" aria-hidden="true" />
              โบนัสเวลา
            </span>
            <span className="font-semibold text-emerald-300 tabular-nums">+{score.timeBonus}</span>
          </div>

          <div className="mt-2 flex items-center justify-between border-t border-slate-800 pt-3">
            <span className="text-base font-bold text-slate-100">คะแนนรวมทั้งหมด</span>
            <span className="text-2xl font-bold text-sky-400 tabular-nums">{score.totalScore}</span>
          </div>
        </div>

        <div className="mt-6 space-y-3">
          <button
            type="button"
            onClick={onRetry}
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-sky-500 px-5 py-3.5 text-base font-bold text-slate-950 transition hover:bg-sky-400 focus:outline-none focus:ring-2 focus:ring-sky-300"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            เล่นอีกครั้ง
          </button>

          <div className={`grid grid-cols-1 gap-3 ${onReviewBriefing ? 'sm:grid-cols-2' : ''}`}>
            {onReviewBriefing && (
              <button
                type="button"
                onClick={onReviewBriefing}
                className="flex items-center justify-center gap-2 rounded-2xl border border-slate-700 bg-slate-800/80 px-4 py-3 text-sm font-semibold text-slate-100 transition hover:border-slate-500 hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-400"
              >
                <BookOpen className="h-4 w-4 text-indigo-400" aria-hidden="true" />
                ทบทวนเนื้อหา
              </button>
            )}

            <button
              type="button"
              onClick={onBackToChapter}
              className="flex items-center justify-center gap-2 rounded-2xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm font-semibold text-slate-200 transition hover:border-slate-500 hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-400"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              กลับหน้าบทเรียน
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
