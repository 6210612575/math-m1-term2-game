import React, { useState } from 'react';
import {
  ArrowLeft,
  Clock,
  Lock,
  Play,
  RotateCcw,
  SlidersHorizontal,
  Star,
  Swords,
  Trophy,
} from 'lucide-react';
import type { ChapterConfig, PlayerProgress } from '../types/game';
import { isStageUnlocked } from '../engine/scoring';
import {
  getDefaultPerQuestionSec,
  getEffectiveStageConfig,
  resetStageSettings,
  updateStageSettings,
} from '../engine/storage';

export interface ChapterViewProps {
  chapter: ChapterConfig;
  progress: PlayerProgress;
  onSelectStage: (stageId: string) => void;
  onProgressUpdated: (p: PlayerProgress) => void;
  onBack: () => void;
}

export const ChapterView: React.FC<ChapterViewProps> = ({
  chapter,
  progress,
  onSelectStage,
  onProgressUpdated,
  onBack,
}) => {
  const [editingStageId, setEditingStageId] = useState<string | null>(null);
  const [draftTime, setDraftTime] = useState('');
  const [draftCount, setDraftCount] = useState('');
  const [draftUnlimited, setDraftUnlimited] = useState(false);

  const chapterStars = chapter.stages.reduce(
    (sum, stage) => sum + (progress.stages[stage.id]?.stars ?? 0),
    0
  );
  const maxChapterStars = chapter.stages.length * 3;

  return (
    <div className="mx-auto w-full max-w-4xl space-y-6 px-4 py-6 sm:py-10">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-4 py-2 text-sm font-semibold text-slate-200 transition hover:border-slate-500 hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-400"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          กลับหน้าแผนที่
        </button>

        <div className="inline-flex items-center gap-2 rounded-full border border-amber-500/30 bg-amber-500/10 px-4 py-1.5 text-sm font-bold text-amber-300 tabular-nums">
          <Star
            className="h-4 w-4 fill-amber-400 text-amber-400"
            aria-hidden="true"
          />
          {chapterStars} / {maxChapterStars} ดาว
        </div>
      </div>

      {/* Chapter Banner */}
      <header className="rounded-3xl border border-slate-800 bg-slate-900/95 p-6 shadow-xl">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <span
            className="inline-flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl text-3xl"
            style={{
              backgroundColor: `${chapter.themeColor}22`,
              border: `1px solid ${chapter.themeColor}55`,
            }}
            aria-hidden="true"
          >
            {chapter.badgeIcon}
          </span>
          <div className="space-y-1">
            <span
              className="text-xs font-bold uppercase tracking-wider"
              style={{ color: chapter.themeColor }}
            >
              อาณาจักรที่ {chapter.order}
            </span>
            <h1 className="text-2xl font-bold text-white sm:text-3xl">
              {chapter.title}
            </h1>
            <p className="text-sm text-slate-300 sm:text-base">
              {chapter.description}
            </p>
          </div>
        </div>
      </header>

      {/* Stage List */}
      <section aria-label="รายการด่าน" className="grid grid-cols-1 gap-4">
        {chapter.stages.map((stage) => {
          const unlocked = isStageUnlocked(stage.id, chapter.stages, progress);
          const stageProgress = progress.stages[stage.id];
          const stars = stageProgress?.stars ?? 0;
          const completed = Boolean(stageProgress?.completed);
          const effective = getEffectiveStageConfig(stage, progress);
          const hasCustom = Boolean(progress.customSettings?.[stage.id]);
          const isEditing = editingStageId === stage.id;

          return (
            <article
              key={stage.id}
              className={`rounded-3xl border p-5 shadow-lg transition sm:p-6 ${
                unlocked
                  ? stage.isBoss
                    ? 'border-rose-500/40 bg-slate-900/95'
                    : 'border-slate-800 bg-slate-900/95 hover:border-slate-700'
                  : 'border-slate-800/70 bg-slate-950/70 opacity-75'
              }`}
            >
              <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-3 py-0.5 text-xs font-bold ${
                        stage.isBoss
                          ? 'bg-rose-500/20 text-rose-300 ring-1 ring-rose-500/40'
                          : 'bg-sky-500/15 text-sky-300 ring-1 ring-sky-500/30'
                      }`}
                    >
                      {stage.isBoss && (
                        <Swords className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                      ด่านที่ {stage.stageNumber}
                      {stage.isBoss ? ' • BOSS' : ''}
                    </span>

                    <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-400">
                      <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                      {effective.timeLimitSec} วิ/ข้อ •{' '}
                      {effective.unlimitedQuestions ? 'ไม่จำกัดข้อ (∞)' : `${effective.questionCount} ข้อ`}
                      {hasCustom && (
                        <span className="ml-1 rounded-full bg-sky-500/20 px-2 py-0.5 text-[11px] font-semibold text-sky-300">
                          กำหนดเอง
                        </span>
                      )}
                    </span>
                  </div>

                  <h2 className="text-lg font-bold text-white sm:text-xl">
                    {stage.title}
                    {stage.isBoss && stage.bossName
                      ? ` — ${stage.bossName}`
                      : ''}
                  </h2>
                  <p className="text-sm text-slate-400">{stage.subtitle}</p>

                  {!unlocked && (
                    <p className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-300/90">
                      <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                      ผ่านด่านก่อนหน้าอย่างน้อย 1 ดาวเพื่อปลดล็อก
                    </p>
                  )}

                  {unlocked && stageProgress && (
                    <div className="flex flex-wrap items-center gap-4 pt-1 text-xs text-slate-300">
                      <span className="inline-flex items-center gap-1">
                        <Trophy
                          className="h-3.5 w-3.5 text-sky-400"
                          aria-hidden="true"
                        />
                        คะแนนสูงสุด:{' '}
                        <strong className="text-white tabular-nums">
                          {stageProgress.bestScore}
                        </strong>
                      </span>
                      {completed && (
                        <span className="inline-flex items-center gap-1">
                          <Clock
                            className="h-3.5 w-3.5 text-emerald-400"
                            aria-hidden="true"
                          />
                          เวลาเหลือดีที่สุด:{' '}
                          <strong className="text-white tabular-nums">
                            {stageProgress.bestTimeRemainingSec} วิ
                          </strong>
                        </span>
                      )}
                    </div>
                  )}
                </div>

                <div className="flex flex-row items-center justify-between gap-4 sm:flex-col sm:items-end">
                  {/* Stars */}
                  <div
                    className="flex items-center gap-1"
                    aria-label={`ได้ ${stars} จาก 3 ดาว`}
                  >
                    {[0, 1, 2].map((idx) => (
                      <Star
                        key={idx}
                        className={`h-5 w-5 ${
                          idx < stars
                            ? 'fill-amber-400 text-amber-400'
                            : 'text-slate-700'
                        }`}
                        aria-hidden="true"
                      />
                    ))}
                  </div>

                  {/* Action Button */}
                  {unlocked ? (
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          if (isEditing) {
                            setEditingStageId(null);
                          } else {
                            setEditingStageId(stage.id);
                            setDraftTime(String(effective.timeLimitSec));
                            setDraftCount(String(effective.questionCount));
                            setDraftUnlimited(effective.unlimitedQuestions);
                          }
                        }}
                        className="inline-flex items-center justify-center gap-1.5 rounded-2xl border border-slate-700 bg-slate-900 px-3.5 py-2.5 text-xs font-semibold text-slate-300 transition hover:border-sky-400 hover:text-sky-300"
                      >
                        <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
                        ตั้งค่า
                      </button>
                      <button
                        type="button"
                        onClick={() => onSelectStage(stage.id)}
                        className={`inline-flex items-center justify-center gap-2 rounded-2xl px-5 py-2.5 text-sm font-bold transition focus:outline-none focus:ring-2 focus:ring-sky-400 ${
                          completed
                            ? 'border border-slate-700 bg-slate-800 text-slate-100 hover:border-slate-500 hover:bg-slate-700'
                            : 'bg-sky-500 text-slate-950 hover:bg-sky-400'
                        }`}
                      >
                        {completed ? (
                          <>
                            <RotateCcw className="h-4 w-4" aria-hidden="true" />
                            เล่นซ้ำ
                          </>
                        ) : (
                          <>
                            <Play
                              className="h-4 w-4 fill-current"
                              aria-hidden="true"
                            />
                            เริ่มด่าน
                          </>
                        )}
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      disabled
                      className="inline-flex cursor-not-allowed items-center justify-center gap-2 rounded-2xl border border-slate-800 bg-slate-900 px-5 py-2.5 text-sm font-semibold text-slate-500"
                    >
                      <Lock className="h-4 w-4" aria-hidden="true" />
                      ล็อกอยู่
                    </button>
                  )}
                </div>
              </div>

              {unlocked && isEditing && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const t = Number(draftTime);
                    const c = Number(draftCount);
                    const updated = updateStageSettings(stage.id, {
                      timeLimitSec: Number.isFinite(t) ? t : effective.timeLimitSec,
                      questionCount: Number.isFinite(c) ? c : effective.questionCount,
                      unlimitedQuestions: draftUnlimited,
                    });
                    onProgressUpdated(updated);
                    setEditingStageId(null);
                  }}
                  className="mt-4 space-y-3 rounded-2xl border border-sky-500/30 bg-slate-950/80 p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-bold text-sky-300">
                      ตั้งค่าเวลาและจำนวนข้อ (ด่านที่ {stage.stageNumber})
                    </span>
                    {hasCustom && (
                      <button
                        type="button"
                        onClick={() => {
                          onProgressUpdated(resetStageSettings(stage.id));
                          setEditingStageId(null);
                        }}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-slate-400 hover:text-amber-300"
                      >
                        <RotateCcw className="h-3 w-3" aria-hidden="true" />
                        คืนค่าเริ่มต้น ({getDefaultPerQuestionSec(stage)} วิ/ข้อ / {stage.questions.length} ข้อ)
                      </button>
                    )}
                  </div>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <label className="space-y-1 text-xs text-slate-300">
                      <span>เวลาต่อข้อ (วินาที: 5–300)</span>
                      <input
                        type="number"
                        min={5}
                        max={300}
                        value={draftTime}
                        onChange={(e) => setDraftTime(e.target.value)}
                        className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-sm font-semibold text-white focus:border-sky-400 focus:outline-none"
                      />
                    </label>
                    <label className="space-y-1 text-xs text-slate-300">
                      <span>จำนวนข้อที่สุ่ม (1–30 ข้อ)</span>
                      <input
                        type="number"
                        min={1}
                        max={30}
                        disabled={draftUnlimited}
                        value={draftCount}
                        onChange={(e) => setDraftCount(e.target.value)}
                        className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-sm font-semibold text-white disabled:opacity-40 focus:border-sky-400 focus:outline-none"
                      />
                    </label>
                  </div>
                  <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-emerald-300">
                    <input
                      type="checkbox"
                      checked={draftUnlimited}
                      onChange={(e) => setDraftUnlimited(e.target.checked)}
                      className="h-4 w-4 rounded border-slate-600 accent-emerald-500"
                    />
                    ทำไปเรื่อยๆ (ไม่จำกัดข้อ ∞)
                  </label>
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setEditingStageId(null)}
                      className="rounded-xl border border-slate-700 px-3 py-1.5 text-xs font-semibold text-slate-300 hover:bg-slate-800"
                    >
                      ยกเลิก
                    </button>
                    <button
                      type="submit"
                      className="rounded-xl bg-sky-500 px-4 py-1.5 text-xs font-bold text-slate-950 hover:bg-sky-400"
                    >
                      บันทึก
                    </button>
                  </div>
                </form>
              )}
            </article>
          );
        })}
      </section>
    </div>
  );
};
