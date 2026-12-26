"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Users,
  Building2,
  BriefcaseBusiness,
  ClipboardList,
  ShieldAlert,
  CreditCard,
  IndianRupee,
  Loader2,
  AlertCircle,
  History,
  BarChart3,
  Activity,
  Gift,
  Newspaper,
  GraduationCap,
  FileSpreadsheet,
  ArrowRight,
  UserCheck,
  ShieldCheck,
} from "lucide-react";
import { adminService } from "@/services/adminService";
import { apiRequest } from "@/lib/api";
import InteractiveTrendChart from "@/components/dashboard/common/InteractiveTrendChart";
import InteractiveDonutChart from "@/components/dashboard/common/InteractiveDonutChart";
import MiniRingGauge from "@/components/dashboard/common/MiniRingGauge";

export default function AdminOverviewPage() {
  const [data, setData] = useState<Awaited<
    ReturnType<typeof adminService.getOverview>
  > | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [revenueRange, setRevenueRange] = useState<"3M" | "6M">("6M");
  const [donutTab, setDonutTab] = useState<"PLATFORM" | "QUEUES">("PLATFORM");
  const [healthStatus, setHealthStatus] = useState<{
    status: string;
    database?: string;
  } | null>(null);

  useEffect(() => {
    adminService
      .getOverview()
      .then(setData)
      .catch((err) =>
        setError(
          err instanceof Error ? err.message : "Unable to load admin overview."
        )
      )
      .finally(() => setLoading(false));

    apiRequest<{ status?: string; database?: string }>("/health")
      .then((res) =>
        setHealthStatus({
          status: res.data?.status || "OK",
          database: res.data?.database || "Connected",
        })
      )
      .catch(() => setHealthStatus({ status: "UNAVAILABLE" }));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center rounded-2xl border border-slate-200 bg-white py-20 text-sm text-slate-500">
        <Loader2 size={22} className="mr-2 animate-spin text-brand-secondary" />
        Loading platform overview...
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-700">
        <AlertCircle size={18} className="mr-2 inline" />
        {error || "Unable to load admin overview."}
      </div>
    );
  }

  const s = data.stats;
  const fullRevenueChart = data.monthlyRevenueChart ?? [];
  const revenueChart =
    revenueRange === "3M" ? fullRevenueChart.slice(-3) : fullRevenueChart;

  const cards = [
    {
      label: "Total Job Seekers",
      value: s.totalJobSeekers ?? 0,
      sub: `${s.verifiedProfessionals ?? 0} verified professionals`,
      icon: Users,
      href: "/admin/job-seekers",
      color: "bg-blue-50 text-blue-700",
    },
    {
      label: "Total Employers",
      value: s.totalEmployers ?? 0,
      sub: `${s.verifiedEmployers ?? 0} verified organizations`,
      icon: Building2,
      href: "/admin/employers",
      color: "bg-emerald-50 text-emerald-700",
    },
    {
      label: "Active & Expiring Subscriptions",
      value: s.activeSubscriptions ?? 0,
      sub: `${s.expiringSubscriptions ?? 0} expiring in 7 days (excl. test)`,
      icon: CreditCard,
      href: "/admin/subscriptions",
      color: "bg-purple-50 text-purple-700",
    },
    {
      label: "Pending Verifications",
      value:
        (s.pendingCredentials ?? 0) +
        (s.pendingEmployerVerifications ?? 0),
      sub: `${s.pendingCredentials ?? 0} professionals · ${s.pendingEmployerVerifications ?? 0} employers`,
      icon: ShieldAlert,
      href: "/admin/credential-verification",
      color: "bg-red-50 text-red-700",
    },
    {
      label: "Pending Job Approvals",
      value: s.pendingJobApprovals ?? 0,
      sub: `${s.publishedJobs ?? 0} live published jobs`,
      icon: BriefcaseBusiness,
      href: "/admin/jobs",
      color: "bg-amber-50 text-amber-700",
    },
    {
      label: "Monthly Confirmed Revenue",
      value: `INR ${(s.monthlyConfirmedRevenue ?? 0).toLocaleString("en-IN")}`,
      sub: `Total excl. test: INR ${(s.confirmedRevenue ?? 0).toLocaleString("en-IN")}`,
      icon: IndianRupee,
      href: "/admin/payments",
      color: "bg-emerald-50 text-emerald-800",
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight text-brand-primary">
          Super Admin Dashboard
        </h1>
        <p className="mt-1 text-sm text-brand-muted">
          Platform health, moderation queues, verification activity, and
          confirmed revenue.
        </p>
      </div>

      {/* First Section: Bento Analytics Model */}
      <section className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
        <div className="min-w-0 space-y-5">
          {/* Capsule Bar + Trend Line Chart */}
          <div className="rounded-2xl border border-brand-border bg-white p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="flex items-center gap-2 text-lg font-bold text-brand-primary">
                  <BarChart3 size={19} className="text-[#50C4FA]" />
                  Monthly Confirmed Revenue Trend
                </h2>
                <p className="mt-0.5 text-xs text-brand-muted">
                  Verified paid transactions only (test payments excluded).
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {(["3M", "6M"] as const).map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setRevenueRange(r)}
                    className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors ${
                      revenueRange === r
                        ? "bg-brand-primary text-white"
                        : "bg-brand-background text-brand-muted hover:text-brand-primary"
                    }`}
                  >
                    {r}
                  </button>
                ))}
                <Link
                  href="/admin/payments"
                  className="ml-2 text-xs font-semibold text-brand-deep-sky hover:underline"
                >
                  View Payments
                </Link>
              </div>
            </div>

            <div className="mt-5">
              <InteractiveTrendChart
                items={revenueChart.map((m) => ({
                  label: m.label,
                  value: m.revenue,
                  subLabel: `${m.count} tx`,
                }))}
                valueFormatter={(v) => `INR ${v.toLocaleString("en-IN")}`}
              />
            </div>
          </div>

          {/* Bottom Center Breakdown: Horizontal Progress Bars + Lollipop Dot-Stem */}
          <div className="grid gap-5 md:grid-cols-2">
            <div className="rounded-2xl border border-brand-border bg-white p-5">
              <h3 className="text-sm font-bold text-brand-primary">
                Platform Verification &amp; Activity
              </h3>
              <div className="mt-4 space-y-3">
                {[
                  {
                    label: "Verified Employers",
                    value: s.verifiedEmployers ?? 0,
                    total: Math.max(1, s.totalEmployers ?? 0),
                    color: "#06B59A",
                  },
                  {
                    label: "Verified Professionals",
                    value: s.verifiedProfessionals ?? 0,
                    total: Math.max(1, s.totalJobSeekers ?? 0),
                    color: "#50C4FA",
                  },
                  {
                    label: "Active Users",
                    value: s.activeUsers ?? 0,
                    total: Math.max(1, (s.activeUsers ?? 0) + (s.suspendedUsers ?? 0)),
                    color: "#0C0671",
                  },
                ].map((row) => {
                  const pct = Math.round((row.value / row.total) * 100);
                  return (
                    <div key={row.label} className="space-y-1">
                      <div className="flex justify-between text-xs">
                        <span className="font-medium text-brand-dark">
                          {row.label}
                        </span>
                        <span className="font-semibold text-brand-primary">
                          {row.value} / {row.total} ({pct}%)
                        </span>
                      </div>
                      <div className="h-2 overflow-hidden rounded-full bg-brand-background">
                        <div
                          className="h-full rounded-full transition-all duration-500"
                          style={{ width: `${pct}%`, backgroundColor: row.color }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="rounded-2xl border border-brand-border bg-white p-5">
              <h3 className="text-sm font-bold text-brand-primary">
                Moderation &amp; Queue Signals
              </h3>
              <div className="mt-5 grid grid-cols-4 items-end gap-2 pt-2">
                {[
                  {
                    label: "Live Jobs",
                    val: s.publishedJobs ?? 0,
                    color: "#06B59A",
                  },
                  {
                    label: "Job Queue",
                    val: s.pendingJobApprovals ?? 0,
                    color: "#50C4FA",
                  },
                  {
                    label: "Emp Docs",
                    val: s.pendingEmployerVerifications ?? 0,
                    color: "#484DA0",
                  },
                  {
                    label: "Cred Docs",
                    val: s.pendingCredentials ?? 0,
                    color: "#0C0671",
                  },
                ].map((stem) => {
                  const maxStem = Math.max(
                    1,
                    s.publishedJobs ?? 0,
                    s.pendingJobApprovals ?? 0,
                    s.pendingEmployerVerifications ?? 0,
                    s.pendingCredentials ?? 0
                  );
                  const h = Math.max(18, Math.round((stem.val / maxStem) * 68));
                  return (
                    <div
                      key={stem.label}
                      className="flex flex-col items-center text-center"
                    >
                      <span className="text-xs font-bold text-brand-primary">
                        {stem.val}
                      </span>
                      <div className="mt-1 flex h-20 flex-col items-center justify-end">
                        <span
                          className="h-3.5 w-3.5 rounded-full border-2 border-white shadow-sm"
                          style={{ backgroundColor: stem.color }}
                        />
                        <span
                          className="w-0.5 rounded-full bg-brand-border"
                          style={{ height: `${h}%` }}
                        />
                      </div>
                      <span className="mt-1.5 truncate text-[11px] font-medium text-brand-muted">
                        {stem.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Right Rail: 3 Ring Gauges + Donut Card */}
        <div className="space-y-4">
          <MiniRingGauge
            label="Employer Verification"
            value={`${s.verifiedEmployers ?? 0} / ${s.totalEmployers ?? 0}`}
            percentage={
              (s.totalEmployers ?? 0) > 0
                ? ((s.verifiedEmployers ?? 0) / (s.totalEmployers ?? 1)) * 100
                : 0
            }
            subLabel="Verified organizations"
            color="#06B59A"
          />
          <MiniRingGauge
            label="Professional Verification"
            value={`${s.verifiedProfessionals ?? 0} / ${s.totalJobSeekers ?? 0}`}
            percentage={
              (s.totalJobSeekers ?? 0) > 0
                ? ((s.verifiedProfessionals ?? 0) / (s.totalJobSeekers ?? 1)) *
                  100
                : 0
            }
            subLabel="Verified clinicians"
            color="#50C4FA"
          />
          <MiniRingGauge
            label="Active Account Rate"
            value={`${s.activeUsers ?? 0} Active`}
            percentage={
              (s.activeUsers ?? 0) + (s.suspendedUsers ?? 0) > 0
                ? ((s.activeUsers ?? 0) /
                    ((s.activeUsers ?? 0) + (s.suspendedUsers ?? 0))) *
                  100
                : 0
            }
            subLabel={`${s.suspendedUsers ?? 0} suspended`}
            color="#0C0671"
          />

          <div className="rounded-2xl border border-brand-border bg-white p-5">
            <div className="mb-3 flex items-center justify-between gap-2">
              <p className="text-xs font-bold uppercase tracking-wider text-brand-primary">
                {donutTab === "PLATFORM" ? "Platform Composition" : "Pending Queues"}
              </p>
              <div className="flex gap-1 rounded-lg border border-brand-border bg-brand-background p-0.5">
                <button
                  type="button"
                  onClick={() => setDonutTab("PLATFORM")}
                  className={`rounded-md px-2 py-0.5 text-[11px] font-semibold transition-colors ${
                    donutTab === "PLATFORM"
                      ? "bg-white text-brand-primary shadow-2xs"
                      : "text-brand-muted hover:text-brand-primary"
                  }`}
                >
                  Platform
                </button>
                <button
                  type="button"
                  onClick={() => setDonutTab("QUEUES")}
                  className={`rounded-md px-2 py-0.5 text-[11px] font-semibold transition-colors ${
                    donutTab === "QUEUES"
                      ? "bg-white text-brand-primary shadow-2xs"
                      : "text-brand-muted hover:text-brand-primary"
                  }`}
                >
                  Queues
                </button>
              </div>
            </div>

            {donutTab === "PLATFORM" ? (
              <InteractiveDonutChart
                centerLabel="Users"
                centerValue={(s.totalJobSeekers ?? 0) + (s.totalEmployers ?? 0)}
                segments={[
                  { label: "Job Seekers", value: s.totalJobSeekers ?? 0, color: "#50C4FA" },
                  { label: "Employers", value: s.totalEmployers ?? 0, color: "#0C0671" },
                  { label: "Active Plans", value: s.activeSubscriptions ?? 0, color: "#06B59A" },
                  { label: "Live Jobs", value: s.publishedJobs ?? 0, color: "#484DA0" },
                ]}
              />
            ) : (
              <InteractiveDonutChart
                centerLabel="Pending"
                centerValue={
                  (s.pendingEmployerVerifications ?? 0) +
                  (s.pendingCredentials ?? 0) +
                  (s.pendingJobApprovals ?? 0)
                }
                emptyMessage="All moderation queues are clear."
                segments={[
                  { label: "Employer Docs", value: s.pendingEmployerVerifications ?? 0, color: "#50C4FA" },
                  { label: "Credentials", value: s.pendingCredentials ?? 0, color: "#0C0671" },
                  { label: "Job Approvals", value: s.pendingJobApprovals ?? 0, color: "#06B59A" },
                  { label: "Expiring Plans", value: s.expiringSubscriptions ?? 0, color: "#484DA0" },
                ]}
              />
            )}
          </div>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.label}
              href={card.href}
              className="rounded-2xl border border-slate-200 bg-white p-5 transition hover:border-emerald-300"
            >
              <div
                className={`flex h-11 w-11 items-center justify-center rounded-xl ${card.color}`}
              >
                <Icon size={22} />
              </div>
              <p className="mt-4 text-xs font-medium text-slate-500">
                {card.label}
              </p>
              <p className="mt-1 text-2xl font-semibold text-brand-dark">
                {card.value}
              </p>
              <p className="mt-1 text-xs text-slate-400">{card.sub}</p>
            </Link>
          );
        })}
      </section>

      <section className="grid gap-4 sm:grid-cols-3">
        <Link
          href="/admin/employer-verification"
          className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-4 hover:border-emerald-300"
        >
          <div>
            <p className="text-xs text-slate-500">Employer Verifications Pending</p>
            <p className="mt-1 text-xl font-semibold text-brand-dark">
              {s.pendingEmployerVerifications ?? 0}
            </p>
          </div>
          <Building2 size={20} className="text-brand-secondary" />
        </Link>
        <Link
          href="/admin/applications"
          className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-4 hover:border-emerald-300"
        >
          <div>
            <p className="text-xs text-slate-500">Applications & Events</p>
            <p className="mt-1 text-xl font-semibold text-brand-dark">
              {s.totalApplications ?? 0} apps · {s.upcomingEvents ?? 0} events
            </p>
          </div>
          <ClipboardList size={20} className="text-brand-secondary" />
        </Link>
        <Link
          href="/admin/audit-logs"
          className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-4 hover:border-emerald-300"
        >
          <div>
            <p className="text-xs text-slate-500">Audit Trail</p>
            <p className="mt-1 text-sm font-semibold text-brand-secondary">
              Inspect Admin Actions
            </p>
          </div>
          <History size={20} className="text-brand-secondary" />
        </Link>
      </section>

      {/* Centralized Approval Centre */}
      <section className="rounded-2xl border border-brand-border bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold text-brand-primary">
              Centralized Approval Centre
            </h2>
            <p className="mt-0.5 text-xs text-brand-muted">
              Review pending verification, content, and moderation queues from one place.
            </p>
          </div>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {[
            {
              label: "Employer Verification",
              count: s.pendingEmployerVerifications ?? 0,
              href: "/admin/employer-verification",
              icon: UserCheck,
            },
            {
              label: "Credential Verification",
              count: s.pendingCredentials ?? 0,
              href: "/admin/credential-verification",
              icon: ShieldCheck,
            },
            {
              label: "Job Approvals",
              count: s.pendingJobApprovals ?? 0,
              href: "/admin/jobs",
              icon: BriefcaseBusiness,
            },
            {
              label: "Healthcare News",
              count: null,
              href: "/admin/news",
              icon: Newspaper,
            },
            {
              label: "Events & Courses",
              count: null,
              href: "/admin/events",
              icon: GraduationCap,
            },
            {
              label: "Refer & Earn Rewards",
              count: null,
              href: "/admin/referrals",
              icon: Gift,
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className="flex items-center justify-between rounded-xl border border-brand-border bg-brand-background/60 p-3.5 transition-colors hover:border-brand-accent hover:bg-brand-ice-blue"
              >
                <div className="flex items-center gap-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-white text-[#50C4FA] shadow-2xs">
                    <Icon size={18} />
                  </span>
                  <div>
                    <p className="text-xs font-bold text-brand-primary">
                      {item.label}
                    </p>
                    <p className="text-[11px] text-brand-muted">
                      {item.count !== null ? `${item.count} pending` : "Review queue"}
                    </p>
                  </div>
                </div>
                <ArrowRight size={15} className="text-brand-muted" />
              </Link>
            );
          })}
        </div>
      </section>

      {/* System Health & Quick Reports */}
      <section className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-brand-border bg-white p-6">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-base font-bold text-brand-primary">
              <Activity size={18} className="text-[#06B59A]" />
              System Health
            </h2>
            <span
              className={`rounded-full px-3 py-1 text-xs font-semibold ${
                healthStatus?.status === "UNAVAILABLE"
                  ? "bg-red-50 text-red-700"
                  : "bg-brand-mint text-brand-dark-teal"
              }`}
            >
              {healthStatus?.status || "Checking..."}
            </span>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-3 text-xs">
            <div className="rounded-xl border border-brand-border bg-brand-background/60 p-3">
              <p className="text-brand-muted">Backend API</p>
              <p className="mt-1 font-bold text-brand-primary">
                {healthStatus?.status === "UNAVAILABLE" ? "Offline" : "Operational"}
              </p>
            </div>
            <div className="rounded-xl border border-brand-border bg-brand-background/60 p-3">
              <p className="text-brand-muted">Database</p>
              <p className="mt-1 font-bold text-brand-primary">
                {healthStatus?.database || "Connected"}
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-brand-border bg-white p-6">
          <h2 className="flex items-center gap-2 text-base font-bold text-brand-primary">
            <FileSpreadsheet size={18} className="text-[#50C4FA]" />
            Quick Reports &amp; Exports
          </h2>
          <p className="mt-1 text-xs text-brand-muted">
            Access platform analytics, confirmed revenue ledgers, and audit exports.
          </p>
          <div className="mt-4 flex flex-wrap gap-2.5">
            <Link
              href="/admin/reports"
              className="rounded-xl bg-brand-primary px-4 py-2 text-xs font-semibold text-white hover:bg-brand-indigo"
            >
              Reports &amp; CSV Export
            </Link>
            <Link
              href="/admin/payments"
              className="rounded-xl border border-brand-soft-sky bg-brand-ice-blue px-4 py-2 text-xs font-semibold text-brand-primary hover:bg-brand-pale-blue"
            >
              Payment Ledger
            </Link>
            <Link
              href="/admin/audit-logs"
              className="rounded-xl border border-brand-border px-4 py-2 text-xs font-semibold text-brand-dark hover:bg-brand-background"
            >
              Audit Logs
            </Link>
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-6">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-brand-dark">
            Recent Platform Activity
          </h2>
          <Link
            href="/admin/audit-logs"
            className="text-xs font-semibold text-brand-secondary hover:underline"
          >
            All Audit Logs
          </Link>
        </div>

        {data.recentActivity.length === 0 ? (
          <p className="mt-4 text-sm text-slate-500">
            No administrative audit events recorded yet.
          </p>
        ) : (
          <div className="mt-4 divide-y divide-slate-100">
            {data.recentActivity.map((item) => (
              <div
                key={item.id}
                className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm"
              >
                <div>
                  <span className="font-semibold text-brand-dark">
                    {item.action}
                  </span>
                  <span className="ml-2 text-xs text-slate-500">
                    {item.entityType}
                    {item.entityId ? ` (${item.entityId.slice(0, 8)}...)` : ""} · by{" "}
                    {item.actorName}
                  </span>
                </div>
                <span className="text-xs text-slate-400">
                  {new Date(item.createdAt).toLocaleString("en-IN")}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

