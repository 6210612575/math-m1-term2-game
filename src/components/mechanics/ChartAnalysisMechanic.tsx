import React, { useEffect, useState } from 'react';
import { BarChart3, Check, Send, X } from 'lucide-react';
import type { ChartDataPoint, Question } from '../../types/game';
import { evaluateNumericAnswer } from '../../engine/scoring';

export interface ChartAnalysisMechanicProps {
  question: Question;
  disabled: boolean;
  onAnswer: (isCorrect: boolean) => void;
}

const DEFAULT_COLORS = [
  '#38bdf8',
  '#818cf8',
  '#34d399',
  '#fbbf24',
  '#f472b6',
  '#a78bfa',
];

const CHOICE_LABELS = ['ก', 'ข', 'ค', 'ง', 'จ', 'ฉ'];

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
}

function describePieSlice(
  cx: number,
  cy: number,
  r: number,
  startAngle: number,
  endAngle: number
): string {
  const start = polarToCartesian(cx, cy, r, endAngle);
  const end = polarToCartesian(cx, cy, r, startAngle);
  const largeArc = endAngle - startAngle <= 180 ? '0' : '1';
  return [
    'M',
    cx,
    cy,
    'L',
    start.x,
    start.y,
    'A',
    r,
    r,
    0,
    largeArc,
    0,
    end.x,
    end.y,
    'Z',
  ].join(' ');
}

function computeNiceAxis(minVal: number, maxVal: number, steps = 4) {
  const yMin = Math.floor(minVal);
  const targetMax = Math.ceil(maxVal);
  const span = Math.max(steps, targetMax - yMin);
  const rawStep = Math.max(1, Math.ceil(span / steps));

  let step = rawStep;
  if (rawStep > 5) {
    const magnitude = Math.pow(10, Math.floor(Math.log10(rawStep)));
    const normalized = rawStep / magnitude;
    let niceNormalized = 10;
    if (normalized <= 1) niceNormalized = 1;
    else if (normalized <= 2) niceNormalized = 2;
    else if (normalized <= 2.5) niceNormalized = 2.5;
    else if (normalized <= 5) niceNormalized = 5;
    step = Math.ceil(niceNormalized * magnitude);
  }

  const yMax = yMin + step * steps;
  return { yMin, yMax, step, ySpan: yMax - yMin };
}

