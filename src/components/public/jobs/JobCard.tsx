"use client";

import { useState } from "react";
import Link from "next/link";
import SafeImage from "@/components/common/SafeImage";
import { ArrowRight, Sparkles } from "lucide-react";

import {
  Bookmark,
  MapPin,
  BriefcaseBusiness,
  BadgeCheck,
  Clock3,
  Stethoscope,
  HeartPulse,
  Pill,
  Microscope,
  UsersRound,
  Building2,
} from "lucide-react";

import type { Job } from "@/types/job";

interface JobCardProps {
  job: Job;
}

const jobTypeLabels = {
  FULL_TIME: "Full Time",
  PART_TIME: "Part Time",
  CONTRACT: "Contract",
  LOCUM: "Locum",
};

const workModeLabels = {
  ON_SITE: "On-site",
  REMOTE: "Remote",
  HYBRID: "Hybrid",
};

const specialtyStyles = {
  Nursing: {
    icon: HeartPulse,
    color: "bg-brand-mint text-brand-dark-teal",
  },
  Doctors: {
    icon: Stethoscope,
    color: "bg-blue-50 text-blue-700",
  },
  Pharmacy: {
    icon: Pill,
    color: "bg-violet-50 text-violet-700",
  },
  Laboratory: {
    icon: Microscope,
    color: "bg-amber-50 text-amber-700",
  },
  "Allied Health": {
    icon: UsersRound,
    color: "bg-cyan-50 text-cyan-700",
  },
  Administration: {
    icon: Building2,
    color: "bg-rose-50 text-rose-700",
  },
};

export default function JobCard({ job }: JobCardProps) {
  const [saved, setSaved] = useState(false);

  const specialty =
    specialtyStyles[
      job.specialty as keyof typeof specialtyStyles
    ] || {
      icon: BriefcaseBusiness,
      color: "bg-slate-100 text-slate-700",
    };

  const Icon = specialty.icon;

  const formatSalary = (amount?: number | null) => {
    const safeAmount =
      typeof amount === "number" && Number.isFinite(amount) ? amount : 0;
    try {
      return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: job.currency || "INR",
        maximumFractionDigits: 0,
      }).format(safeAmount);
    } catch {
      return `INR ${safeAmount}`;
    }
  };

  return (
    <article className="group relative flex h-full min-w-0 flex-col overflow-hidden rounded-2xl border border-brand-border bg-white p-6 transition-all duration-200 hover:-translate-y-0.5 hover:border-brand-accent hover:shadow-lg hover:shadow-brand-primary/5">
      {job.isFeatured && (
        <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-brand-primary via-brand-accent to-brand-secondary" />
      )}

      {/* Card Header */}
      <div className="flex items-start justify-between gap-3">
        <div
          className={`relative flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-slate-100 ${
            job.employerLogo ? "bg-white" : specialty.color
          }`}
        >
          {job.employerLogo ? (
            <SafeImage
              src={job.employerLogo}
              alt={`${job.employerName} logo`}
              fill
              sizes="56px"
              className="object-contain p-1.5"
              fallback={<Icon size={26} strokeWidth={1.8} />}
            />
          ) : (
            <Icon size={26} strokeWidth={1.8} />
          )}
        </div>

        <div className="flex items-center gap-2">
          {job.isFeatured && (
            <span className="inline-flex items-center gap-1 rounded-full border border-brand-soft-sky bg-brand-ice-blue px-2.5 py-1 text-[11px] font-semibold text-brand-primary">
              <Sparkles size={12} className="text-brand-secondary" />
              Featured
            </span>
          )}
          <button
            type="button"
            onClick={() => setSaved(!saved)}
            aria-label={saved ? "Remove saved job" : "Save job"}
            aria-pressed={saved}
            className={`flex h-10 w-10 items-center justify-center rounded-lg border transition-colors ${
              saved
                ? "border-brand-soft-sky bg-brand-ice-blue text-brand-primary"
                : "border-slate-200 text-slate-400 hover:border-brand-soft-sky hover:text-brand-primary"
            }`}
          >
            <Bookmark
              size={18}
              fill={saved ? "currentColor" : "none"}
            />
          </button>
        </div>
      </div>

      {/* Job Title */}

      <div className="mt-5">

        <Link
          href={`/jobs/${job.id}`}
          className="text-lg font-bold tracking-tight text-brand-dark transition-colors hover:text-brand-primary"
        >
          {job.title}
        </Link>

        <div className="mt-2 flex items-center gap-1.5">

          <span className="text-sm text-slate-500">
            {job.employerName}
          </span>

          {job.isVerified && (
            <BadgeCheck
              size={17}
              className="shrink-0 text-brand-secondary"
              aria-label="Verified employer"
            />
          )}

        </div>

      </div>

      {/* Job Information */}

      <div className="mt-5 space-y-3">

        <div className="flex items-center gap-2.5 text-sm text-slate-600">
          <MapPin
            size={17}
            className="shrink-0 text-slate-400"
          />
          {job.location}
        </div>

        <div className="flex items-center gap-2.5 text-sm text-slate-600">
          <BriefcaseBusiness
            size={17}
            className="shrink-0 text-slate-400"
          />
          {job.experience} experience
        </div>

        <div className="flex items-center gap-2.5 text-sm text-slate-600">
          <Clock3
            size={17}
            className="shrink-0 text-slate-400"
          />
          {job.postedAt}
        </div>

      </div>

      {/* Job Tags */}

      <div className="mt-5 flex flex-wrap gap-2">

        <span className="rounded-md bg-brand-ice-blue px-3 py-1.5 text-xs font-semibold text-brand-deep-sky">
          {jobTypeLabels[job.jobType] || job.jobType || "Full Time"}
        </span>

        <span className="rounded-md bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-600">
          {workModeLabels[job.workMode] || job.workMode || "On-site"}
        </span>

      </div>

      {/* Salary & Actions */}

      <div className="mt-auto pt-6">

        <div className="border-t border-slate-100 pt-4">

          <p className="text-xs font-medium text-slate-500">
            Estimated salary
          </p>

          <p className="mt-1 text-base font-bold text-brand-dark sm:text-lg">
            {job.salaryMin > 0 || job.salaryMax > 0 ? (
              <>
                {formatSalary(job.salaryMin)}
                {job.salaryMax > job.salaryMin
                  ? ` – ${formatSalary(job.salaryMax)}`
                  : ""}
                <span className="ml-1 text-xs font-normal text-slate-500">
                  /month
                </span>
              </>
            ) : (
              "Competitive Salary"
            )}
          </p>

        </div>

        <div className="mt-4 grid grid-cols-2 gap-2.5">
          <Link
            href={`/jobs/${job.id}`}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-brand-soft-sky bg-brand-ice-blue/60 px-3 py-2.5 text-sm font-semibold text-brand-primary transition-colors hover:border-brand-primary hover:bg-brand-pale-blue"
          >
            View Details
          </Link>

          <Link
            href={`/jobs/${job.id}`}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-brand-primary px-3 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-indigo"
          >
            Apply Now
            <ArrowRight size={15} />
          </Link>
        </div>

      </div>

    </article>
  );
}