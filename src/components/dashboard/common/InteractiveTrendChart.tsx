"use client";

import { useState } from "react";

export interface TrendBarItem {
  label: string;
  value: number;
  subLabel?: string;
}

interface InteractiveTrendChartProps {
  items: TrendBarItem[];
  valueFormatter?: (value: number) => string;
  emptyMessage?: string;
}

export default function InteractiveTrendChart({
  items,
  valueFormatter = (v) => String(v),
  emptyMessage = "No trend data available yet.",
}: InteractiveTrendChartProps) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  if (!items || items.length === 0) {
    return (
      <div className="flex h-48 items-center justify-center rounded-xl border border-dashed border-brand-border bg-brand-background text-xs text-brand-muted">
        {emptyMessage}
      </div>
    );
  }

  const maxVal = Math.max(1, ...items.map((i) => i.value));
  const count = items.length;

  // Build SVG coordinates (0..100 in X, 10..90 in Y) for smooth trend curve
  const points = items.map((item, idx) => {
    const x = count === 1 ? 50 : ((idx + 0.5) / count) * 100;
    const ratio = item.value / maxVal;
    const y = 88 - ratio * 70;
    return { x, y };
  });

  const pathD = points.reduce((acc, pt, idx) => {
    if (idx === 0) return `M ${pt.x} ${pt.y}`;
    const prev = points[idx - 1];
    const cx = (prev.x + pt.x) / 2;
    return `${acc} C ${cx} ${prev.y}, ${cx} ${pt.y}, ${pt.x} ${pt.y}`;
  }, "");

  return (
    <div className="relative pt-2">
      <div className="relative h-44 w-full">
        {/* Smooth Trend Line Overlay */}
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
        >
          <path
            d={pathD}
            fill="none"
            stroke="#50C4FA"
            strokeWidth="1.6"
            vectorEffect="non-scaling-stroke"
            strokeLinecap="round"
          />
        </svg>

        {/* Pill / Capsule Bars */}
        <div
          className="relative z-10 grid h-full items-end gap-2 sm:gap-3"
          style={{
            gridTemplateColumns: `repeat(${count}, minmax(0, 1fr))`,
          }}
        >
          {items.map((item, idx) => {
            const pct =
              item.value === 0
                ? 8
                : Math.max(14, Math.round((item.value / maxVal) * 86));
            const isHovered = hoveredIdx === idx;

            return (
              <div
                key={item.label}
                className="relative flex h-full flex-col items-center justify-end"
                onMouseEnter={() => setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx(null)}
              >
                {isHovered && (
                  <div className="pointer-events-none absolute -top-9 z-20 whitespace-nowrap rounded-lg bg-brand-primary px-2.5 py-1 text-center text-[11px] font-semibold text-white shadow-lg">
                    {valueFormatter(item.value)}
                    {item.subLabel ? ` · ${item.subLabel}` : ""}
                  </div>
                )}

                <button
                  type="button"
                  aria-label={`${item.label}: ${valueFormatter(item.value)}`}
                  onFocus={() => setHoveredIdx(idx)}
                  onBlur={() => setHoveredIdx(null)}
                  className="group relative flex w-4 items-end justify-center rounded-full bg-brand-background sm:w-5"
                  style={{ height: "100%" }}
                >
                  <span
                    className={`w-full rounded-full transition-all duration-300 ${
                      isHovered
                        ? "bg-brand-primary shadow-[0_0_12px_rgba(80,196,250,0.45)]"
                        : "bg-gradient-to-t from-brand-primary via-brand-indigo to-[#50C4FA]"
                    }`}
                    style={{ height: `${pct}%` }}
                  />
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* X-Axis Labels */}
      <div
        className="mt-2.5 grid gap-2 sm:gap-3"
        style={{
          gridTemplateColumns: `repeat(${count}, minmax(0, 1fr))`,
        }}
      >
        {items.map((item) => (
          <span
            key={item.label}
            className="truncate text-center text-[11px] font-medium text-brand-muted"
          >
            {item.label}
          </span>
        ))}
      </div>
    </div>
  );
}

