import Link from "next/link";
import { ArrowRight, BriefcaseBusiness } from "lucide-react";

import JobCard from "@/components/public/jobs/JobCard";
import type { Job } from "@/types/job";

export default function FeaturedJobs({
  jobs = [],
  loading = false,
}: {
  jobs?: Job[];
  loading?: boolean;
}) {
  return (
    <section className="bg-brand-background py-10 sm:py-16 lg:py-24">

      <div className="mx-auto max-w-7xl px-4 sm:px-8">

        {/* Section Header */}

        <div className="mb-6 flex flex-col justify-between gap-4 sm:mb-10 sm:flex-row sm:items-end sm:gap-5">

          <div>

            <span className="text-[14px] font-semibold uppercase tracking-[0.05em] text-brand-deep-sky">
              Discover Your Next Opportunity
            </span>

            <h2 className="mt-2 text-[24px] font-semibold tracking-tight text-brand-primary sm:mt-3 sm:text-[32px]">
              Featured{" "}
              <span className="text-brand-secondary">Healthcare Jobs</span>
            </h2>

            <p className="mt-2 max-w-2xl text-sm leading-6 text-brand-muted sm:mt-3 sm:text-base sm:leading-7">
              Explore career opportunities from leading
              healthcare organisations and find a role
              that matches your skills and aspirations.
            </p>

          </div>

          <Link
            href="/jobs"
            className="inline-flex w-fit shrink-0 items-center gap-2 rounded-xl border border-brand-soft-sky bg-white px-4 py-2.5 text-sm font-semibold text-brand-primary transition-colors hover:bg-brand-pale-blue sm:px-5 sm:py-3"
          >
            View All Jobs
            <ArrowRight size={17} />
          </Link>

        </div>

        {/* Job Cards */}

        {loading ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-64 animate-pulse rounded-2xl bg-slate-200" />
            ))}
          </div>
        ) : jobs.length > 0 ? (
          <div className="no-scrollbar flex gap-4 overflow-x-auto snap-x snap-mandatory pb-2 sm:grid sm:grid-cols-2 sm:gap-5 sm:overflow-visible sm:pb-0 lg:grid-cols-3">
            {jobs.map((job) => (
              <div key={job.id} className="min-w-[85%] snap-start sm:min-w-0">
                <JobCard job={job} />
              </div>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-slate-200 bg-white px-6 py-14 text-center">
            <BriefcaseBusiness size={36} className="mx-auto text-slate-400" />
            <h3 className="mt-4 text-[17px] font-semibold text-brand-dark sm:text-[18px]">
              No Featured Jobs Published Yet
            </h3>
            <p className="mt-2 text-sm text-slate-500">
              Verified hospitals and clinics will publish new healthcare
              openings here soon.
            </p>
          </div>
        )}

        {/* Bottom CTA */}

        <div className="mt-12 text-center">

          <p className="text-sm text-slate-500">
            Looking for more opportunities?
          </p>

          <Link
            href="/jobs"
            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-brand-primary px-7 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-brand-secondary"
          >
            Explore All Healthcare Jobs
            <ArrowRight size={18} />
          </Link>

        </div>

      </div>

    </section>
  );
}