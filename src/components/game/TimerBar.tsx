import React from 'react';
import { Clock } from 'lucide-react';

export interface TimerBarProps {
  timeLeft: number;
  totalTime: number;
}

export const TimerBar: React.FC<TimerBarProps> = ({ timeLeft, totalTime }) => {
  const safeTimeLeft = Math.max(0, timeLeft);
  const pct = totalTime > 0 ? Math.max(0, Math.min(100, (safeTimeLeft / totalTime) * 100)) : 0;
  const colorClass =
    pct > 50 ? 'bg-emerald-500' : pct > 20 ? 'bg-amber-400' : 'bg-rose-500 animate-pulse';

  return (
    <div className="w-full space-y-1.5">
      <div className="flex items-center justify-between text-sm font-semibold">
        <span className="flex items-center gap-1.5 text-slate-200">
          <Clock className="h-4 w-4 text-amber-400" aria-hidden="true" />
          เวลาที่เหลือ
        </span>
        <span
          className={pct <= 20 ? 'font-bold text-rose-400 tabular-nums' : 'text-slate-100 tabular-nums'}
        >
          {safeTimeLeft} วินาที
        </span>
      </div>
      <div
        role="progressbar"
        aria-label="เวลาที่เหลือ"
        aria-valuemin={0}
        aria-valuemax={Math.max(0, totalTime)}
        aria-valuenow={safeTimeLeft}
        className="h-3 w-full overflow-hidden rounded-full border border-slate-700 bg-slate-800"
      >
        <div
          className={`h-full transition-all duration-300 ${colorClass}`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
};
