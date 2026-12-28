import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

import type { DashboardStat } from "@/types/dashboard";

const colorStyles = {
  emerald: "bg-brand-mint text-brand-dark-teal",
  blue: "bg-brand-ice-blue text-brand-deep-sky",
  amber: "bg-amber-50 text-amber-700",
  purple: "bg-brand-lavender text-brand-primary",
};

export default function StatCard({
  stat,
  loading = false,
}: {
  stat: DashboardStat;
  loading?: boolean;
}) {
  const Icon = stat.icon;

  const content = (
    <>
      <div className="flex items-start justify-between">
        <div
          className={`flex h-11 w-11 items-center justify-center rounded-xl transition-transform duration-200 group-hover:scale-105 ${colorStyles[stat.color] || colorStyles.blue}`}
        >
          <Icon size={21} />
        </div>

        {stat.href && (
          <ArrowUpRight
            size={18}
            className="text-slate-400 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-brand-primary"
          />
        )}
      </div>

      <p className="mt-4 text-sm font-medium text-brand-muted">
        {stat.label}
      </p>

      {loading ? (
        <div className="mt-2 h-8 w-16 animate-pulse rounded-lg bg-slate-200" />
      ) : (
        <p className="mt-1.5 text-2xl font-bold tracking-tight text-brand-primary sm:text-3xl">
          {stat.value}
        </p>
      )}

      <p className="mt-2 text-xs leading-5 text-brand-muted">
        {stat.description}
      </p>
    </>
  );

  const className =
    "group block h-full rounded-2xl border border-brand-border bg-white p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-brand-accent hover:shadow-md";

  if (stat.href) {
    return (
      <Link href={stat.href} className={className}>
        {content}
      </Link>
    );
  }

  return <div className={className}>{content}</div>;
}
