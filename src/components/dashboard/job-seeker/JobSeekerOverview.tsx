"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

import {
  ArrowRight,
  ArrowUpRight,
  ClipboardList,
  Bookmark,
  CalendarDays,
  Mail,
  UserRound,
  ShieldCheck,
  FileText,
  BriefcaseBusiness,
  Building2,
  MapPin,
  GraduationCap,
  Bell,
  MessageSquare,
  CheckCircle2,
  Clock3,
  Gift,
  BarChart3,
} from "lucide-react";

import { useAuth } from "@/contexts/AuthContext";
import {
  dashboardService,
  type JobSeekerOverviewData,
} from "@/services/dashboardService";
import StatCard from "@/components/dashboard/common/StatCard";
import InteractiveTrendChart from "@/components/dashboard/common/InteractiveTrendChart";
import InteractiveDonutChart from "@/components/dashboard/common/InteractiveDonutChart";
import MiniRingGauge from "@/components/dashboard/common/MiniRingGauge";
import MembershipProgressCard from "@/components/dashboard/common/MembershipProgressCard";

import type { DashboardStat } from "@/types/dashboard";

const quickActions = [
  {
    title: "Update Profile",
    description: "Manage your professional details",
    icon: UserRound,
    href: "/job-seeker/profile",
  },
  {
    title: "Upload Resume",
    description: "Manage your latest resume",
    icon: FileText,
    href: "/job-seeker/resume",
  },
  {
    title: "Verify Credentials",
    description: "Submit professional qualifications",
    icon: ShieldCheck,
    href: "/job-seeker/verification",
  },
  {
    title: "Events & Courses",
    description: "Develop your healthcare skills",
    icon: GraduationCap,
    href: "/job-seeker/events",
  },
  {
    title: "Refer & Earn",
    description: "Invite colleagues and earn rewards",
    icon: Gift,
    href: "/job-seeker/referrals",
  },
];

