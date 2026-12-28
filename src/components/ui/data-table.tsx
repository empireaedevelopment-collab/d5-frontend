import type { ReactNode } from "react";

type StatusTone =
  | "success"
  | "warning"
  | "danger"
  | "info"
  | "neutral"
  | "primary";

const toneMap: Record<StatusTone, string> = {
  success: "border-brand-secondary/25 bg-brand-mint text-brand-dark-teal",
  warning: "border-amber-200 bg-amber-50 text-amber-800",
  danger: "border-red-200 bg-red-50 text-red-700",
  info: "border-brand-soft-sky bg-brand-ice-blue text-brand-deep-sky",
  neutral: "border-slate-200 bg-slate-100 text-slate-600",
  primary: "border-brand-indigo/25 bg-brand-lavender text-brand-primary",
};

const statusAutoTone: Record<string, StatusTone> = {
  VERIFIED: "success",
  APPROVED: "success",
  PUBLISHED: "success",
  SELECTED: "success",
  CONFIRMED: "success",
  ACTIVE: "success",
  CREDITED: "success",
  PENDING: "warning",
  PENDING_APPROVAL: "warning",
  UNDER_REVIEW: "info",
  SUBMITTED: "info",
  SHORTLISTED: "primary",
  INTERVIEW_SCHEDULED: "primary",
  REJECTED: "danger",
  FAILED: "danger",
  SUSPENDED: "danger",
  EXPIRED: "danger",
  DRAFT: "neutral",
  CLOSED: "neutral",
  ARCHIVED: "neutral",
};

export function StatusBadge({
  status,
  label,
  tone,
}: {
  status: string;
  label?: string;
  tone?: StatusTone;
}) {
  const resolvedTone = tone ?? statusAutoTone[status] ?? "neutral";
  const display = label ?? status.replaceAll("_", " ");

  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold capitalize ${toneMap[resolvedTone]}`}
    >
      {display.toLowerCase()}
    </span>
  );
}

export function DataTableShell({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`overflow-hidden rounded-2xl border border-brand-border bg-white shadow-2xs ${className}`}
    >
      <div className="thin-scrollbar overflow-x-auto">{children}</div>
    </div>
  );
}

export function TableSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div className="space-y-3 rounded-2xl border border-brand-border bg-white p-5">
      {Array.from({ length: rows }).map((_, i) => (
        <div
          key={i}
          className="flex items-center justify-between gap-4 border-b border-slate-100 pb-3 last:border-b-0 last:pb-0"
        >
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 animate-pulse rounded-xl bg-slate-200" />
            <div className="space-y-1.5">
              <div className="h-3.5 w-36 animate-pulse rounded bg-slate-200" />
              <div className="h-2.5 w-24 animate-pulse rounded bg-slate-100" />
            </div>
          </div>
          <div className="h-6 w-20 animate-pulse rounded-full bg-slate-100" />
        </div>
      ))}
    </div>
  );
}

export function EmptyStateCard({
  icon,
  title,
  description,
  action,
}: {
  icon: ReactNode;
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-brand-soft-sky bg-brand-ice-blue/40 px-6 py-14 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-brand-deep-sky shadow-2xs">
        {icon}
      </div>
      <h3 className="mt-4 text-base font-bold text-brand-primary">{title}</h3>
      <p className="mt-1.5 max-w-md text-sm text-brand-muted">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

