import React, { useEffect, useRef, useState } from 'react';
import { Send } from 'lucide-react';
import type { Question } from '../../types/game';
import { evaluateNumericAnswer } from '../../engine/scoring';

export interface NumericInputMechanicProps {
  question: Question;
  disabled: boolean;
  onAnswer: (isCorrect: boolean) => void;
}

export const NumericInputMechanic: React.FC<NumericInputMechanicProps> = ({
  question,
  disabled,
  onAnswer,
}) => {
  const [value, setValue] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setValue('');
    inputRef.current?.focus();
  }, [question.id]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (disabled || !value.trim()) return;
    const ok = evaluateNumericAnswer(
      value,
      question.numericAnswer ?? 0,
      question.tolerance ?? 0.01
    );
    onAnswer(ok);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-1.5">
        <div className="flex items-center gap-3">
          <input
            ref={inputRef}
            type="text"
            inputMode="decimal"
            value={value}
            disabled={disabled}
            onChange={(e) => setValue(e.target.value)}
            placeholder="พิมพ์คำตอบ (เช่น 12, -3, 3/4)"
            aria-label="คำตอบตัวเลข"
            className="flex-1 rounded-2xl border border-slate-600 bg-slate-800 px-4 py-3.5 text-lg font-medium text-white placeholder:text-slate-400 focus:border-sky-400 focus:outline-none focus:ring-2 focus:ring-sky-400/30 disabled:cursor-not-allowed disabled:opacity-60"
            autoFocus
          />
          {question.unit && (
            <span className="shrink-0 rounded-xl border border-slate-700 bg-slate-800/80 px-3.5 py-3 text-base font-medium text-slate-200">
              {question.unit}
            </span>
          )}
        </div>
        <p className="text-xs text-slate-400">
          รองรับจำนวนเต็ม ทศนิยม ค่าลบ และเศษส่วน (เช่น 3/4)
        </p>
      </div>

      <button
        type="submit"
        disabled={disabled || !value.trim()}
        className="flex w-full items-center justify-center gap-2 rounded-2xl bg-sky-500 py-3.5 text-base font-bold text-slate-950 transition hover:bg-sky-400 disabled:cursor-not-allowed disabled:opacity-40 focus:outline-none focus:ring-2 focus:ring-sky-300"
      >
        <Send className="h-4 w-4" aria-hidden="true" />
        ส่งคำตอบ
      </button>
    </form>
  );
};
