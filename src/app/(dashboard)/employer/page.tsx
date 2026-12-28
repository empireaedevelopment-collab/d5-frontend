"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  BriefcaseBusiness,
  ClipboardList,
  CalendarClock,
  MessageSquare,
  Bell,
  PlusCircle,
  ShieldCheck,
  AlertCircle,
  ArrowRight,
  UserCheck,
  Loader2,
  CreditCard,
  BarChart3,
  Gift,
  Search,
} from "lucide-react";
import {
  employerService,
  type EmployerOverviewDto,
} from "@/services/employerService";
import InteractiveBarChart from "@/components/dashboard/common/InteractiveBarChart";
import InteractiveDonutChart from "@/components/dashboard/common/InteractiveDonutChart";
import MembershipProgressCard from "@/components/dashboard/common/MembershipProgressCard";
import MiniInterviewCalendar from "@/components/dashboard/common/MiniInterviewCalendar";
import DateRangeFilter from "@/components/dashboard/common/DateRangeFilter";

export default function EmployerOverviewPage() {
  const [data, setData] = useState<EmployerOverviewDto | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [chartTab, setChartTab] = useState<"PIPELINE" | "JOBS">("PIPELINE");
  const [weekRange, setWeekRange] = useState<"2W" | "4W">("4W");

  async function loadOverview() {
    try {
      setLoading(true);
      setError("");
      const overview = await employerService.getOverview();
      setData(overview);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to load employer overview."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const id = window.setTimeout(() => void loadOverview(), 0);
    return () => window.clearTimeout(id);
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center rounded-2xl border border-slate-200 bg-white py-20 text-sm text-slate-500">
        <Loader2 size={22} className="mr-2 animate-spin text-brand-secondary" />
        Loading employer overview...
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-700">
        <div className="flex items-center gap-2 font-semibold">
          <AlertCircle size={18} />
          {error || "Unable to load employer overview."}
        </div>
        <button
          type="button"
          onClick={() => void loadOverview()}
          className="mt-4 rounded-xl bg-brand-primary px-4 py-2 text-xs font-semibold text-white"
        >
          Retry
        </button>
      </div>
    );
  }

  const membership = data.membership;
  const expiryText = membership?.endsAt
    ? new Date(membership.endsAt).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : "No active expiry";
  const jobQuotaText = !membership?.hasActivePlan
    ? "No active plan"
    : membership.isUnlimitedJobPosts
      ? "Unlimited postings"
      : `${membership.jobPostsRemaining ?? 0} of ${membership.jobPostLimit} remaining (${membership.jobPostsReserved} pending)`;

  const statCards = [
    {
      label: "Active Jobs",
      value: data.stats.publishedJobs,
      sub: `${data.stats.draftJobs} draft · ${data.stats.pendingApprovalJobs ?? 0} pending · ${data.stats.closedJobs} closed`,
      icon: BriefcaseBusiness,
      color: "bg-brand-mint text-brand-dark-teal",
    },
    {
      label: "Total Applicants",
      value: data.stats.totalApplications,
      sub: `${data.stats.applicationsLast7Days ?? 0} in last 7 days · ${data.stats.underReviewApplications} under review`,
      icon: ClipboardList,
      color: "bg-brand-ice-blue text-brand-deep-sky",
    },
    {
      label: "Shortlisted & Hired",
      value: data.stats.shortlistedCandidates,
      sub: `${data.stats.selectedCandidates} hired / selected`,
      icon: UserCheck,
      color: "bg-amber-50 text-amber-700",
    },
    {
      label: "Upcoming Interviews",
      value: data.stats.upcomingInterviews,
      sub: `${data.stats.totalInterviews ?? 0} total · ${data.stats.unreadMessages} unread msgs`,
      icon: CalendarClock,
      color: "bg-brand-lavender text-brand-primary",
    },
  ];

  const verificationColors: Record<string, string> = {
    VERIFIED: "bg-brand-mint text-brand-dark-teal border-brand-secondary/30",
    UNDER_REVIEW: "bg-brand-ice-blue text-brand-deep-sky border-brand-soft-sky",
    REJECTED: "bg-red-50 text-red-700 border-red-200",
    PENDING: "bg-amber-50 text-amber-700 border-amber-200",
  };

  const weeklySeries =
    weekRange === "2W"
      ? (data.weeklyApplications ?? []).slice(-2)
      : (data.weeklyApplications ?? []);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight text-brand-dark">
            {data.organizationName || "Employer Dashboard"}
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Welcome back, {data.contactName}. Track postings, candidates, and
            scheduled interviews.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Link
            href="/employer/verification"
            className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold ${
              verificationColors[data.verificationStatus] ||
              verificationColors.PENDING
            }`}
          >
            <ShieldCheck size={15} />
            Verification: {data.verificationStatus.replace("_", " ")}
          </Link>

          <Link
            href="/employer/post-job"
            className="inline-flex items-center gap-2 rounded-xl bg-brand-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-indigo"
          >
            <PlusCircle size={17} />
            Post a Job
          </Link>
        </div>
      </div>

      {/* First Section: Interactive Recruitment Analytics */}
      <section className="rounded-2xl border border-brand-border bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="flex items-center gap-2 text-lg font-bold text-brand-primary">
              <BarChart3 size={19} className="text-[#50C4FA]" />
              Interactive Recruitment Analytics
            </h2>
            <p className="mt-0.5 text-xs text-brand-muted">
              Weekly applications ({data.stats.applicationsLast7Days ?? 0} in last 7 days) and live pipeline breakdown.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <DateRangeFilter
              ariaLabel="Application trend range"
              options={[
                { label: "2W", value: "2W" },
                { label: "4W", value: "4W" },
              ]}
              value={weekRange}
              onChange={setWeekRange}
            />
            <Link
              href="/employer/analytics"
              className="text-xs font-semibold text-brand-deep-sky hover:underline"
            >
              Full Analytics
            </Link>
          </div>
        </div>

        <div className="mt-5 grid gap-6 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:items-center">
          <InteractiveBarChart
            items={weeklySeries.map((w) => ({
              label: w.label,
              value: w.count,
              subLabel: "Applications",
            }))}
            valueFormatter={(v) => `${v} application${v === 1 ? "" : "s"}`}
          />

          <div className="rounded-xl border border-brand-border bg-brand-background/50 p-4">
            <div className="mb-3 flex items-center justify-between gap-2">
              <p className="text-xs font-bold uppercase tracking-wider text-brand-primary">
                {chartTab === "PIPELINE" ? "Application Pipeline" : "Job Portfolio"}
              </p>
              <div className="flex gap-1 rounded-lg border border-brand-border bg-white p-0.5">
                <button
                  type="button"
                  onClick={() => setChartTab("PIPELINE")}
                  className={`rounded-md px-2 py-0.5 text-[11px] font-semibold transition-colors ${
                    chartTab === "PIPELINE"
                      ? "bg-brand-lavender text-brand-primary"
                      : "text-brand-muted hover:text-brand-primary"
                  }`}
                >
                  Pipeline
                </button>
                <button
                  type="button"
                  onClick={() => setChartTab("JOBS")}
                  className={`rounded-md px-2 py-0.5 text-[11px] font-semibold transition-colors ${
                    chartTab === "JOBS"
                      ? "bg-brand-lavender text-brand-primary"
                      : "text-brand-muted hover:text-brand-primary"
                  }`}
                >
                  Jobs
                </button>
              </div>
            </div>

            {chartTab === "PIPELINE" ? (
              <InteractiveDonutChart
                centerLabel="Applicants"
                centerValue={data.stats.totalApplications}
                emptyMessage="Candidate applications will appear here."
                segments={[
                  { label: "Submitted", value: data.applicationStatusDistribution.SUBMITTED || 0, color: "#50C4FA" },
                  { label: "Under Review", value: data.applicationStatusDistribution.UNDER_REVIEW || 0, color: "#484DA0" },
                  { label: "Shortlisted", value: data.applicationStatusDistribution.SHORTLISTED || 0, color: "#06B59A" },
                  { label: "Interview / Selected", value: (data.applicationStatusDistribution.INTERVIEW_SCHEDULED || 0) + (data.applicationStatusDistribution.SELECTED || 0), color: "#0C0671" },
                ]}
              />
            ) : (
              <InteractiveDonutChart
                centerLabel="Jobs"
                centerValue={data.stats.totalJobs}
                emptyMessage="Post your first job to see portfolio distribution."
                segments={[
                  { label: "Published", value: data.jobStatusDistribution.PUBLISHED || 0, color: "#06B59A" },
                  { label: "Pending Approval", value: data.jobStatusDistribution.PENDING_APPROVAL || 0, color: "#50C4FA" },
                  { label: "Draft", value: data.jobStatusDistribution.DRAFT || 0, color: "#484DA0" },
                  { label: "Paused / Closed", value: (data.jobStatusDistribution.PAUSED || 0) + (data.jobStatusDistribution.CLOSED || 0), color: "#0C0671" },
                ]}
              />
            )}
          </div>
        </div>
      </section>

      {/* Primary KPIs */}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="rounded-2xl border border-slate-200 bg-white p-5"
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
            </div>
          );
        })}
      </section>

      {/* Secondary Metrics */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Link
          href="/employer/membership"
          className="rounded-xl border border-brand-border bg-white p-4 transition-colors hover:border-brand-accent"
        >
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs text-slate-500">Membership &amp; Expiry</p>
            <CreditCard size={16} className="text-brand-deep-sky" />
          </div>
          <p className="mt-1 text-base font-semibold text-brand-dark">
            {membership?.hasActivePlan
              ? membership.planName || "Active Plan"
              : "No Active Plan"}
          </p>
          <p className="mt-0.5 text-[11px] text-slate-500">
            Expiry: {expiryText}
          </p>
        </Link>
        <div className="rounded-xl border border-brand-border bg-white p-4">
          <p className="text-xs text-slate-500">Remaining Job Quota</p>
          <p className="mt-1 text-base font-semibold text-brand-dark-teal">
            {jobQuotaText}
          </p>
          <p className="mt-0.5 text-[11px] text-slate-500">
            Pending Approval: {data.stats.pendingApprovalJobs ?? 0} · Rejected:{" "}
            {data.stats.rejectedJobs ?? 0}
          </p>
        </div>
        <Link
          href="/employer/messages"
          className="flex items-center justify-between rounded-xl border border-brand-border bg-white p-4 transition-colors hover:border-brand-accent"
        >
          <div>
            <p className="text-xs text-slate-500">Unread Messages</p>
            <p className="mt-1 text-lg font-semibold text-brand-dark">
              {data.stats.unreadMessages}
            </p>
          </div>
          <MessageSquare size={20} className="text-brand-deep-sky" />
        </Link>
        <Link
          href="/employer/notifications"
          className="flex items-center justify-between rounded-xl border border-brand-border bg-white p-4 transition-colors hover:border-brand-accent"
        >
          <div>
            <p className="text-xs text-slate-500">Unread Notifications</p>
            <p className="mt-1 text-lg font-semibold text-brand-dark">
              {data.stats.unreadNotifications}
            </p>
          </div>
          <Bell size={20} className="text-brand-deep-sky" />
        </Link>
      </section>

      {/* Membership Tracker & Quick Actions */}
      <section className="grid gap-6 lg:grid-cols-[340px_minmax(0,1fr)]">
        <MembershipProgressCard
          planName={membership?.planName}
          hasActivePlan={Boolean(membership?.hasActivePlan)}
          endsAt={membership?.endsAt}
          quotaLabel="Job Postings Used"
          used={membership?.jobPostsUsed ?? 0}
          limit={membership?.jobPostLimit ?? 0}
          isUnlimited={Boolean(membership?.isUnlimitedJobPosts)}
          href="/employer/membership"
        />

        <div className="rounded-2xl border border-brand-border bg-white p-5">
          <h2 className="text-base font-bold text-brand-primary">
            Quick Actions
          </h2>
          <p className="mt-0.5 text-xs text-brand-muted">
            Jump directly to your most-used recruitment tools.
          </p>
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
            {[
              { label: "Post New Job", href: "/employer/post-job", icon: PlusCircle },
              { label: "Find Talent", href: "/employer/talent", icon: Search },
              { label: "View Applicants", href: "/employer/applications", icon: ClipboardList },
              { label: "Schedule Interview", href: "/employer/interviews", icon: CalendarClock },
              { label: "Open Messages", href: "/employer/messages", icon: MessageSquare },
              { label: "Refer & Earn", href: "/employer/referrals", icon: Gift },
            ].map((act) => {
              const Icon = act.icon;
              return (
                <Link
                  key={act.href}
                  href={act.href}
                  className="flex items-center gap-2.5 rounded-xl border border-brand-border bg-brand-background/60 px-3.5 py-3 text-xs font-semibold text-brand-primary transition-colors hover:border-brand-accent hover:bg-brand-ice-blue"
                >
                  <Icon size={16} className="shrink-0 text-[#50C4FA]" />
                  <span className="truncate">{act.label}</span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Interactive Recruitment Pipeline */}
      <section className="rounded-2xl border border-brand-border bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold text-brand-primary">
              Recruitment Pipeline
            </h2>
            <p className="mt-0.5 text-xs text-brand-muted">
              Scroll horizontally to review candidates by stage. Manage status updates safely inside Applications.
            </p>
          </div>
          <Link
            href="/employer/applications"
            className="text-xs font-semibold text-brand-deep-sky hover:underline"
          >
            Manage Pipeline
          </Link>
        </div>

        <div className="no-scrollbar mt-4 flex gap-4 overflow-x-auto pb-2">
          {[
            { key: "SUBMITTED", label: "Applied" },
            { key: "UNDER_REVIEW", label: "Under Review" },
            { key: "SHORTLISTED", label: "Shortlisted" },
            { key: "INTERVIEW_SCHEDULED", label: "Interview" },
            { key: "SELECTED", label: "Selected" },
          ].map((col) => {
            const stageApps = data.recentApplications.filter(
              (a) => a.status === col.key
            );
            const totalInStage =
              data.applicationStatusDistribution[col.key] ?? stageApps.length;

            return (
              <div
                key={col.key}
                className="min-w-[230px] flex-1 rounded-xl border border-brand-border bg-brand-background/70 p-3"
              >
                <div className="flex items-center justify-between border-b border-brand-border pb-2">
                  <span className="text-xs font-bold text-brand-primary">
                    {col.label}
                  </span>
                  <span className="rounded-full bg-brand-pale-blue px-2 py-0.5 text-[11px] font-bold text-brand-deep-sky">
                    {totalInStage}
                  </span>
                </div>

                <div className="mt-3 space-y-2.5">
                  {stageApps.length === 0 ? (
                    <p className="py-4 text-center text-[11px] text-brand-muted">
                      No recent candidates in this stage
                    </p>
                  ) : (
                    stageApps.slice(0, 3).map((app) => (
                      <div
                        key={app.id}
                        className="rounded-xl border border-brand-border bg-white p-3"
                      >
                        <p className="truncate text-xs font-bold text-brand-primary">
                          {app.candidateName}
                        </p>
                        <p className="mt-0.5 truncate text-[11px] text-brand-muted">
                          {app.candidateDesignation || "Healthcare Professional"}
                        </p>
                        <p className="mt-1 truncate text-[11px] font-medium text-brand-dark">
                          {app.jobTitle}
                        </p>
                        <Link
                          href="/employer/applications"
                          className="mt-2 inline-flex items-center gap-1 text-[11px] font-semibold text-brand-deep-sky hover:underline"
                        >
                          View Candidate
                          <ArrowRight size={11} />
                        </Link>
                      </div>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Distribution Charts */}
      <section className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-brand-border bg-white p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-brand-primary">
              Job Portfolio Status
            </h2>
            <Link
              href="/employer/jobs"
              className="text-xs font-semibold text-brand-deep-sky hover:underline"
            >
              Manage Jobs
            </Link>
          </div>
          <InteractiveDonutChart
            centerLabel="Jobs"
            centerValue={data.stats.totalJobs}
            emptyMessage="Post your first job to see portfolio distribution."
            segments={[
              { label: "Published", value: data.jobStatusDistribution.PUBLISHED || 0, color: "#06B59A" },
              { label: "Pending Approval", value: data.jobStatusDistribution.PENDING_APPROVAL || 0, color: "#50C4FA" },
              { label: "Draft", value: data.jobStatusDistribution.DRAFT || 0, color: "#484DA0" },
              { label: "Paused / Closed", value: (data.jobStatusDistribution.PAUSED || 0) + (data.jobStatusDistribution.CLOSED || 0), color: "#0C0671" },
            ]}
          />
        </div>

        <div className="rounded-2xl border border-brand-border bg-white p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-brand-primary">
              Application Pipeline Breakdown
            </h2>
            <Link
              href="/employer/analytics"
              className="text-xs font-semibold text-brand-deep-sky hover:underline"
            >
              Full Analytics
            </Link>
          </div>
          <InteractiveDonutChart
            centerLabel="Applicants"
            centerValue={data.stats.totalApplications}
            emptyMessage="Candidate applications will appear here."
            segments={[
              { label: "Submitted", value: data.applicationStatusDistribution.SUBMITTED || 0, color: "#50C4FA" },
              { label: "Under Review", value: data.applicationStatusDistribution.UNDER_REVIEW || 0, color: "#484DA0" },
              { label: "Shortlisted", value: data.applicationStatusDistribution.SHORTLISTED || 0, color: "#06B59A" },
              { label: "Interview / Selected", value: (data.applicationStatusDistribution.INTERVIEW_SCHEDULED || 0) + (data.applicationStatusDistribution.SELECTED || 0), color: "#0C0671" },
            ]}
          />
        </div>
      </section>

      {/* Recent Applications & Upcoming Interview Calendar */}
      <section className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="rounded-2xl border border-brand-border bg-white p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-brand-primary">
              Recent Applications
            </h2>
            <Link
              href="/employer/applications"
              className="inline-flex items-center gap-1 text-xs font-semibold text-brand-deep-sky hover:underline"
            >
              View All
              <ArrowRight size={14} />
            </Link>
          </div>

          {data.recentApplications.length > 0 ? (
            <div className="mt-4 divide-y divide-slate-100">
              {data.recentApplications.map((app) => (
                <div
                  key={app.id}
                  className="flex items-center justify-between gap-3 py-3"
                >
                  <div className="min-w-0">
                    <p className="truncate font-medium text-brand-dark">
                      {app.candidateName}
                    </p>
                    <p className="truncate text-xs text-slate-500">
                      {app.candidateDesignation} · {app.jobTitle}
                    </p>
                  </div>
                  <span className="shrink-0 rounded-full bg-brand-mint px-2.5 py-1 text-xs font-medium text-brand-dark-teal">
                    {app.status.replace(/_/g, " ")}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="mt-4 text-sm text-slate-500">
              No candidate applications received yet.
            </p>
          )}
        </div>

        <MiniInterviewCalendar
          interviews={data.upcomingInterviews.map((iv) => ({
            id: iv.id,
            title: iv.candidateName,
            subtitle: `${iv.jobTitle} · ${iv.mode}`,
            scheduledAt: iv.scheduledAt,
            href: "/employer/interviews",
          }))}
          viewAllHref="/employer/interviews"
        />
      </section>
    </div>
  );
}

