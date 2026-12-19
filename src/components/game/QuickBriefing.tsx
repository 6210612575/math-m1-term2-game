import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Clock,
  Hash,
  Lightbulb,
  Play,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
  Swords,
} from 'lucide-react';
import type { BriefingCard } from '../../types/game';
import { MathText } from '../common/MathText';

export interface QuickBriefingProps {
  stageTitle: string;
  isBoss: boolean;
  bossName?: string;
  timeLimitSec: number;
  questionCount?: number;
  unlimitedQuestions?: boolean;
  defaultTimeLimitSec?: number;
  defaultQuestionCount?: number;
  hasCustomSettings?: boolean;
  highlightVariables?: boolean;
  briefing: BriefingCard;
  onUpdateSettings?: (timeLimitSec: number, questionCount: number, unlimitedQuestions: boolean) => void;
  onResetSettings?: () => void;
  onStart: () => void;
  onBack: () => void;
}

export const QuickBriefing: React.FC<QuickBriefingProps> = ({
  stageTitle,
  isBoss,
  bossName,
  timeLimitSec,
  questionCount = 5,
  unlimitedQuestions = false,
  defaultTimeLimitSec,
  defaultQuestionCount,
  hasCustomSettings = false,
  highlightVariables = false,
  briefing,
  onUpdateSettings,
  onResetSettings,
  onStart,
  onBack,
}) => {
  const [showSettings, setShowSettings] = useState(false);
  const [draftTime, setDraftTime] = useState(String(timeLimitSec));
  const [draftCount, setDraftCount] = useState(String(questionCount));
  const [draftUnlimited, setDraftUnlimited] = useState(unlimitedQuestions);

  useEffect(() => {
    setDraftTime(String(timeLimitSec));
    setDraftCount(String(questionCount));
    setDraftUnlimited(unlimitedQuestions);
  }, [timeLimitSec, questionCount, unlimitedQuestions]);

  const handleApplySettings = (e: React.FormEvent) => {
    e.preventDefault();
    if (!onUpdateSettings) return;
    const parsedTime = Number(draftTime);
    const parsedCount = Number(draftCount);
    const nextTime = Number.isFinite(parsedTime)
      ? Math.max(5, Math.min(300, Math.round(parsedTime)))
      : timeLimitSec;
    const nextCount = Number.isFinite(parsedCount)
      ? Math.max(1, Math.round(parsedCount))
      : questionCount;
    onUpdateSettings(nextTime, nextCount, draftUnlimited);
    setShowSettings(false);
  };
  return (
    <div className="mx-auto w-full max-w-2xl space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2 text-sm font-medium text-slate-200 transition hover:border-slate-500 hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-400"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          กลับหน้าบทเรียน
        </button>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center gap-2 rounded-full border border-amber-500/30 bg-amber-500/10 px-3.5 py-1.5 text-sm font-semibold text-amber-300 tabular-nums">
            <Clock className="h-4 w-4" aria-hidden="true" />
            <span>{timeLimitSec} วิ/ข้อ</span>
            <span className="text-amber-500/50">•</span>
            <Hash className="h-4 w-4" aria-hidden="true" />
            <span>{unlimitedQuestions ? 'ไม่จำกัดข้อ (∞)' : `${questionCount} ข้อ`}</span>
          </div>
          {onUpdateSettings && (
            <button
              type="button"
              onClick={() => setShowSettings((prev) => !prev)}
              className="inline-flex items-center gap-1.5 rounded-full border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-200 transition hover:border-sky-400 hover:text-sky-300"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
              ตั้งค่าเวลา/จำนวนข้อ
            </button>
          )}
        </div>
      </div>

      {showSettings && onUpdateSettings && (
        <form
          onSubmit={handleApplySettings}
          className="rounded-2xl border border-sky-500/30 bg-slate-900/95 p-4 shadow-xl space-y-3"
        >
          <div className="flex items-center justify-between">
            <span className="text-sm font-bold text-sky-300">
              ปรับแต่งด่านนี้ (สุ่มโจทย์ใหม่ทุกครั้งที่เล่น)
            </span>
            {hasCustomSettings && onResetSettings && (
              <button
                type="button"
                onClick={() => {
                  onResetSettings();
                  setShowSettings(false);
                }}
                className="inline-flex items-center gap-1 text-xs font-semibold text-slate-400 hover:text-amber-300"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                คืนค่าเริ่มต้น ({defaultTimeLimitSec ?? timeLimitSec} วิ/ข้อ / {defaultQuestionCount ?? questionCount} ข้อ)
              </button>
            )}
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="space-y-1 text-xs font-medium text-slate-300">
              <span>เวลาต่อข้อ (วินาที: 5–300)</span>
              <input
                type="number"
                min={5}
                max={300}
                value={draftTime}
                onChange={(e) => setDraftTime(e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm font-semibold text-white focus:border-sky-400 focus:outline-none"
              />
            </label>
            <label className="space-y-1 text-xs font-medium text-slate-300">
              <span>จำนวนข้อที่สุ่ม (1 ข้อขึ้นไป)</span>
              <input
                type="number"
                min={1}
                disabled={draftUnlimited}
                value={draftCount}
                onChange={(e) => setDraftCount(e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm font-semibold text-white disabled:opacity-40 focus:border-sky-400 focus:outline-none"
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
              onClick={() => setShowSettings(false)}
              className="rounded-xl border border-slate-700 px-3.5 py-1.5 text-xs font-semibold text-slate-300 hover:bg-slate-800"
            >
              ยกเลิก
            </button>
            <button
              type="submit"
              className="rounded-xl bg-sky-500 px-4 py-1.5 text-xs font-bold text-slate-950 hover:bg-sky-400"
            >
              บันทึกการตั้งค่า
            </button>
          </div>
        </form>
      )}

      <section className="rounded-3xl border border-slate-800 bg-slate-900/95 p-5 shadow-2xl sm:p-7">
        <div className="mb-5 space-y-2 border-b border-slate-800 pb-5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-500/15 px-3 py-1 text-xs font-semibold text-sky-300 ring-1 ring-sky-500/30">
              <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
              ทบทวนก่อนลุย
            </span>
            {isBoss && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-500/20 px-3 py-1 text-xs font-semibold text-rose-300 ring-1 ring-rose-500/40">
                <Swords className="h-3.5 w-3.5" aria-hidden="true" />
                ด่านบอส{bossName ? `: ${bossName}` : ''}
              </span>
            )}
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">{stageTitle}</h1>
          <p className="text-base font-medium text-sky-300">{briefing.title}</p>
        </div>

        <div className="space-y-5">
          {briefing.formula && (
            <div className="rounded-2xl border border-indigo-500/30 bg-indigo-950/50 p-4">
              <div className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-indigo-300">
                <Sparkles className="h-4 w-4 text-indigo-400" aria-hidden="true" />
                สูตร / หลักการสำคัญ
              </div>
              <p className="text-center text-lg font-bold text-white sm:text-xl">
                <MathText text={briefing.formula} highlightVariables={highlightVariables} />
              </p>
            </div>
          )}

          <div className="space-y-2.5">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-400">
              สรุปประเด็นสำคัญ
            </h2>
            <ul className="space-y-2.5">
              {briefing.points.map((point, index) => (
                <li
                  key={index}
                  className="flex items-start gap-3 rounded-xl border border-slate-800/80 bg-slate-950/60 px-3.5 py-2.5 text-sm leading-relaxed text-slate-200 sm:text-base"
                >
                  <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-sky-500/20 text-xs font-bold text-sky-300">
                    {index + 1}
                  </span>
                  <span>
                    <MathText text={point} highlightVariables={highlightVariables} />
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl border border-emerald-500/30 bg-emerald-950/30 p-4">
            <div className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-emerald-300">
              <Lightbulb className="h-4 w-4 text-emerald-400" aria-hidden="true" />
              ตัวอย่างประกอบ
            </div>
            <p className="text-sm leading-relaxed text-emerald-100 sm:text-base">
              <MathText text={briefing.example} highlightVariables={highlightVariables} />
            </p>
          </div>
        </div>

        <div className="mt-7">
          <button
            type="button"
            onClick={onStart}
            className="flex w-full items-center justify-center gap-2.5 rounded-2xl bg-gradient-to-r from-sky-500 to-emerald-500 px-6 py-4 text-lg font-bold text-slate-950 shadow-lg shadow-sky-500/20 transition hover:brightness-110 active:scale-[0.99] focus:outline-none focus:ring-2 focus:ring-sky-300"
          >
            <Play className="h-5 w-5 fill-current" aria-hidden="true" />
            พร้อมลุย! (เริ่มจับเวลา)
          </button>
        </div>
      </section>
    </div>
  );
};
