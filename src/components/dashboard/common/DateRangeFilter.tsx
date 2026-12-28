"use client";

interface DateRangeOption<T extends string> {
  label: string;
  value: T;
}

interface DateRangeFilterProps<T extends string> {
  options: Array<DateRangeOption<T>>;
  value: T;
  onChange: (value: T) => void;
  ariaLabel?: string;
}

export default function DateRangeFilter<T extends string>({
  options,
  value,
  onChange,
  ariaLabel = "Filter by date range",
}: DateRangeFilterProps<T>) {
  return (
    <div
      role="group"
      aria-label={ariaLabel}
      className="inline-flex items-center gap-1 rounded-xl border border-brand-border bg-brand-background p-1"
    >
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <button
            key={opt.value}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(opt.value)}
            className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors ${
              active
                ? "bg-brand-primary text-white shadow-2xs"
                : "text-brand-muted hover:bg-white hover:text-brand-primary"
            }`}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}

