import React, { useEffect, useState } from 'react';
import { Check, X } from 'lucide-react';
import type { Question } from '../../types/game';
import { MathText } from '../common/MathText';

export interface ChoiceMechanicProps {
  question: Question;
  disabled: boolean;
  highlightVariables?: boolean;
  onAnswer: (isCorrect: boolean) => void;
}

const CHOICE_LABELS = ['ก', 'ข', 'ค', 'ง', 'จ', 'ฉ'];

export const ChoiceMechanic: React.FC<ChoiceMechanicProps> = ({
  question,
  disabled,
  highlightVariables = false,
  onAnswer,
}) => {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  useEffect(() => {
    setSelectedIndex(null);
  }, [question.id]);

  const options = question.options ?? [];

  const handleSelect = (index: number) => {
    if (disabled) return;
    setSelectedIndex(index);
    const isCorrect = index === question.correctIndex;
    onAnswer(isCorrect);
  };

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2" role="group" aria-label="ตัวเลือกคำตอบ">
      {options.map((option, index) => {
        const isSelected = selectedIndex === index;
        const isCorrectOption = index === question.correctIndex;
        const showFeedback = disabled && selectedIndex !== null;

        let cardStyle =
          'border-slate-700 bg-slate-800/90 text-slate-100 hover:border-sky-400 hover:bg-slate-800';
        let badgeStyle = 'bg-slate-700 text-slate-200';

        if (showFeedback) {
          if (isCorrectOption) {
            cardStyle = 'border-emerald-500 bg-emerald-500/15 text-emerald-100';
            badgeStyle = 'bg-emerald-500 text-slate-950';
          } else if (isSelected) {
            cardStyle = 'border-rose-500 bg-rose-500/15 text-rose-100';
            badgeStyle = 'bg-rose-500 text-white';
          } else {
            cardStyle = 'border-slate-800 bg-slate-900/60 text-slate-400 opacity-60';
          }
        }

        const label = CHOICE_LABELS[index] ?? String(index + 1);

        return (
          <button
            key={`${question.id}-opt-${index}`}
            type="button"
            disabled={disabled}
            onClick={() => handleSelect(index)}
            className={`group flex items-center justify-between gap-3 rounded-2xl border px-4 py-4 text-left transition active:scale-[0.99] disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-sky-400 sm:px-5 sm:py-4 ${cardStyle}`}
          >
            <span className="flex items-center gap-3.5">
              <span
                className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-base font-bold transition ${badgeStyle}`}
              >
                {label}
              </span>
              <span className="text-lg font-semibold leading-snug sm:text-xl">
                <MathText text={option} highlightVariables={highlightVariables} />
              </span>
            </span>

            {showFeedback && isCorrectOption && (
              <Check className="h-5 w-5 shrink-0 text-emerald-400" aria-hidden="true" />
            )}
            {showFeedback && isSelected && !isCorrectOption && (
              <X className="h-5 w-5 shrink-0 text-rose-400" aria-hidden="true" />
            )}
          </button>
        );
      })}
    </div>
  );
};
