"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { CalendarDays, ChevronLeft, ChevronRight, Clock } from "lucide-react";

export interface CalendarInterviewItem {
  id: string;
  title: string;
  subtitle: string;
  scheduledAt: string;
  href: string;
}

interface MiniInterviewCalendarProps {
  interviews: CalendarInterviewItem[];
  viewAllHref: string;
}

export default function MiniInterviewCalendar({
  interviews,
  viewAllHref,
}: MiniInterviewCalendarProps) {
  const [cursor, setCursor] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const [selectedDayKey, setSelectedDayKey] = useState<string | null>(null);

  const interviewsByDay = useMemo(() => {
    const map = new Map<string, CalendarInterviewItem[]>();
    for (const item of interviews) {
      const dt = new Date(item.scheduledAt);
      if (Number.isNaN(dt.getTime())) continue;
      const key = `${dt.getFullYear()}-${dt.getMonth()}-${dt.getDate()}`;
      const list = map.get(key) ?? [];
      list.push(item);
      map.set(key, list);
    }
    return map;
  }, [interviews]);

  const year = cursor.getFullYear();
  const month = cursor.getMonth();
  const firstDayOfWeek = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const monthLabel = cursor.toLocaleDateString("en-IN", {
    month: "long",
    year: "numeric",
  });

  const visibleInterviews = selectedDayKey
    ? interviewsByDay.get(selectedDayKey) ?? []
    : interviews.slice(0, 3);

  return (
    <div className="rounded-2xl border border-brand-border bg-white p-5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-ice-blue text-brand-deep-sky">
            <CalendarDays size={16} />
          </span>
          <h3 className="text-sm font-bold text-brand-primary">
            Interview Calendar
          </h3>
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            aria-label="Previous month"
            onClick={() => setCursor(new Date(year, month - 1, 1))}
            className="rounded-lg p-1 text-brand-muted hover:bg-brand-background hover:text-brand-primary"
          >
            <ChevronLeft size={16} />
          </button>
          <span className="min-w-[105px] text-center text-xs font-semibold text-brand-dark">
            {monthLabel}
          </span>
          <button
            type="button"
            aria-label="Next month"
            onClick={() => setCursor(new Date(year, month + 1, 1))}
            className="rounded-lg p-1 text-brand-muted hover:bg-brand-background hover:text-brand-primary"
          >
            <ChevronRight size={16} />
          </button>
        </div>
      </div>

      <div className="mt-3 grid grid-cols-7 gap-1 text-center text-[10px] font-semibold text-brand-muted">
        {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map((d) => (
          <span key={d} className="py-1">
            {d}
          </span>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1 text-center text-xs">
        {Array.from({ length: firstDayOfWeek }).map((_, idx) => (
          <span key={`empty-${idx}`} />
        ))}
        {Array.from({ length: daysInMonth }).map((_, idx) => {
          const day = idx + 1;
          const key = `${year}-${month}-${day}`;
          const hasInterview = interviewsByDay.has(key);
          const isSelected = selectedDayKey === key;

          return (
            <button
              key={key}
              type="button"
              onClick={() =>
                setSelectedDayKey((prev) => (prev === key ? null : key))
              }
              className={`relative flex h-8 items-center justify-center rounded-lg text-xs transition-colors ${
                isSelected
                  ? "bg-brand-primary font-bold text-white"
                  : hasInterview
                    ? "bg-brand-pale-blue font-semibold text-brand-deep-sky hover:bg-brand-soft-sky"
                    : "text-brand-dark hover:bg-brand-background"
              }`}
            >
              {day}
              {hasInterview && !isSelected && (
                <span className="absolute bottom-1 h-1 w-1 rounded-full bg-[#06B59A]" />
              )}
            </button>
          );
        })}
      </div>

      <div className="mt-4 space-y-2 border-t border-brand-border pt-3">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-semibold text-brand-muted">
            {selectedDayKey ? "Selected Day" : "Upcoming"}
          </span>
          <Link
            href={viewAllHref}
            className="text-[11px] font-semibold text-brand-deep-sky hover:underline"
          >
            View All
          </Link>
        </div>

        {visibleInterviews.length === 0 ? (
          <p className="py-2 text-xs text-brand-muted">
            No interviews scheduled for this selection.
          </p>
        ) : (
          visibleInterviews.map((item) => (
            <Link
              key={item.id}
              href={item.href}
              className="block rounded-xl border border-brand-border bg-brand-background/60 p-2.5 transition-colors hover:border-brand-accent hover:bg-brand-ice-blue/40"
            >
              <p className="truncate text-xs font-semibold text-brand-primary">
                {item.title}
              </p>
              <p className="mt-0.5 truncate text-[11px] text-brand-muted">
                {item.subtitle}
              </p>
              <p className="mt-1 flex items-center gap-1 text-[10px] font-medium text-brand-dark-teal">
                <Clock size={11} />
                {new Date(item.scheduledAt).toLocaleString("en-IN", {
                  day: "numeric",
                  month: "short",
                  hour: "numeric",
                  minute: "2-digit",
                })}
              </p>
            </Link>
          ))
        )}
      </div>
    </div>
  );
}

