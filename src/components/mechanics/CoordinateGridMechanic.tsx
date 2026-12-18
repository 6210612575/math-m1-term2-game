import React, { useEffect, useId, useState } from 'react';
import { CheckCircle2, Crosshair, RotateCcw } from 'lucide-react';
import type { Question } from '../../types/game';
import { evaluateCoordinateAnswer } from '../../engine/scoring';

export interface CoordinateGridMechanicProps {
  question: Question;
  disabled: boolean;
  onAnswer: (isCorrect: boolean) => void;
}

interface Point {
  x: number;
  y: number;
}

export const CoordinateGridMechanic: React.FC<CoordinateGridMechanicProps> = ({
  question,
  disabled,
  onAnswer,
}) => {
  const [selectedPoints, setSelectedPoints] = useState<Point[]>([]);
  const clipId = useId();

  useEffect(() => {
    setSelectedPoints([]);
  }, [question.id]);

  const data = question.coordinateData;
  if (!data) {
    return (
      <div className="rounded-2xl border border-rose-500/40 bg-rose-500/10 p-4 text-sm text-rose-200">
        ไม่พบข้อมูลกระดานพิกัดสำหรับคำถามนี้
      </div>
    );
  }

  const { min, max, mode, targets, hintEquation } = data;
  const span = Math.max(1, max - min);
  const svgSize = 360;
  const padding = 32;
  const plotSize = svgSize - padding * 2;

  const toSvgX = (x: number) => padding + ((x - min) / span) * plotSize;
  const toSvgY = (y: number) => padding + ((max - y) / span) * plotSize;

  const ticks: number[] = [];
  for (let v = min; v <= max; v += 1) {
    ticks.push(v);
  }

  const togglePoint = (x: number, y: number) => {
    if (disabled) return;
    setSelectedPoints((prev) => {
      const exists = prev.some((p) => p.x === x && p.y === y);
      if (exists) {
        return prev.filter((p) => !(p.x === x && p.y === y));
      }
      if (mode === 'plot-point' && targets.length <= 1) {
        return [{ x, y }];
      }
      if (mode === 'plot-line' && prev.length >= 2) {
        return [prev[1], { x, y }];
      }
      return [...prev, { x, y }];
    });
  };

  const handleSubmit = () => {
    if (disabled) return;

    if (mode === 'plot-point') {
      const isCorrect = evaluateCoordinateAnswer(selectedPoints, targets);
      onAnswer(isCorrect);
      return;
    }

    // plot-line: require 2 distinct points, both collinear with targets[0..1]
    if (selectedPoints.length !== 2 || targets.length < 2) {
      onAnswer(false);
      return;
    }
    const [p1, p2] = selectedPoints;
    if (p1.x === p2.x && p1.y === p2.y) {
      onAnswer(false);
      return;
    }
    const [t1, t2] = targets;
    const isCollinear = (p: Point) =>
      (t2.y - t1.y) * (p.x - t1.x) === (t2.x - t1.x) * (p.y - t1.y);

    onAnswer(isCollinear(p1) && isCollinear(p2));
  };

  const canSubmit =
    !disabled &&
    (mode === 'plot-line'
      ? selectedPoints.length === 2
      : selectedPoints.length > 0);

  const axisXPos = min <= 0 && max >= 0 ? toSvgY(0) : toSvgY(min);
  const axisYPos = min <= 0 && max >= 0 ? toSvgX(0) : toSvgX(min);

  let extendedLine: { x1: number; y1: number; x2: number; y2: number } | null =
    null;
  if (mode === 'plot-line' && selectedPoints.length === 2) {
    const [p1, p2] = selectedPoints;
    const dx = p2.x - p1.x;
    const dy = p2.y - p1.y;
    if (dx !== 0 || dy !== 0) {
      const k = span * 2;
      extendedLine = {
        x1: toSvgX(p1.x - dx * k),
        y1: toSvgY(p1.y - dy * k),
        x2: toSvgX(p1.x + dx * k),
        y2: toSvgY(p1.y + dy * k),
      };
    }
  }

  return (
    <div className="space-y-4">
      {/* Header / Equation Hint */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-slate-700/80 bg-slate-900/70 px-4 py-2.5 text-xs">
        <span className="inline-flex items-center gap-1.5 font-medium text-slate-300">
          <Crosshair className="h-4 w-4 text-sky-400" aria-hidden="true" />
          {mode === 'plot-line'
            ? 'คลิกเลือก 2 จุดบนระนาบเพื่อวาดเส้นตรง'
            : 'คลิกที่จุดตัดตารางเพื่อลงจุดพิกัด'}
        </span>
        {hintEquation && (
          <span className="rounded-lg bg-sky-500/20 px-2.5 py-1 font-mono text-sm font-bold text-sky-300">
            {hintEquation}
          </span>
        )}
      </div>

      {/* SVG Coordinate Grid */}
      <div className="flex justify-center rounded-2xl border border-slate-700/80 bg-slate-900/70 p-3">
        <svg
          viewBox={`0 0 ${svgSize} ${svgSize}`}
          className="w-full max-w-[360px] select-none touch-manipulation"
          role="img"
          aria-label={`ระนาบพิกัดฉากจาก ${min} ถึง ${max}`}
        >
          <defs>
            <clipPath id={clipId}>
              <rect
                x={padding}
                y={padding}
                width={plotSize}
                height={plotSize}
              />
            </clipPath>
          </defs>

          {/* Grid lines */}
          {ticks.map((v) => {
            const x = toSvgX(v);
            const y = toSvgY(v);
            const isZero = v === 0;
            return (
              <g key={`grid-${v}`}>
                <line
                  x1={x}
                  y1={padding}
                  x2={x}
                  y2={svgSize - padding}
                  stroke={isZero ? '#94a3b8' : '#1e293b'}
                  strokeWidth={isZero ? 2 : 1}
                />
                <line
                  x1={padding}
                  y1={y}
                  x2={svgSize - padding}
                  y2={y}
                  stroke={isZero ? '#94a3b8' : '#1e293b'}
                  strokeWidth={isZero ? 2 : 1}
                />
              </g>
            );
          })}

          {/* Axis Labels */}
          <text
            x={svgSize - padding + 12}
            y={axisXPos + 4}
            fill="#cbd5e1"
            fontSize="12"
            fontWeight="700"
          >
            X
          </text>
          <text
            x={axisYPos - 4}
            y={padding - 12}
            fill="#cbd5e1"
            fontSize="12"
            fontWeight="700"
          >
            Y
          </text>

          {/* Tick Numbers */}
          {ticks.map((v) => {
            if (v === 0) return null;
            const x = toSvgX(v);
            const y = toSvgY(v);
            return (
              <g key={`tick-${v}`}>
                <text
                  x={x}
                  y={axisXPos + 14}
                  textAnchor="middle"
                  fill="#64748b"
                  fontSize="10"
                >
                  {v}
                </text>
                <text
                  x={axisYPos - 10}
                  y={y + 3}
                  textAnchor="end"
                  fill="#64748b"
                  fontSize="10"
                >
                  {v}
                </text>
              </g>
            );
          })}

          {/* Origin 0 label */}
          {min <= 0 && max >= 0 && (
            <text
              x={axisYPos - 8}
              y={axisXPos + 13}
              textAnchor="end"
              fill="#94a3b8"
              fontSize="10"
              fontWeight="600"
            >
              0
            </text>
          )}

          {/* Drawn line in plot-line mode */}
          {extendedLine && (
            <line
              x1={extendedLine.x1}
              y1={extendedLine.y1}
              x2={extendedLine.x2}
              y2={extendedLine.y2}
              stroke="#38bdf8"
              strokeWidth="2.5"
              clipPath={`url(#${clipId})`}
            />
          )}

          {/* Clickable Grid Intersections */}
          {ticks.map((xVal) =>
            ticks.map((yVal) => {
              const cx = toSvgX(xVal);
              const cy = toSvgY(yVal);
              const isSelected = selectedPoints.some(
                (p) => p.x === xVal && p.y === yVal
              );
              return (
                <g key={`pt-${xVal}-${yVal}`}>
                  <circle
                    cx={cx}
                    cy={cy}
                    r={11}
                    fill="transparent"
                    className={disabled ? 'cursor-not-allowed' : 'cursor-pointer'}
                    onClick={() => togglePoint(xVal, yVal)}
                    role="button"
                    tabIndex={disabled ? -1 : 0}
                    aria-label={`พิกัด (${xVal}, ${yVal})`}
                    aria-pressed={isSelected}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        togglePoint(xVal, yVal);
                      }
                    }}
                  />
                  {isSelected ? (
                    <circle
                      cx={cx}
                      cy={cy}
                      r={6}
                      fill="#38bdf8"
                      stroke="#0f172a"
                      strokeWidth="2"
                      className="pointer-events-none"
                    />
                  ) : (
                    <circle
                      cx={cx}
                      cy={cy}
                      r={2}
                      fill="#334155"
                      className="pointer-events-none"
                    />
                  )}
                </g>
              );
            })
          )}
        </svg>
      </div>

      {/* Selected Points Badges + Clear Button */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-slate-800 bg-slate-900/60 px-4 py-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-slate-400">จุดที่เลือก:</span>
          {selectedPoints.length === 0 ? (
            <span className="text-xs text-slate-500">ยังไม่ได้เลือกจุด</span>
          ) : (
            selectedPoints.map((pt) => (
              <span
                key={`badge-${pt.x}-${pt.y}`}
                className="rounded-lg bg-sky-500/20 px-2.5 py-1 font-mono text-xs font-bold text-sky-300"
              >
                ({pt.x}, {pt.y})
              </span>
            ))
          )}
        </div>

        <button
          type="button"
          disabled={disabled || selectedPoints.length === 0}
          onClick={() => setSelectedPoints([])}
          className="inline-flex items-center gap-1 rounded-xl border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-semibold text-slate-200 transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          ล้างจุด
        </button>
      </div>

      {/* Submit Button */}
      <button
        type="button"
        disabled={!canSubmit}
        onClick={handleSubmit}
        className="flex w-full items-center justify-center gap-2 rounded-2xl bg-sky-500 py-3.5 text-base font-bold text-slate-950 transition hover:bg-sky-400 disabled:cursor-not-allowed disabled:opacity-40 focus:outline-none focus:ring-2 focus:ring-sky-300"
      >
        <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
        ยืนยันพิกัด
      </button>
    </div>
  );
};
