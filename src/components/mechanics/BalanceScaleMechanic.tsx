import React, { useEffect, useState } from 'react';
import { CheckCircle2, Scale } from 'lucide-react';
import type { Question } from '../../types/game';
import { evaluateBalanceScale } from '../../engine/scoring';

export interface BalanceScaleMechanicProps {
  question: Question;
  disabled: boolean;
  onAnswer: (isCorrect: boolean) => void;
}

export const BalanceScaleMechanic: React.FC<BalanceScaleMechanicProps> = ({
  question,
  disabled,
  onAnswer,
}) => {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  useEffect(() => {
    setSelectedIndex(null);
  }, [question.id]);

  const data = question.balanceData;
  if (!data) {
    return (
      <div className="rounded-2xl border border-rose-500/40 bg-rose-500/10 p-4 text-sm text-rose-200">
        ไม่พบข้อมูลตาชั่งสมดุลสำหรับคำถามนี้
      </div>
    );
  }

  const selectedOption =
    selectedIndex !== null ? data.options[selectedIndex] ?? null : null;
  const rightTotal = data.rightBaseValue + (selectedOption?.value ?? 0);
  const diff = rightTotal - data.leftValue;
  const isBalanced = Math.abs(diff) < 0.001;

  // Positive diff (right heavier) tilts beam clockwise (+deg); negative tilts counter-clockwise (-deg).
  const tiltAngle = isBalanced
    ? 0
    : Math.max(-14, Math.min(14, diff * 1.4));

  const rightPanLabel = selectedOption
    ? `${data.rightBaseLabel} + ${selectedOption.label}`
    : `${data.rightBaseLabel} + ?`;

  const handleSubmit = () => {
    if (disabled || !selectedOption) return;
    const isCorrect = evaluateBalanceScale(
      data.leftValue,
      data.rightBaseValue,
      selectedOption.value
    );
    onAnswer(isCorrect);
  };

  return (
    <div className="space-y-5">
      {/* SVG Balance Scale */}
      <div className="rounded-2xl border border-slate-700/80 bg-slate-900/70 p-4">
        <div className="mb-2 flex items-center justify-between text-xs font-medium text-slate-400">
          <span className="inline-flex items-center gap-1.5">
            <Scale className="h-4 w-4 text-sky-400" aria-hidden="true" />
            ตาชั่งสมดุลสมการ
          </span>
          <span
            className={`rounded-full px-2.5 py-0.5 font-semibold ${
              selectedOption === null
                ? 'bg-slate-800 text-slate-300'
                : isBalanced
                  ? 'bg-emerald-500/20 text-emerald-300'
                  : 'bg-amber-500/20 text-amber-300'
            }`}
          >
            {selectedOption === null
              ? 'เลือกคำตอบด้านล่างเพื่อวางบนจานขวา'
              : isBalanced
                ? 'คานสมดุลแล้ว'
                : diff > 0
                  ? 'ฝั่งขวาหนักกว่า'
                  : 'ฝั่งซ้ายหนักกว่า'}
          </span>
        </div>

        <svg
          viewBox="0 0 400 210"
          className="mx-auto h-48 w-full max-w-md select-none"
          role="img"
          aria-label={`ตาชั่งสมดุล ฝั่งซ้าย ${data.leftLabel} ฝั่งขวา ${rightPanLabel}`}
        >
          {/* Base & Pillar */}
          <rect x="135" y="186" width="130" height="12" rx="6" fill="#334155" />
          <rect x="165" y="176" width="70" height="10" rx="4" fill="#475569" />
          <rect x="194" y="60" width="12" height="118" rx="4" fill="#64748b" />

          {/* Rotating Beam + Hanging Pans */}
          <g
            style={{
              transform: `rotate(${tiltAngle}deg)`,
              transformOrigin: '200px 60px',
              transition: 'transform 420ms cubic-bezier(0.34, 1.56, 0.64, 1)',
            }}
          >
            {/* Beam */}
            <rect x="58" y="55" width="284" height="10" rx="5" fill="#94a3b8" />
            <circle cx="72" cy="60" r="5" fill="#38bdf8" />
            <circle cx="328" cy="60" r="5" fill="#38bdf8" />

            {/* Left Pan (counter-rotated to stay level) */}
            <g
              style={{
                transform: `rotate(${-tiltAngle}deg)`,
                transformOrigin: '72px 60px',
                transition: 'transform 420ms cubic-bezier(0.34, 1.56, 0.64, 1)',
              }}
            >
              <line x1="72" y1="60" x2="36" y2="124" stroke="#64748b" strokeWidth="2" />
              <line x1="72" y1="60" x2="108" y2="124" stroke="#64748b" strokeWidth="2" />
              <path
                d="M 26 124 Q 72 142 118 124 Z"
                fill="#1e293b"
                stroke="#38bdf8"
                strokeWidth="2.5"
              />
              <rect
                x="34"
                y="94"
                width="76"
                height="28"
                rx="8"
                fill="#0f172a"
                stroke="#38bdf8"
                strokeWidth="1.5"
              />
              <text
                x="72"
                y="113"
                textAnchor="middle"
                fill="#e0f2fe"
                fontSize="14"
                fontWeight="700"
              >
                {data.leftLabel}
              </text>
            </g>

            {/* Right Pan (counter-rotated to stay level) */}
            <g
              style={{
                transform: `rotate(${-tiltAngle}deg)`,
                transformOrigin: '328px 60px',
                transition: 'transform 420ms cubic-bezier(0.34, 1.56, 0.64, 1)',
              }}
            >
              <line x1="328" y1="60" x2="292" y2="124" stroke="#64748b" strokeWidth="2" />
              <line x1="328" y1="60" x2="364" y2="124" stroke="#64748b" strokeWidth="2" />
              <path
                d="M 282 124 Q 328 142 374 124 Z"
                fill="#1e293b"
                stroke={selectedOption ? '#34d399' : '#fbbf24'}
                strokeWidth="2.5"
              />
              <rect
                x="278"
                y="94"
                width="100"
                height="28"
                rx="8"
                fill="#0f172a"
                stroke={selectedOption ? '#34d399' : '#fbbf24'}
                strokeWidth="1.5"
              />
              <text
                x="328"
                y="113"
                textAnchor="middle"
                fill="#fef3c7"
                fontSize="13"
                fontWeight="700"
              >
                {rightPanLabel}
              </text>
            </g>
          </g>

          {/* Fulcrum Pivot */}
          <polygon points="200,46 188,68 212,68" fill="#38bdf8" />
          <circle cx="200" cy="60" r="4" fill="#0f172a" />
        </svg>
      </div>

      {/* Option Cards */}
      <div
        className="grid grid-cols-2 gap-3 sm:grid-cols-4"
        role="group"
        aria-label="ตัวเลือกค่าสำหรับวางบนตาชั่ง"
      >
        {data.options.map((option, index) => {
          const isSelected = selectedIndex === index;
          return (
            <button
              key={`${question.id}-bal-${index}`}
              type="button"
              disabled={disabled}
              onClick={() => setSelectedIndex(index)}
              className={`rounded-2xl border px-3 py-3 text-center text-base font-bold transition active:scale-[0.98] disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-sky-400 ${
                isSelected
                  ? 'border-sky-400 bg-sky-500/20 text-sky-100 shadow-sm shadow-sky-500/20'
                  : 'border-slate-700 bg-slate-800/90 text-slate-100 hover:border-sky-400/70 hover:bg-slate-800'
              }`}
            >
              {option.label}
            </button>
          );
        })}
      </div>

      {/* Submit Button */}
      <button
        type="button"
        disabled={disabled || selectedOption === null}
        onClick={handleSubmit}
        className="flex w-full items-center justify-center gap-2 rounded-2xl bg-sky-500 py-3.5 text-base font-bold text-slate-950 transition hover:bg-sky-400 disabled:cursor-not-allowed disabled:opacity-40 focus:outline-none focus:ring-2 focus:ring-sky-300"
      >
        <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
        ตรวจสอบสมดุล
      </button>
    </div>
  );
};