export default function JobSeekerOverview() {
  const { user } = useAuth();
  const [overview, setOverview] = useState<JobSeekerOverviewData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const data = await dashboardService.getJobSeekerOverview();
        if (active) setOverview(data);
      } catch {
        // Fallback to auth context name if overview temporarily unavailable
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const firstName =
    overview?.firstName ||
    user?.fullName.trim().split(/\s+/)[0] ||
    "Professional";

  const stats: DashboardStat[] = [
    {
      label: "Total Applications",
      value: loading ? "…" : overview?.stats.totalApplications ?? 0,
      description: `${overview?.stats.underReviewApplications ?? 0} under review`,
      icon: ClipboardList,
      color: "emerald",
      href: "/job-seeker/applications",
    },
    {
      label: "Shortlisted Applications",
      value: loading ? "…" : overview?.stats.shortlistedApplications ?? 0,
      description: `${overview?.stats.pendingInvitationsCount ?? 0} job invitations`,
      icon: Mail,
      color: "purple",
      href: "/job-seeker/applications",
    },
    {
      label: "Interviews",
      value: loading ? "…" : overview?.stats.upcomingInterviews ?? 0,
      description: `${overview?.stats.totalInterviews ?? 0} total · ${overview?.stats.upcomingEventsCount ?? 0} events`,
      icon: CalendarDays,
      color: "amber",
      href: "/job-seeker/applications",
    },
    {
      label: "Saved Jobs",
      value: loading ? "…" : overview?.stats.savedJobsCount ?? 0,
      description: "Your bookmarked opportunities",
      icon: Bookmark,
      color: "blue",
      href: "/job-seeker/saved-jobs",
    },
  ];

  const completion = overview?.profileCompletion ?? 0;
  const membership = overview?.membership;
  const resumeStatus = overview?.resumeStatus;
  const credentialSummary = overview?.credentialSummary;

  return (
    <div className="space-y-7">
      {/* Welcome Banner */}
      <section className="rounded-2xl border border-brand-border bg-brand-light p-5 sm:p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-brand-dark-teal">
              Your Career Workspace
            </p>

            <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-brand-primary sm:text-3xl">
              Welcome back, {firstName}!
            </h2>

            <p className="mt-1.5 text-sm leading-6 text-brand-dark">
              Discover healthcare opportunities, strengthen your professional
              profile and track your recruitment progress.
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5 shrink-0">
            <Link
              href="/job-seeker/jobs"
              className="inline-flex items-center gap-2 rounded-xl bg-brand-primary px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-indigo"
            >
              Explore Jobs
              <ArrowRight size={16} />
            </Link>

            <Link
              href="/job-seeker/messages"
              className="inline-flex items-center gap-2 rounded-xl border border-brand-border bg-white px-4 py-2.5 text-sm font-semibold text-brand-primary transition-colors hover:bg-brand-lavender"
            >
              <MessageSquare size={16} className="text-brand-secondary" />
              Messages ({overview?.stats.unreadMessagesCount ?? 0})
            </Link>
          </div>
        </div>
      </section>

      {/* Statistics */}
      <section className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        {stats.map((stat) => (
          <StatCard key={stat.label} stat={stat} />
        ))}
      </section>

      {/* Bento Analytics Model */}
      <section className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
        <div className="min-w-0 space-y-5">
          {/* Capsule Bar + Trend Line Chart */}
          <div className="rounded-2xl border border-brand-border bg-white p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="flex items-center gap-2 text-lg font-bold text-brand-primary">
                  <BarChart3 size={18} className="text-[#50C4FA]" />
                  Career Activity &amp; Application Trend
                </h2>
                <p className="mt-0.5 text-xs text-brand-muted">
                  Real-time pipeline across applications, reviews, shortlists, interviews, and saved roles.
                </p>
              </div>
              <Link
                href="/job-seeker/applications"
                className="text-xs font-semibold text-brand-deep-sky hover:underline"
              >
                View All Applications
              </Link>
            </div>

            <div className="mt-5">
              <InteractiveTrendChart
                items={[
                  {
                    label: "Applied",
                    value: overview?.stats.totalApplications ?? 0,
                    subLabel: "Total",
                  },
                  {
                    label: "In Review",
                    value: overview?.stats.underReviewApplications ?? 0,
                    subLabel: "Under Review",
                  },
                  {
                    label: "Shortlisted",
                    value: overview?.stats.shortlistedApplications ?? 0,
                    subLabel: "Shortlisted",
                  },
                  {
                    label: "Interviews",
                    value: overview?.stats.upcomingInterviews ?? 0,
                    subLabel: "Upcoming",
                  },
                  {
                    label: "Saved",
                    value: overview?.stats.savedJobsCount ?? 0,
                    subLabel: "Saved Jobs",
                  },
                ]}
              />
            </div>
          </div>

          {/* Bottom Center Breakdown: Horizontal Bars + Lollipop Dot-Stem */}
          <div className="grid gap-5 md:grid-cols-2">
            <div className="rounded-2xl border border-brand-border bg-white p-5">
              <h3 className="text-sm font-bold text-brand-primary">
                Application Stage Breakdown
              </h3>
              <div className="mt-4 space-y-3">
                {[
                  {
                    label: "Under Review",
                    count: overview?.stats.underReviewApplications ?? 0,
                    color: "#50C4FA",
                  },
                  {
                    label: "Shortlisted",
                    count: overview?.stats.shortlistedApplications ?? 0,
                    color: "#06B59A",
                  },
                  {
                    label: "Interviews",
                    count: overview?.stats.upcomingInterviews ?? 0,
                    color: "#0C0671",
                  },
                ].map((row) => {
                  const total = Math.max(1, overview?.stats.totalApplications ?? 0);
                  const pct = Math.round((row.count / total) * 100);
                  return (
                    <div key={row.label} className="space-y-1">
                      <div className="flex justify-between text-xs">
                        <span className="font-medium text-brand-dark">
                          {row.label}
                        </span>
                        <span className="font-semibold text-brand-primary">
                          {row.count} ({pct}%)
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
                Profile &amp; Engagement Signals
              </h3>
              <div className="mt-5 grid grid-cols-4 items-end gap-2 pt-2">
                {[
                  {
                    label: "Resumes",
                    val: resumeStatus?.uploadedCount ?? 0,
                    color: "#50C4FA",
                  },
                  {
                    label: "Verified",
                    val: credentialSummary?.verifiedCount ?? 0,
                    color: "#06B59A",
                  },
                  {
                    label: "Invites",
                    val: overview?.stats.pendingInvitationsCount ?? 0,
                    color: "#484DA0",
                  },
                  {
                    label: "Events",
                    val: overview?.stats.upcomingEventsCount ?? 0,
                    color: "#0C0671",
                  },
                ].map((stem) => {
                  const maxStem = Math.max(
                    1,
                    resumeStatus?.uploadedCount ?? 0,
                    credentialSummary?.verifiedCount ?? 0,
                    overview?.stats.pendingInvitationsCount ?? 0,
                    overview?.stats.upcomingEventsCount ?? 0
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
            label="Profile Completion"
            value={`${completion}%`}
            percentage={completion}
            subLabel="Required sections"
            color="#06B59A"
          />
          <MiniRingGauge
            label="Application Quota"
            value={
              membership?.isUnlimitedApplications
                ? "Unlimited"
                : `${membership?.applicationsUsed ?? 0} / ${membership?.applicationLimit ?? 0}`
            }
            percentage={
              membership?.isUnlimitedApplications
                ? 100
                : membership?.applicationLimit
                  ? ((membership.applicationsUsed ?? 0) /
                      membership.applicationLimit) *
                    100
                  : 0
            }
            subLabel={membership?.planName || "No active plan"}
            color="#50C4FA"
          />
          <MiniRingGauge
            label="Credentials Verified"
            value={`${credentialSummary?.verifiedCount ?? 0} Docs`}
            percentage={
              (credentialSummary?.verifiedCount ?? 0) +
                (credentialSummary?.pendingCount ?? 0) >
              0
                ? ((credentialSummary?.verifiedCount ?? 0) /
                    ((credentialSummary?.verifiedCount ?? 0) +
                      (credentialSummary?.pendingCount ?? 0))) *
                  100
                : 0
            }
            subLabel={overview?.verificationStatus || "PENDING"}
            color="#0C0671"
          />

          <div className="rounded-2xl border border-brand-border bg-white p-5">
            <InteractiveDonutChart
              centerLabel="Applications"
              centerValue={overview?.stats.totalApplications ?? 0}
              emptyMessage="Submit your first job application to see status breakdown."
              segments={[
                {
                  label: "Under Review",
                  value: overview?.stats.underReviewApplications ?? 0,
                  color: "#50C4FA",
                },
                {
                  label: "Shortlisted",
                  value: overview?.stats.shortlistedApplications ?? 0,
                  color: "#06B59A",
                },
                {
                  label: "Interviews",
                  value: overview?.stats.upcomingInterviews ?? 0,
                  color: "#0C0671",
                },
                {
                  label: "Saved Jobs",
                  value: overview?.stats.savedJobsCount ?? 0,
                  color: "#484DA0",
                },
              ]}
            />
          </div>
        </div>
      </section>

      {/* Main Content */}
      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
        <div className="min-w-0 space-y-6">
          {/* Recommended Jobs */}
          <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-semibold text-brand-dark">
                  Recommended Jobs
                </h2>
                <p className="mt-2 text-xs text-slate-500">
                  Live healthcare openings matching your workspace.
                </p>
              </div>

              <Link
                href="/job-seeker/jobs"
                className="flex shrink-0 items-center gap-2 text-xs font-semibold text-brand-secondary hover:underline"
              >
                View All
                <ArrowRight size={16} />
              </Link>
            </div>

            {overview && overview.recommendedJobs.length > 0 ? (
              <div className="mt-6 divide-y divide-slate-100">
                {overview.recommendedJobs.map((job) => (
                  <article
                    key={job.id}
                    className="flex flex-wrap items-center gap-4 py-5 first:pt-0 last:pb-0"
                  >
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-brand-secondary">
                      <Building2 size={23} />
                    </div>

                    <div className="min-w-0 flex-1">
                      <Link
                        href={`/job-seeker/jobs/${job.id}`}
                        className="text-sm font-semibold text-brand-dark hover:text-brand-secondary"
                      >
                        {job.title}
                      </Link>
                      <p className="mt-1 text-xs text-slate-500">
                        {job.employerName}
                      </p>
                      <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-xs text-slate-500">
                        <span className="flex items-center gap-1.5">
                          <MapPin size={14} />
                          {job.location}
                        </span>
                        <span className="flex items-center gap-1.5">
                          <BriefcaseBusiness size={14} />
                          {job.jobType.replaceAll("_", " ")}
                        </span>
                      </div>
                    </div>

                    <Link
                      href={`/job-seeker/jobs/${job.id}`}
                      className="rounded-lg border border-emerald-200 px-3 py-2.5 text-xs font-semibold text-brand-secondary hover:bg-emerald-50"
                    >
                      View Job
                    </Link>
                  </article>
                ))}
              </div>
            ) : (
              <div className="mt-6 rounded-xl border border-dashed border-slate-200 py-10 text-center text-xs text-slate-500">
                {loading
                  ? "Loading recommended jobs..."
                  : "No published jobs available right now. Check back soon."}
              </div>
            )}
          </section>

          {/* Recent Applications */}
          <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-semibold text-brand-dark">
                  Recent Applications
                </h2>
                <p className="mt-2 text-xs text-slate-500">
                  Monitor your recruitment progress.
                </p>
              </div>

              <Link
                href="/job-seeker/applications"
                className="flex items-center gap-2 text-xs font-semibold text-brand-secondary hover:underline"
              >
                View All
                <ArrowRight size={16} />
              </Link>
            </div>

            {overview && overview.recentApplications.length > 0 ? (
              <div className="mt-6 divide-y divide-slate-100">
                {overview.recentApplications.map((app) => (
                  <div
                    key={app.id}
                    className="flex flex-wrap items-center justify-between gap-3 py-4 first:pt-0 last:pb-0"
                  >
                    <div>
                      <p className="text-sm font-semibold text-brand-dark">
                        {app.jobTitle}
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        {app.employerName} · {app.location}
                      </p>
                    </div>
                    <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                      {app.status.replaceAll("_", " ")}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="mt-6 rounded-xl border border-dashed border-slate-200 py-10 text-center">
                <ClipboardList
                  size={36}
                  strokeWidth={1.5}
                  className="mx-auto text-slate-300"
                />
                <h3 className="mt-4 text-sm font-semibold text-brand-dark">
                  No applications submitted yet
                </h3>
                <p className="mx-auto mt-2 max-w-xs px-4 text-xs leading-6 text-slate-500">
                  Explore available healthcare jobs and submit your first
                  application.
                </p>
              </div>
            )}
          </section>
        </div>

        {/* Right Sidebar */}
        <aside className="space-y-6">
          {/* Membership & Application Quota */}
          <MembershipProgressCard
            planName={membership?.planName}
            hasActivePlan={Boolean(membership?.hasActivePlan)}
            endsAt={membership?.endsAt}
            quotaLabel="Applications Used"
            used={membership?.applicationsUsed ?? 0}
            limit={membership?.applicationLimit ?? 0}
            isUnlimited={Boolean(membership?.isUnlimitedApplications)}
            href="/job-seeker/membership"
          />

          {/* Profile Completion */}
          <section className="rounded-2xl border border-brand-border bg-white p-6">
            <div className="flex items-center justify-between">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-ice-blue text-brand-deep-sky">
                <UserRound size={22} />
              </div>

              <span className="rounded-full border border-brand-soft-sky bg-brand-ice-blue px-3 py-1 text-xs font-semibold text-brand-primary">
                {completion}% Complete
              </span>
            </div>

            <h2 className="mt-4 text-lg font-semibold text-brand-dark">
              Profile Completion
            </h2>

            <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-brand-secondary transition-all"
                style={{ width: `${completion}%` }}
              />
            </div>

            <div className="mt-4 space-y-2 text-xs">
              <Link
                href="/job-seeker/profile"
                className="flex items-center justify-between rounded-lg bg-brand-background px-3 py-2 text-brand-dark transition-colors hover:bg-brand-ice-blue"
              >
                <span>Personal &amp; Career Details</span>
                <span className="font-semibold text-brand-deep-sky">
                  {completion >= 80 ? "Strong" : "Update"}
                </span>
              </Link>
              <Link
                href="/job-seeker/resume"
                className="flex items-center justify-between rounded-lg bg-brand-background px-3 py-2 text-brand-dark transition-colors hover:bg-brand-ice-blue"
              >
                <span>Resume Availability</span>
                <span className={`font-semibold ${resumeStatus?.hasResume ? "text-brand-dark-teal" : "text-amber-700"}`}>
                  {resumeStatus?.hasResume ? "Uploaded" : "Missing"}
                </span>
              </Link>
              <Link
                href="/job-seeker/verification"
                className="flex items-center justify-between rounded-lg bg-brand-background px-3 py-2 text-brand-dark transition-colors hover:bg-brand-ice-blue"
              >
                <span>Credential Verification</span>
                <span className="font-semibold text-brand-primary">
                  {credentialSummary?.verificationStatus || overview?.verificationStatus || "PENDING"}
                </span>
              </Link>
            </div>

            <Link
              href="/job-seeker/profile"
              className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-brand-primary px-4 py-3 text-xs font-semibold text-white transition-colors hover:bg-brand-indigo"
            >
              Complete Profile
              <ArrowRight size={16} />
            </Link>
          </section>

          {/* Resume & Credential Verification */}
          <section className="rounded-2xl border border-brand-soft-sky bg-brand-ice-blue/70 p-6">
            <div className="flex items-center justify-between">
              <ShieldCheck size={28} className="text-brand-primary" />
              <span className="rounded-full border border-brand-soft-sky bg-white px-2.5 py-1 text-[11px] font-semibold text-brand-primary">
                {overview?.verificationStatus || "PENDING"}
              </span>
            </div>

            <h2 className="mt-4 text-lg font-semibold text-brand-dark">
              Resume &amp; Verification
            </h2>

            <div className="mt-3 space-y-2 text-xs text-slate-700">
              <div className="flex items-center justify-between gap-2 rounded-lg bg-white/90 px-3 py-2">
                <span className="flex items-center gap-1.5 font-medium">
                  <FileText size={14} className="text-brand-deep-sky" />
                  Resume Status
                </span>
                <span
                  className={`font-semibold ${
                    resumeStatus?.hasResume ? "text-brand-dark-teal" : "text-amber-700"
                  }`}
                >
                  {resumeStatus?.hasResume
                    ? `${resumeStatus.uploadedCount} Uploaded`
                    : "Not Uploaded"}
                </span>
              </div>

              <div className="flex items-center justify-between gap-2 rounded-lg bg-white/90 px-3 py-2">
                <span className="flex items-center gap-1.5 font-medium">
                  {credentialSummary?.verificationStatus === "VERIFIED" ? (
                    <CheckCircle2 size={14} className="text-brand-secondary" />
                  ) : (
                    <Clock3 size={14} className="text-amber-600" />
                  )}
                  Credentials
                </span>
                <span className="font-semibold text-slate-800">
                  {credentialSummary?.verifiedCount ?? 0} verified ·{" "}
                  {credentialSummary?.pendingCount ?? 0} pending
                </span>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap gap-4">
              <Link
                href="/job-seeker/resume"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-primary hover:underline"
              >
                Manage Resume
                <ArrowUpRight size={15} />
              </Link>
              <Link
                href="/job-seeker/verification"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-deep-sky hover:underline"
              >
                Manage Verification
                <ArrowUpRight size={15} />
              </Link>
            </div>
          </section>

          {/* Recent Notifications */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-brand-dark">
                Recent Notifications
              </h2>
              <Link
                href="/job-seeker/notifications"
                className="text-xs font-semibold text-brand-secondary hover:underline"
              >
                View All
              </Link>
            </div>

            {overview && overview.recentNotifications.length > 0 ? (
              <div className="mt-4 space-y-3">
                {overview.recentNotifications.slice(0, 3).map((n) => (
                  <div
                    key={n.id}
                    className="rounded-xl border border-slate-100 bg-slate-50 p-3 text-xs"
                  >
                    <p className="font-semibold text-brand-dark">{n.title}</p>
                    <p className="mt-1 text-slate-500">{n.message}</p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="mt-4 flex items-center gap-2 text-xs text-slate-400">
                <Bell size={15} />
                No recent notifications
              </div>
            )}
          </section>
        </aside>
      </div>

      {/* Quick Actions */}
      <section>
        <h2 className="text-xl font-semibold text-brand-dark">Quick Actions</h2>

        <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {quickActions.map((action) => {
            const Icon = action.icon;

            return (
              <Link
                key={action.title}
                href={action.href}
                className="group rounded-2xl border border-brand-border bg-white p-5 transition-all hover:border-brand-accent hover:shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-ice-blue text-brand-deep-sky">
                    <Icon size={22} />
                  </div>

                  <ArrowUpRight
                    size={18}
                    className="text-slate-400 group-hover:text-brand-primary"
                  />
                </div>

                <h3 className="mt-5 text-sm font-semibold text-brand-dark">
                  {action.title}
                </h3>

                <p className="mt-2 text-xs leading-6 text-slate-500">
                  {action.description}
                </p>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
