import React, { useState } from 'react';
import {
  ArrowRight,
  Check,
  Edit3,
  GraduationCap,
  RotateCcw,
  Sparkles,
  Star,
  User,
  X,
} from 'lucide-react';
import type { ChapterId, PlayerProgress } from '../types/game';
import { CHAPTERS } from '../data/chapters';
import {
  getTotalStars,
  resetProgress,
  setTeacherMode,
  updatePlayerName,
} from '../engine/storage';

export interface WorldMapProps {
  progress: PlayerProgress;
  onSelectChapter: (chapterId: ChapterId) => void;
  onProgressUpdated: (progress: PlayerProgress) => void;
}

export const WorldMap: React.FC<WorldMapProps> = ({
  progress,
  onSelectChapter,
  onProgressUpdated,
}) => {
  const [isEditingName, setIsEditingName] = useState(false);
  const [draftName, setDraftName] = useState(progress.playerName);

  const totalStars = getTotalStars(progress);
  const maxTotalStars = CHAPTERS.reduce((sum, ch) => sum + ch.stages.length * 3, 0);
  const isTeacherMode = Boolean(progress.teacherMode);

  const handleStartEdit = () => {
    setDraftName(progress.playerName);
    setIsEditingName(true);
  };

  const handleSaveName = (e: React.FormEvent) => {
    e.preventDefault();
    const updated = updatePlayerName(draftName);
    onProgressUpdated(updated);
    setIsEditingName(false);
  };

  const handleCancelEdit = () => {
    setDraftName(progress.playerName);
    setIsEditingName(false);
  };

  const handleReset = () => {
    if (
      !window.confirm(
        'ต้องการรีเซ็ตความคืบหน้าทั้งหมดหรือไม่? ดาวและคะแนนของทุกด่านจะถูกล้าง'
      )
    ) {
      return;
    }
    const fresh = resetProgress();
    setDraftName(fresh.playerName);
    setIsEditingName(false);
    onProgressUpdated(fresh);
  };

  return (
    <div className="mx-auto w-full max-w-5xl space-y-8 px-4 py-6 sm:py-10">
      {/* Header */}
      <header className="rounded-3xl border border-slate-800 bg-slate-900/90 p-5 shadow-2xl sm:p-7">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-sky-500/30 bg-sky-500/10 px-3 py-1 text-xs font-semibold text-sky-300">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              ผจญภัยคณิตศาสตร์ มัธยมศึกษาปีที่ 1
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-white sm:text-4xl">
              Math Quest ม.1 เทอม 2
            </h1>
            <p className="text-sm text-slate-400 sm:text-base">
              พิชิต 4 อาณาจักรคณิตศาสตร์ สะสมดาวให้ครบทั้ง 48 ดวง!
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Player Name */}
            <div className="rounded-2xl border border-slate-800 bg-slate-950/80 px-3.5 py-2.5">
              {isEditingName ? (
                <form
                  onSubmit={handleSaveName}
                  className="flex items-center gap-2"
                >
                  <User
                    className="h-4 w-4 shrink-0 text-sky-400"
                    aria-hidden="true"
                  />
                  <input
                    type="text"
                    value={draftName}
                    onChange={(e) => setDraftName(e.target.value)}
                    maxLength={24}
                    aria-label="ชื่อผู้เล่น"
                    autoFocus
                    className="w-32 rounded-lg border border-slate-700 bg-slate-900 px-2 py-1 text-sm text-white focus:border-sky-400 focus:outline-none sm:w-40"
                  />
                  <button
                    type="submit"
                    aria-label="บันทึกชื่อ"
                    className="rounded-lg bg-emerald-500/20 p-1.5 text-emerald-300 transition hover:bg-emerald-500/30"
                  >
                    <Check className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={handleCancelEdit}
                    aria-label="ยกเลิก"
                    className="rounded-lg bg-slate-800 p-1.5 text-slate-400 transition hover:text-slate-200"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </form>
              ) : (
                <div className="flex items-center gap-2.5">
                  <User
                    className="h-4 w-4 shrink-0 text-sky-400"
                    aria-hidden="true"
                  />
                  <span className="text-sm font-semibold text-slate-100">
                    {progress.playerName}
                  </span>
                  <button
                    type="button"
                    onClick={handleStartEdit}
                    aria-label="แก้ไขชื่อผู้เล่น"
                    className="rounded-lg p-1 text-slate-400 transition hover:bg-slate-800 hover:text-sky-300 focus:outline-none focus:ring-2 focus:ring-sky-400"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}
            </div>

            {/* Total Stars */}
            <div className="inline-flex items-center gap-2 rounded-2xl border border-amber-500/30 bg-amber-500/10 px-4 py-2.5 text-sm font-bold text-amber-300">
              <Star
                className="h-4 w-4 fill-amber-400 text-amber-400"
                aria-hidden="true"
              />
              <span className="tabular-nums">
                {totalStars} / {maxTotalStars} ดาว
              </span>
            </div>

            {/* Teacher Mode Toggle */}
            <button
              type="button"
              onClick={() => onProgressUpdated(setTeacherMode(!isTeacherMode))}
              className={`inline-flex items-center gap-1.5 rounded-2xl border px-3.5 py-2.5 text-sm font-semibold transition focus:outline-none focus:ring-2 focus:ring-sky-400 ${
                isTeacherMode
                  ? 'border-violet-400/50 bg-violet-500/20 text-violet-200 hover:bg-violet-500/30'
                  : 'border-slate-700 bg-slate-950/80 text-slate-300 hover:border-slate-500 hover:text-white'
              }`}
            >
              <GraduationCap className="h-4 w-4" aria-hidden="true" />
              {isTeacherMode ? 'โหมดผู้สอน: เปิด' : 'โหมดผู้เรียน'}
            </button>

            {/* Reset Progress */}
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 rounded-2xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-sm font-semibold text-rose-300 transition hover:border-rose-400/50 hover:bg-rose-500/20 focus:outline-none focus:ring-2 focus:ring-rose-400"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              รีเซ็ต
            </button>
          </div>
        </div>
      </header>

      {/* 4 Chapters Grid */}
      <section
        aria-label="อาณาจักรทั้ง 4 บทเรียน"
        className="grid grid-cols-1 gap-5 md:grid-cols-2"
      >
        {CHAPTERS.map((chapter) => {
          const chapterStars = chapter.stages.reduce(
            (sum, stage) => sum + (progress.stages[stage.id]?.stars ?? 0),
            0
          );
          const completedStages = chapter.stages.filter(
            (stage) => progress.stages[stage.id]?.completed
          ).length;
          const totalStages = chapter.stages.length;
          const maxChapterStars = totalStages * 3;
          const progressPct = Math.round(
            (chapterStars / maxChapterStars) * 100
          );

          return (
            <article
              key={chapter.id}
              className="flex flex-col justify-between rounded-3xl border border-slate-800 bg-slate-900/90 p-6 shadow-xl transition hover:border-slate-700"
            >
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-3.5">
                    <span
                      className="inline-flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl text-2xl shadow-inner"
                      style={{
                        backgroundColor: `${chapter.themeColor}22`,
                        border: `1px solid ${chapter.themeColor}55`,
                      }}
                      aria-hidden="true"
                    >
                      {chapter.badgeIcon}
                    </span>
                    <div>
                      <span
                        className="text-xs font-bold uppercase tracking-wider"
                        style={{ color: chapter.themeColor }}
                      >
                        อาณาจักรที่ {chapter.order}
                      </span>
                      <h2 className="text-lg font-bold text-white sm:text-xl">
                        {chapter.shortTitle}
                      </h2>
                    </div>
                  </div>

                  <span className="inline-flex items-center gap-1 rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1 text-xs font-bold text-amber-300 tabular-nums">
                    <Star
                      className="h-3.5 w-3.5 fill-amber-400 text-amber-400"
                      aria-hidden="true"
                    />
                    {chapterStars} / {maxChapterStars}
                  </span>
                </div>

                <p className="text-sm leading-relaxed text-slate-300">
                  {chapter.description}
                </p>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-medium text-slate-400">
                    <span>
                      ผ่านแล้ว {completedStages} / {totalStages} ด่าน
                    </span>
                    <span className="tabular-nums">{progressPct}%</span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-800">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{
                        width: `${progressPct}%`,
                        backgroundColor: chapter.themeColor,
                      }}
                    />
                  </div>
                </div>
              </div>

              <div className="mt-6">
                <button
                  type="button"
                  onClick={() => onSelectChapter(chapter.id)}
                  className="flex w-full items-center justify-center gap-2 rounded-2xl bg-slate-800 px-5 py-3 text-sm font-bold text-white transition hover:brightness-110 focus:outline-none focus:ring-2 focus:ring-sky-400"
                  style={{
                    backgroundColor: chapter.themeColor,
                    color: '#020617',
                  }}
                >
                  เข้าสู่บทเรียน
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </article>
          );
        })}
      </section>
    </div>
  );
};
