"use client";

import { useState } from "react";

export interface ChartBarItem {
  label: string;
  value: number;
  subLabel?: string;
}

interface InteractiveBarChartProps {
  items: ChartBarItem[];
  valueFormatter?: (value: number) => string;
  barColorClass?: string;
  emptyMessage?: string;
}

export default function InteractiveBarChart({
  items,
  valueFormatter = (v) => String(v),
  barColorClass = "bg-[#50C4FA] hover:bg-[#0C0671]",
  emptyMessage = "No chart data available for this period.",
}: InteractiveBarChartProps) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  if (!items || items.length === 0) {
    return (
      <div className="flex h-44 items-center justify-center rounded-xl border border-dashed border-brand-border bg-brand-background text-xs text-brand-muted">
        {emptyMessage}
      </div>
    );
  }

  const maxVal = Math.max(1, ...items.map((item) => item.value));

  return (
    <div className="space-y-3">
      <div
        className="grid items-end gap-2 sm:gap-3"
        style={{
          gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))`,
        }}
      >
        {items.map((item, idx) => {
          const heightPct =
            item.value === 0 ? 4 : Math.max(10, Math.round((item.value / maxVal) * 100));
          const isHovered = hoveredIndex === idx;

          return (
            <div
              key={item.label}
              className="group relative flex flex-col items-center"
              onMouseEnter={() => setHoveredIndex(idx)}
              onMouseLeave={() => setHoveredIndex(null)}
            >
              {isHovered && (
                <div className="pointer-events-none absolute -top-12 z-20 whitespace-nowrap rounded-lg bg-brand-primary px-2.5 py-1.5 text-center text-[11px] font-semibold text-white shadow-lg">
                  <div>{valueFormatter(item.value)}</div>
                  {item.subLabel && (
                    <div className="text-[10px] font-normal text-brand-soft-sky">
                      {item.subLabel}
                    </div>
                  )}
                </div>
              )}

              <div className="flex h-36 w-full items-end rounded-xl bg-brand-background/80 p-1.5">
                <button
                  type="button"
                  aria-label={`${item.label}: ${valueFormatter(item.value)}`}
                  onFocus={() => setHoveredIndex(idx)}
                  onBlur={() => setHoveredIndex(null)}
                  className={`w-full rounded-lg transition-all duration-300 ${barColorClass}`}
                  style={{ height: `${heightPct}%` }}
                />
              </div>

              <span className="mt-2 w-full truncate text-center text-[11px] font-medium text-brand-muted">
                {item.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

