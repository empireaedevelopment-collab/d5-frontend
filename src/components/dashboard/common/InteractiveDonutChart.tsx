"use client";

import { useState } from "react";

export interface DonutSegment {
  label: string;
  value: number;
  color: string;
}

interface InteractiveDonutChartProps {
  segments: DonutSegment[];
  centerLabel?: string;
  centerValue?: string | number;
  emptyMessage?: string;
}

export default function InteractiveDonutChart({
  segments,
  centerLabel = "Total",
  centerValue,
  emptyMessage = "No data recorded yet.",
}: InteractiveDonutChartProps) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const nonZero = segments.filter((s) => s.value > 0);
  const total = segments.reduce((sum, s) => sum + s.value, 0);

  if (total <= 0) {
    return (
      <div className="flex h-40 items-center justify-center rounded-xl border border-dashed border-brand-border bg-brand-background text-xs text-brand-muted">
        {emptyMessage}
      </div>
    );
  }

  const radius = 52;
  const circumference = 2 * Math.PI * radius;

  const arcItems = nonZero.reduce<
    Array<DonutSegment & { dash: number; gap: number; offset: number }>
  >((acc, seg) => {
    const prevSum = acc.reduce((s, item) => s + item.value / total, 0);
    const fraction = seg.value / total;
    const dash = fraction * circumference;
    acc.push({
      ...seg,
      dash,
      gap: circumference - dash,
      offset: -prevSum * circumference,
    });
    return acc;
  }, []);

  const activeSegment =
    hoveredIdx !== null ? nonZero[hoveredIdx] ?? null : null;

  return (
    <div className="flex flex-col items-center gap-5 sm:flex-row sm:items-center">
      <div className="relative flex h-36 w-36 shrink-0 items-center justify-center">
        <svg viewBox="0 0 140 140" className="h-full w-full -rotate-90">
          <circle
            cx="70"
            cy="70"
            r={radius}
            fill="transparent"
            stroke="#F6F7FB"
            strokeWidth="16"
          />
          {arcItems.map((seg, idx) => {
            const isHovered = hoveredIdx === idx;

            return (
              <circle
                key={seg.label}
                cx="70"
                cy="70"
                r={radius}
                fill="transparent"
                stroke={seg.color}
                strokeWidth={isHovered ? 20 : 16}
                strokeDasharray={`${seg.dash} ${seg.gap}`}
                strokeDashoffset={seg.offset}
                strokeLinecap="butt"
                className="cursor-pointer transition-all duration-200"
                onMouseEnter={() => setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx(null)}
              />
            );
          })}
        </svg>

        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-brand-muted">
            {activeSegment ? activeSegment.label : centerLabel}
          </span>
          <span className="mt-0.5 text-xl font-bold text-brand-primary">
            {activeSegment ? activeSegment.value : (centerValue ?? total)}
          </span>
        </div>
      </div>

      <div className="w-full min-w-0 flex-1 space-y-2">
        {segments.map((seg) => {
          const pct = Math.round((seg.value / total) * 100);
          const idxInNonZero = nonZero.findIndex((s) => s.label === seg.label);
          const isHovered = idxInNonZero !== -1 && hoveredIdx === idxInNonZero;

          return (
            <div
              key={seg.label}
              onMouseEnter={() => {
                if (idxInNonZero !== -1) setHoveredIdx(idxInNonZero);
              }}
              onMouseLeave={() => setHoveredIdx(null)}
              className={`flex items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-xs transition-colors ${
                isHovered ? "bg-brand-ice-blue" : "hover:bg-brand-background"
              }`}
            >
              <div className="flex min-w-0 items-center gap-2">
                <span
                  className="h-2.5 w-2.5 shrink-0 rounded-full"
                  style={{ backgroundColor: seg.color }}
                />
                <span className="truncate font-medium text-brand-dark">
                  {seg.label}
                </span>
              </div>
              <span className="shrink-0 font-semibold text-brand-primary">
                {seg.value}{" "}
                <span className="font-normal text-brand-muted">({pct}%)</span>
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

