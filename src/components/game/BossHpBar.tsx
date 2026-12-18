import React from 'react';
import { Skull } from 'lucide-react';

export interface BossHpBarProps {
  bossName: string;
  currentHp: number;
  maxHp: number;
}

export const BossHpBar: React.FC<BossHpBarProps> = ({ bossName, currentHp, maxHp }) => {
  const safeMax = Math.max(1, maxHp);
  const safeCurrent = Math.max(0, Math.min(safeMax, currentHp));
  const pct = (safeCurrent / safeMax) * 100;

  return (
    <div className="w-full rounded-2xl border border-rose-500/40 bg-slate-900/90 p-3.5 shadow-lg shadow-rose-950/30">
      <div className="mb-2 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-rose-500/20 text-rose-400 ring-1 ring-rose-500/40">
            <Skull className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <span className="block text-[11px] font-semibold uppercase tracking-wider text-rose-400">
              BOSS BATTLE
            </span>
            <h3 className="text-sm font-bold text-slate-100 sm:text-base">{bossName}</h3>
          </div>
        </div>
        <div className="text-right">
          <span className="text-xs font-medium text-slate-400">พลังชีวิตบอส</span>
          <p className="text-sm font-bold text-rose-300 tabular-nums">
            {safeCurrent} / {maxHp} HP
          </p>
        </div>
      </div>

      <div
        role="progressbar"
        aria-label={`พลังชีวิตของ ${bossName}`}
        aria-valuemin={0}
        aria-valuemax={maxHp}
        aria-valuenow={safeCurrent}
        className="h-3.5 w-full overflow-hidden rounded-full border border-rose-900/60 bg-slate-950"
      >
        <div
          className="h-full rounded-full bg-gradient-to-r from-rose-600 via-red-500 to-amber-400 transition-all duration-300"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
};
