import Link from "next/link";

import {
  ArrowRight,
  UsersRound,
} from "lucide-react";

import ProfessionalCard from "@/components/public/professionals/ProfessionalCard";
import type { Professional } from "@/types/professional";

export default function FeaturedProfessionals({
  professionals = [],
  loading = false,
}: {
  professionals?: Professional[];
  loading?: boolean;
}) {
  return (
    <section className="bg-brand-background py-10 sm:py-16 lg:py-24">

      <div className="mx-auto max-w-7xl px-4 sm:px-8">

        {/* Section Header */}

        <div className="mx-auto mb-8 max-w-3xl text-center sm:mb-12">

          <div className="inline-flex items-center gap-2 rounded-full bg-brand-ice-blue px-4 py-1.5 text-xs font-semibold text-brand-deep-sky sm:py-2">

            <UsersRound size={16} />

            DISCOVER EXCEPTIONAL TALENT

          </div>

          <h2 className="mt-5 text-[24px] font-semibold tracking-tight text-brand-dark sm:text-[32px]">

            Featured Healthcare{" "}

            <span className="text-brand-secondary">
              Professionals
            </span>

          </h2>

          <p className="mt-4 text-sm leading-7 text-slate-500 sm:text-base">

            Discover skilled healthcare professionals
            across various specialties. Explore their
            qualifications, experience and expertise
            to find the right talent for your organisation.

          </p>

        </div>

        {/* Professional Cards */}

        {loading ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-72 animate-pulse rounded-2xl bg-slate-200" />
            ))}
          </div>
        ) : professionals.length > 0 ? (
          <div className="no-scrollbar flex gap-4 overflow-x-auto snap-x snap-mandatory pb-2 sm:grid sm:grid-cols-2 sm:gap-5 sm:overflow-visible sm:pb-0 xl:grid-cols-4">
            {professionals.map((professional) => (
              <div key={professional.id} className="min-w-[82%] snap-start sm:min-w-0">
                <ProfessionalCard
                  professional={professional}
                />
              </div>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-slate-200 bg-white px-6 py-14 text-center">
            <UsersRound size={36} className="mx-auto text-slate-400" />
            <h3 className="mt-4 text-[17px] font-semibold text-brand-dark sm:text-[18px]">
              No Public Professional Profiles Yet
            </h3>
            <p className="mt-2 text-sm text-slate-500">
              Healthcare professionals who enable public directory visibility
              will appear here.
            </p>
          </div>
        )}

        {/* Bottom CTA */}

        <div className="mt-12 text-center">

          <p className="text-sm text-slate-500">
            Find the right healthcare talent for your organisation.
          </p>

          <Link
            href="/professionals"
            className="mt-4 inline-flex items-center justify-center gap-2 rounded-xl border border-brand-soft-sky bg-white px-7 py-3.5 text-sm font-semibold text-brand-primary transition-colors hover:border-brand-primary hover:bg-brand-ice-blue"
          >

            Explore All Professionals

            <ArrowRight size={18} />

          </Link>

        </div>

      </div>

    </section>
  );
}