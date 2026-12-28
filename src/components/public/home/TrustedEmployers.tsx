import Link from "next/link";

import {
  ArrowRight,
  Building2,
  ShieldCheck,
} from "lucide-react";

import EmployerCard from "@/components/public/employers/EmployerCard";
import type { Employer } from "@/types/employer";

export default function TrustedEmployers({
  employers = [],
  loading = false,
}: {
  employers?: Employer[];
  loading?: boolean;
}) {
  return (
    <section className="bg-white py-10 sm:py-16 lg:py-24">

      <div className="mx-auto max-w-7xl px-4 sm:px-8">

        {/* Section Header */}

        <div className="mx-auto mb-8 max-w-3xl text-center sm:mb-12">

          <div className="inline-flex items-center gap-2 rounded-full bg-brand-ice-blue px-4 py-1.5 text-xs font-semibold text-brand-deep-sky sm:py-2">

            <ShieldCheck size={16} />

            CONNECT WITH HEALTHCARE LEADERS

          </div>

          <h2 className="mt-5 text-[24px] font-semibold tracking-tight text-brand-dark sm:text-[32px]">

            Trusted Healthcare{" "}

            <span className="text-brand-secondary">
              Employers
            </span>

          </h2>

          <p className="mt-4 text-sm leading-7 text-slate-500 sm:text-base">

            Discover leading hospitals, clinics, healthcare
            institutions and medical organisations.
            Find opportunities with employers that match
            your career aspirations.

          </p>

        </div>

        {/* Employer Cards */}

        {loading ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-52 animate-pulse rounded-2xl bg-slate-100" />
            ))}
          </div>
        ) : employers.length > 0 ? (
          <div className="no-scrollbar flex gap-4 overflow-x-auto snap-x snap-mandatory pb-2 sm:grid sm:grid-cols-2 sm:gap-5 sm:overflow-visible sm:pb-0 lg:grid-cols-3">
            {employers.map((employer) => (
              <div key={employer.id} className="min-w-[82%] snap-start sm:min-w-0">
                <EmployerCard employer={employer} />
              </div>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 px-6 py-14 text-center">
            <Building2 size={36} className="mx-auto text-slate-400" />
            <h3 className="mt-4 text-[17px] font-semibold text-brand-dark sm:text-[18px]">
              No Employers Listed Yet
            </h3>
            <p className="mt-2 text-sm text-slate-500">
              Healthcare organizations joining D5 Connect will appear here.
            </p>
          </div>
        )}

        {/* Bottom CTA */}

        <div className="mt-12 text-center">

          <Link
            href="/employers"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-primary px-7 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-brand-secondary"
          >

            Explore All Employers

            <ArrowRight size={18} />

          </Link>

        </div>

      </div>

    </section>
  );
}