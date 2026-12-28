
import Link from "next/link";
import SafeImage from "@/components/common/SafeImage";

import {
  BadgeCheck,
  MapPin,
  BriefcaseBusiness,
  ArrowRight,
  Building2,
} from "lucide-react";

import type { Employer } from "@/types/employer";

interface EmployerCardProps {
  employer: Employer;
}

export default function EmployerCard({
  employer,
}: EmployerCardProps) {
  const brandColor = employer.brandColor || "bg-brand-pale-blue text-brand-primary";
  const isHexColor = brandColor.startsWith("#");

  const isHiring = employer.openJobs > 0;

  return (
    <article className="group relative flex h-full min-w-0 flex-col overflow-hidden rounded-2xl border border-brand-border bg-white transition-all duration-200 hover:-translate-y-0.5 hover:border-brand-accent hover:shadow-lg hover:shadow-brand-primary/5">
      {/* Organization Cover Banner */}
      <div className="relative h-28 w-full overflow-hidden bg-gradient-to-r from-brand-primary via-brand-indigo to-brand-deep-sky">
        {employer.coverImage ? (
          <SafeImage
            src={employer.coverImage}
            alt={`${employer.name} cover`}
            fill
            sizes="(max-width: 640px) 100vw, 33vw"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
            fallback={
              <div className="h-full w-full bg-gradient-to-r from-brand-primary via-brand-indigo to-brand-deep-sky" />
            }
          />
        ) : (
          <div className="h-full w-full bg-[radial-gradient(circle_at_top_right,rgba(80,196,250,0.35),transparent_55%)]" />
        )}

        {employer.isVerified && (
          <span className="absolute right-3 top-3 inline-flex items-center gap-1.5 rounded-full border border-white/30 bg-white/95 px-3 py-1 text-xs font-semibold text-brand-dark-teal shadow-xs backdrop-blur-xs">
            <BadgeCheck size={14} />
            Verified
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col px-6 pb-6 pt-0">
        {/* Employer Logo overlapping Cover */}
        <div className="-mt-7 flex items-end justify-between gap-4">
          <div
            className={`relative flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-2xl border-2 border-white shadow-md ${
              employer.logo ? "bg-white" : isHexColor ? "" : brandColor
            }`}
            style={
              !employer.logo && isHexColor
                ? {
                    backgroundColor: `${brandColor}15`,
                    color: brandColor,
                  }
                : undefined
            }
          >
            {employer.logo ? (
              <SafeImage
                src={employer.logo}
                alt={`${employer.name} logo`}
                fill
                sizes="56px"
                className="object-contain p-1.5"
                fallback={
                  <span className="text-lg font-bold">
                    {employer.initials}
                  </span>
                }
              />
            ) : (
              <span className="text-lg font-bold">
                {employer.initials}
              </span>
            )}
          </div>
        </div>

        {/* Employer Name & Organization Type */}
        <div className="mt-4">
          <h3 className="text-lg font-bold leading-snug text-brand-dark">
            <Link
              href={`/employers/${employer.id}`}
              className="transition-colors hover:text-brand-primary"
            >
              {employer.name}
            </Link>
          </h3>

          <div className="mt-2 flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-lg bg-brand-ice-blue px-2.5 py-1 text-xs font-semibold text-brand-deep-sky">
              <Building2 size={13} className="shrink-0" />
              {employer.organizationType}
            </span>
          </div>
        </div>

        {/* Employer Location */}
        <div className="mt-3.5 flex items-center gap-2 text-sm text-brand-muted">
          <MapPin
            size={15}
            className="shrink-0 text-brand-deep-sky"
          />
          <span>{employer.location}</span>
        </div>

        {/* Recruitment Status */}
        <div
          className={`mb-5 mt-5 rounded-xl border p-4 transition-colors ${
            isHiring
              ? "border-brand-soft-sky bg-brand-ice-blue/70"
              : "border-slate-200/80 bg-slate-50/80"
          }`}
        >
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <div
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                  isHiring
                    ? "bg-white text-brand-primary shadow-2xs"
                    : "bg-white text-slate-400"
                }`}
              >
                <BriefcaseBusiness size={16} />
              </div>
              <span className="text-sm font-semibold text-brand-dark">
                Available Vacancies
              </span>
            </div>

            <span
              className={`inline-flex min-w-[2rem] items-center justify-center rounded-lg px-2.5 py-1 text-sm font-bold ${
                isHiring
                  ? "bg-brand-primary text-white"
                  : "bg-slate-200/70 text-slate-600"
              }`}
            >
              {employer.openJobs}
            </span>
          </div>

          <div className="mt-2.5 flex items-center gap-2">
            <span
              className={`h-2 w-2 rounded-full ${
                isHiring ? "bg-brand-secondary" : "bg-slate-400"
              }`}
            />
            <span
              className={`text-xs font-semibold ${
                isHiring ? "text-brand-dark-teal" : "text-slate-500"
              }`}
            >
              {isHiring ? "Currently Hiring" : "No Active Vacancies"}
            </span>
          </div>
        </div>

        {/* Card Footer */}
        <div className="mt-auto grid grid-cols-2 gap-2.5 pt-1">
          <Link
            href={`/employers/${employer.id}`}
            className="flex items-center justify-center gap-1.5 rounded-xl border border-brand-soft-sky bg-brand-ice-blue/60 px-3 py-2.5 text-sm font-semibold text-brand-primary transition-colors hover:border-brand-primary hover:bg-brand-pale-blue"
          >
            View Profile
          </Link>

          <Link
            href={`/jobs?search=${encodeURIComponent(employer.name)}`}
            className="flex items-center justify-center gap-1.5 rounded-xl bg-brand-primary px-3 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-indigo"
          >
            View Jobs
            <ArrowRight size={15} />
          </Link>
        </div>
      </div>
    </article>
  );
}
