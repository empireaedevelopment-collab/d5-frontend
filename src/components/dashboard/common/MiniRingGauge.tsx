"use client";

interface MiniRingGaugeProps {
  label: string;
  value: string | number;
  percentage: number;
  subLabel?: string;
  color?: string;
}

export default function MiniRingGauge({
  label,
  value,
  percentage,
  subLabel,
  color = "#06B59A",
}: MiniRingGaugeProps) {
  const clamped = Math.max(0, Math.min(100, Math.round(percentage)));
  const radius = 19;
  const circumference = 2 * Math.PI * radius;
  const dash = (clamped / 100) * circumference;

  return (
    <div className="flex items-center justify-between gap-3 rounded-2xl border border-brand-border bg-white px-4 py-3 transition-colors hover:border-brand-accent">
      <div className="min-w-0">
        <p className="truncate text-xs font-medium text-brand-muted">{label}</p>
        <p className="mt-0.5 text-lg font-bold text-brand-primary">{value}</p>
        {subLabel && (
          <p className="truncate text-[11px] text-brand-muted">{subLabel}</p>
        )}
      </div>

      <div className="relative flex h-12 w-12 shrink-0 items-center justify-center">
        <svg viewBox="0 0 48 48" className="h-full w-full -rotate-90">
          <circle
            cx="24"
            cy="24"
            r={radius}
            fill="transparent"
            stroke="#EEEDF8"
            strokeWidth="5"
          />
          <circle
            cx="24"
            cy="24"
            r={radius}
            fill="transparent"
            stroke={color}
            strokeWidth="5"
            strokeLinecap="round"
            strokeDasharray={`${dash} ${circumference}`}
          />
        </svg>
        <span className="absolute text-[10px] font-bold text-brand-primary">
          {clamped}%
        </span>
      </div>
    </div>
  );
}