export const ChartAnalysisMechanic: React.FC<ChartAnalysisMechanicProps> = ({
  question,
  disabled,
  onAnswer,
}) => {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [selectedChoice, setSelectedChoice] = useState<string | null>(null);
  const [numericInput, setNumericInput] = useState('');

  useEffect(() => {
    setHoveredIndex(null);
    setSelectedChoice(null);
    setNumericInput('');
  }, [question.id]);

  const data = question.chartData;
  if (!data) {
    return (
      <div className="rounded-2xl border border-rose-500/40 bg-rose-500/10 p-4 text-sm text-rose-200">
        ไม่พบข้อมูลแผนภูมิสำหรับคำถามนี้
      </div>
    );
  }

  const points: ChartDataPoint[] = data.data;
  const hoveredPoint = hoveredIndex !== null ? points[hoveredIndex] ?? null : null;

  const handleChoiceSelect = (option: string) => {
    if (disabled) return;
    setSelectedChoice(option);
    onAnswer(option === String(data.answer));
  };

  const handleNumericSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (disabled || !numericInput.trim()) return;
    const expected = Number(data.answer);
    const ok = evaluateNumericAnswer(
      numericInput,
      expected,
      question.tolerance ?? 0.01
    );
    onAnswer(ok);
  };

  return (
    <div className="space-y-5">
      {/* Chart Card */}
      <div className="rounded-2xl border border-slate-700/80 bg-slate-900/70 p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <BarChart3 className="h-4 w-4 text-sky-400" aria-hidden="true" />
            <h3 className="text-sm font-bold text-slate-100">{data.title}</h3>
          </div>
          <span className="rounded-full bg-slate-800 px-2.5 py-0.5 text-xs font-medium text-slate-300">
            หน่วย: {data.unit}
          </span>
        </div>

        {/* Interactive Hover Tooltip Bar */}
        <div className="mb-2 flex min-h-[28px] items-center justify-between rounded-xl bg-slate-800/70 px-3 py-1 text-xs">
          {hoveredPoint ? (
            <>
              <span className="font-semibold text-slate-200">
                {hoveredPoint.label}
              </span>
              <span className="font-mono font-bold text-sky-300">
                {hoveredPoint.value} {data.unit}
              </span>
            </>
          ) : (
            <span className="text-slate-400">
              ชี้หรือแตะที่ข้อมูลบนแผนภูมิเพื่อดูค่าจริง
            </span>
          )}
        </div>

        {/* SVG Chart */}
        {data.chartType === 'bar' && (
          <BarChartSvg
            points={points}
            unit={data.unit}
            hoveredIndex={hoveredIndex}
            onHover={setHoveredIndex}
          />
        )}
        {data.chartType === 'line' && (
          <LineChartSvg
            points={points}
            unit={data.unit}
            hoveredIndex={hoveredIndex}
            onHover={setHoveredIndex}
          />
        )}
        {data.chartType === 'pie' && (
          <PieChartSvg
            points={points}
            unit={data.unit}
            hoveredIndex={hoveredIndex}
            onHover={setHoveredIndex}
          />
        )}
      </div>

      {/* Answer Input */}
      {data.inputType === 'choice' ? (
        <div
          className="grid grid-cols-1 gap-3 sm:grid-cols-2"
          role="group"
          aria-label="ตัวเลือกคำตอบ"
        >
          {(data.options ?? []).map((option, index) => {
            const isSelected = selectedChoice === option;
            const isCorrectOption = option === String(data.answer);
            const showFeedback = disabled && selectedChoice !== null;

            let cardStyle =
              'border-slate-700 bg-slate-800/90 text-slate-100 hover:border-sky-400 hover:bg-slate-800';
            let badgeStyle = 'bg-slate-700 text-slate-200';

            if (showFeedback) {
              if (isCorrectOption) {
                cardStyle =
                  'border-emerald-500 bg-emerald-500/15 text-emerald-100';
                badgeStyle = 'bg-emerald-500 text-slate-950';
              } else if (isSelected) {
                cardStyle = 'border-rose-500 bg-rose-500/15 text-rose-100';
                badgeStyle = 'bg-rose-500 text-white';
              } else {
                cardStyle =
                  'border-slate-800 bg-slate-900/60 text-slate-400 opacity-60';
              }
            }

            const label = CHOICE_LABELS[index] ?? String(index + 1);

            return (
              <button
                key={`${question.id}-chart-opt-${index}`}
                type="button"
                disabled={disabled}
                onClick={() => handleChoiceSelect(option)}
                className={`flex items-center justify-between gap-3 rounded-2xl border px-4 py-3.5 text-left transition active:scale-[0.99] disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-sky-400 ${cardStyle}`}
              >
                <span className="flex items-center gap-3">
                  <span
                    className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-sm font-bold transition ${badgeStyle}`}
                  >
                    {label}
                  </span>
                  <span className="text-base font-medium leading-snug">
                    {option}
                  </span>
                </span>
                {showFeedback && isCorrectOption && (
                  <Check
                    className="h-5 w-5 shrink-0 text-emerald-400"
                    aria-hidden="true"
                  />
                )}
                {showFeedback && isSelected && !isCorrectOption && (
                  <X
                    className="h-5 w-5 shrink-0 text-rose-400"
                    aria-hidden="true"
                  />
                )}
              </button>
            );
          })}
        </div>
      ) : (
        <form onSubmit={handleNumericSubmit} className="space-y-3">
          <div className="flex items-center gap-3">
            <input
              type="text"
              inputMode="decimal"
              value={numericInput}
              disabled={disabled}
              onChange={(e) => setNumericInput(e.target.value)}
              placeholder="พิมพ์คำตอบตัวเลข (เช่น 20, 3.5)"
              aria-label="คำตอบตัวเลข"
              className="flex-1 rounded-2xl border border-slate-600 bg-slate-800 px-4 py-3.5 text-lg font-medium text-white placeholder:text-slate-400 focus:border-sky-400 focus:outline-none focus:ring-2 focus:ring-sky-400/30 disabled:cursor-not-allowed disabled:opacity-60"
            />
            {question.unit && (
              <span className="shrink-0 rounded-xl border border-slate-700 bg-slate-800/80 px-3.5 py-3 text-base font-medium text-slate-200">
                {question.unit}
              </span>
            )}
          </div>
          <button
            type="submit"
            disabled={disabled || !numericInput.trim()}
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-sky-500 py-3.5 text-base font-bold text-slate-950 transition hover:bg-sky-400 disabled:cursor-not-allowed disabled:opacity-40 focus:outline-none focus:ring-2 focus:ring-sky-300"
          >
            <Send className="h-4 w-4" aria-hidden="true" />
            ส่งคำตอบ
          </button>
        </form>
      )}
    </div>
  );
};

interface SubChartProps {
  points: ChartDataPoint[];
  unit: string;
  hoveredIndex: number | null;
  onHover: (index: number | null) => void;
}

const BarChartSvg: React.FC<SubChartProps> = ({
  points,
  unit,
  hoveredIndex,
  onHover,
}) => {
  const width = 420;
  const height = 230;
  const padLeft = 46;
  const padRight = 18;
  const padTop = 24;
  const padBottom = 38;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const gridSteps = 4;
  const maxVal = Math.max(1, ...points.map((p) => p.value));
  const { yMax, step } = computeNiceAxis(
    0,
    Math.ceil(maxVal * 1.15),
    gridSteps
  );

  const slotW = plotW / Math.max(1, points.length);
  const barW = Math.min(48, slotW * 0.6);

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className="w-full select-none"
      role="img"
      aria-label="แผนภูมิแท่ง"
    >
      {Array.from({ length: gridSteps + 1 }, (_, i) => {
        const val = step * i;
        const y = padTop + plotH - (i / gridSteps) * plotH;
        return (
          <g key={`y-${i}`}>
            <line
              x1={padLeft}
              y1={y}
              x2={width - padRight}
              y2={y}
              stroke={i === 0 ? '#64748b' : '#1e293b'}
              strokeWidth={i === 0 ? 1.5 : 1}
            />
            <text
              x={padLeft - 8}
              y={y + 4}
              textAnchor="end"
              fill="#94a3b8"
              fontSize="11"
            >
              {val}
            </text>
          </g>
        );
      })}

      {points.map((pt, idx) => {
        const x = padLeft + slotW * idx + (slotW - barW) / 2;
        const barH = (Math.max(0, pt.value) / yMax) * plotH;
        const y = padTop + plotH - barH;
        const color = pt.color ?? DEFAULT_COLORS[idx % DEFAULT_COLORS.length];
        const isHovered = hoveredIndex === idx;

        return (
          <g
            key={`bar-${pt.label}-${idx}`}
            role="button"
            tabIndex={0}
            aria-label={`${pt.label}: ${pt.value} ${unit}`}
            onPointerEnter={(e) => {
              if (e.pointerType !== 'touch') onHover(idx);
            }}
            onPointerLeave={(e) => {
              if (e.pointerType !== 'touch') onHover(null);
            }}
            onClick={() => onHover(isHovered ? null : idx)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onHover(isHovered ? null : idx);
              }
            }}
            className="cursor-pointer focus:outline-none"
          >
            <rect
              x={x}
              y={y}
              width={barW}
              height={Math.max(2, barH)}
              rx="6"
              fill={color}
              opacity={hoveredIndex === null || isHovered ? 0.95 : 0.45}
              stroke={isHovered ? '#ffffff' : 'none'}
              strokeWidth={isHovered ? 2 : 0}
            />
            <text
              x={x + barW / 2}
              y={height - 14}
              textAnchor="middle"
              fill="#cbd5e1"
              fontSize="11"
              fontWeight={isHovered ? '700' : '500'}
            >
              {pt.label}
            </text>
            {isHovered && (
              <g>
                <rect
                  x={Math.min(width - 96, Math.max(padLeft, x + barW / 2 - 44))}
                  y={Math.max(2, y - 28)}
                  width="88"
                  height="22"
                  rx="6"
                  fill="#0f172a"
                  stroke={color}
                  strokeWidth="1.5"
                />
                <text
                  x={Math.min(width - 52, Math.max(padLeft + 44, x + barW / 2))}
                  y={Math.max(17, y - 13)}
                  textAnchor="middle"
                  fill="#f8fafc"
                  fontSize="11"
                  fontWeight="700"
                >
                  {pt.value} {unit}
                </text>
              </g>
            )}
          </g>
        );
      })}
    </svg>
  );
};

const LineChartSvg: React.FC<SubChartProps> = ({
  points,
  unit,
  hoveredIndex,
  onHover,
}) => {
  const width = 420;
  const height = 230;
  const padLeft = 46;
  const padRight = 24;
  const padTop = 26;
  const padBottom = 38;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  if (points.length === 0) {
    return (
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full select-none"
        role="img"
        aria-label="แผนภูมิเส้น"
      >
        <text
          x={width / 2}
          y={height / 2}
          textAnchor="middle"
          fill="#94a3b8"
          fontSize="12"
        >
          ไม่มีข้อมูลแผนภูมิ
        </text>
      </svg>
    );
  }

  const values = points.map((p) => p.value);
  const minVal = Math.min(...values);
  const maxVal = Math.max(...values);
  const rawMin =
    minVal > 0 ? Math.max(0, Math.floor(minVal * 0.8)) : Math.floor(minVal);
  const rawMax =
    maxVal > 0
      ? Math.ceil(maxVal * 1.1)
      : Math.ceil(maxVal + Math.max(1, (maxVal - rawMin) * 0.1));
  const gridSteps = 4;
  const { yMin, step, ySpan } = computeNiceAxis(rawMin, rawMax, gridSteps);

  const coords = points.map((pt, idx) => {
    const x =
      points.length === 1
        ? padLeft + plotW / 2
        : padLeft + (idx / (points.length - 1)) * plotW;
    const y = padTop + plotH - ((pt.value - yMin) / ySpan) * plotH;
    return { x, y, pt };
  });

  const polylinePoints = coords.map((c) => `${c.x},${c.y}`).join(' ');

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className="w-full select-none"
      role="img"
      aria-label="แผนภูมิเส้น"
    >
      {Array.from({ length: gridSteps + 1 }, (_, i) => {
        const val = yMin + step * i;
        const y = padTop + plotH - (i / gridSteps) * plotH;
        return (
          <g key={`ly-${i}`}>
            <line
              x1={padLeft}
              y1={y}
              x2={width - padRight}
              y2={y}
              stroke={i === 0 ? '#64748b' : '#1e293b'}
              strokeWidth={i === 0 ? 1.5 : 1}
            />
            <text
              x={padLeft - 8}
              y={y + 4}
              textAnchor="end"
              fill="#94a3b8"
              fontSize="11"
            >
              {val}
            </text>
          </g>
        );
      })}

      {coords.length >= 2 && (
        <polyline
          fill="none"
          stroke="#38bdf8"
          strokeWidth="3"
          strokeLinejoin="round"
          strokeLinecap="round"
          points={polylinePoints}
        />
      )}

      {coords.map(({ x, y, pt }, idx) => {
        const isHovered = hoveredIndex === idx;
        return (
          <g
            key={`lpt-${pt.label}-${idx}`}
            role="button"
            tabIndex={0}
            aria-label={`${pt.label}: ${pt.value} ${unit}`}
            onPointerEnter={(e) => {
              if (e.pointerType !== 'touch') onHover(idx);
            }}
            onPointerLeave={(e) => {
              if (e.pointerType !== 'touch') onHover(null);
            }}
            onClick={() => onHover(isHovered ? null : idx)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onHover(isHovered ? null : idx);
              }
            }}
            className="cursor-pointer focus:outline-none"
          >
            <circle cx={x} cy={y} r={14} fill="transparent" />
            <circle
              cx={x}
              cy={y}
              r={isHovered ? 7 : 5}
              fill={isHovered ? '#f8fafc' : '#38bdf8'}
              stroke="#0f172a"
              strokeWidth="2"
            />
            <text
              x={x}
              y={height - 14}
              textAnchor="middle"
              fill="#cbd5e1"
              fontSize="11"
              fontWeight={isHovered ? '700' : '500'}
            >
              {pt.label}
            </text>
            {isHovered && (
              <g>
                <rect
                  x={Math.min(width - 96, Math.max(padLeft, x - 44))}
                  y={Math.max(2, y - 32)}
                  width="88"
                  height="22"
                  rx="6"
                  fill="#0f172a"
                  stroke="#38bdf8"
                  strokeWidth="1.5"
                />
                <text
                  x={Math.min(width - 52, Math.max(padLeft + 44, x))}
                  y={Math.max(17, y - 17)}
                  textAnchor="middle"
                  fill="#f8fafc"
                  fontSize="11"
                  fontWeight="700"
                >
                  {pt.value} {unit}
                </text>
              </g>
            )}
          </g>
        );
      })}
    </svg>
  );
};

const PieChartSvg: React.FC<SubChartProps> = ({
  points,
  unit,
  hoveredIndex,
  onHover,
}) => {
  const width = 420;
  const height = 220;
  const cx = 120;
  const cy = 110;
  const r = 82;

  const total = points.reduce((sum, p) => sum + Math.max(0, p.value), 0);
  let currentAngle = 0;

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className="w-full select-none"
      role="img"
      aria-label="แผนภูมิวงกลม"
    >
      {points.map((pt, idx) => {
        const val = Math.max(0, pt.value);
        const sliceAngle = total > 0 ? (val / total) * 360 : 0;
        const startAngle = currentAngle;
        const endAngle = currentAngle + sliceAngle;
        currentAngle = endAngle;

        const color = pt.color ?? DEFAULT_COLORS[idx % DEFAULT_COLORS.length];
        const isHovered = hoveredIndex === idx;

        return (
          <g
            key={`pie-${pt.label}-${idx}`}
            role="button"
            tabIndex={0}
            aria-label={`${pt.label}: ${pt.value} ${unit}`}
            onPointerEnter={(e) => {
              if (e.pointerType !== 'touch') onHover(idx);
            }}
            onPointerLeave={(e) => {
              if (e.pointerType !== 'touch') onHover(null);
            }}
            onClick={() => onHover(isHovered ? null : idx)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onHover(isHovered ? null : idx);
              }
            }}
            className="cursor-pointer focus:outline-none"
          >
            {sliceAngle >= 359.9 ? (
              <circle
                cx={cx}
                cy={cy}
                r={isHovered ? r + 4 : r}
                fill={color}
                stroke="#0f172a"
                strokeWidth="2"
              />
            ) : (
              <path
                d={describePieSlice(
                  cx,
                  cy,
                  isHovered ? r + 4 : r,
                  startAngle,
                  endAngle
                )}
                fill={color}
                opacity={hoveredIndex === null || isHovered ? 0.95 : 0.5}
                stroke="#0f172a"
                strokeWidth="2"
              />
            )}

            {/* Legend Item */}
            <g transform={`translate(230, ${28 + idx * 32})`}>
              <rect
                x="0"
                y="0"
                width="14"
                height="14"
                rx="4"
                fill={color}
              />
              <text
                x="22"
                y="11"
                fill={isHovered ? '#ffffff' : '#cbd5e1'}
                fontSize="12"
                fontWeight={isHovered ? '700' : '500'}
              >
                {pt.label}: {pt.value} {unit}
              </text>
            </g>
          </g>
        );
      })}
    </svg>
  );
};
