"use client";

import Link from "next/link";
import { ArrowRight, CreditCard } from "lucide-react";

interface MembershipProgressCardProps {
  planName: string | null | undefined;
  hasActivePlan: boolean;
  endsAt: string | null | undefined;
  quotaLabel: string;
  used: number;
  limit: number;
  isUnlimited: boolean;
  href: string;
}

export default function MembershipProgressCard({
  planName,
  hasActivePlan,
  endsAt,
  quotaLabel,
  used,
  limit,
  isUnlimited,
  href,
}: MembershipProgressCardProps) {
  const pct =
    !hasActivePlan || isUnlimited || limit <= 0
      ? hasActivePlan && isUnlimited
        ? 100
        : 0
      : Math.min(100, Math.round((used / limit) * 100));

  const expiryText = endsAt
    ? new Date(endsAt).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : "No active expiry";

  return (
    <div className="rounded-2xl border border-brand-border bg-white p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wider text-brand-deep-sky">
            Membership Tracker
          </p>
          <h3 className="mt-1 text-base font-bold text-brand-primary">
            {hasActivePlan ? planName || "Active Plan" : "No Active Paid Plan"}
          </h3>
        </div>
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-ice-blue text-brand-deep-sky">
          <CreditCard size={18} />
        </span>
      </div>

      <div className="mt-4 space-y-2">
        <div className="flex items-center justify-between text-xs">
          <span className="text-brand-muted">{quotaLabel}</span>
          <span className="font-semibold text-brand-primary">
            {isUnlimited ? "Unlimited" : `${used} / ${limit}`}
          </span>
        </div>
        <div className="h-2 overflow-hidden rounded-full bg-brand-background">
          <div
            className="h-full rounded-full bg-[#50C4FA] transition-all duration-500"
            style={{ width: `${pct}%` }}
          />
        </div>
        <p className="text-[11px] text-brand-muted">
          Expiry: <span className="font-medium text-brand-dark">{expiryText}</span>
        </p>
      </div>

      <div className="mt-4 flex items-center gap-2">
        <Link
          href={href}
          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-brand-primary px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-brand-indigo"
        >
          {hasActivePlan ? "Renew / Upgrade" : "Choose Plan"}
          <ArrowRight size={14} />
        </Link>
      </div>
    </div>
  );
}

