import Link from "next/link";

import {
  Stethoscope,
  HeartPulse,
  Activity,
  Pill,
  Microscope,
  Building2,
  ArrowUpRight,
  ArrowRight,
} from "lucide-react";

const defaultSpecialties = [
  {
    name: "Doctors",
    slug: "doctors",
    description: "Physicians and specialists",
    icon: Stethoscope,
    color:
      "border border-brand-soft-sky bg-brand-ice-blue text-brand-deep-sky group-hover:bg-brand-primary group-hover:text-white group-hover:border-brand-primary",
  },
  {
    name: "Nursing",
    slug: "nursing",
    description: "Nurses and care professionals",
    icon: HeartPulse,
    color:
      "border border-brand-secondary/25 bg-brand-mint text-brand-dark-teal group-hover:bg-brand-secondary group-hover:text-white group-hover:border-brand-secondary",
  },
  {
    name: "Allied Health",
    slug: "allied-health",
    description: "Therapists and healthcare support",
    icon: Activity,
    color:
      "border border-brand-indigo/20 bg-brand-lavender text-brand-primary group-hover:bg-brand-primary group-hover:text-white group-hover:border-brand-primary",
  },
  {
    name: "Pharmacy",
    slug: "pharmacy",
    description: "Pharmacists and pharmacy staff",
    icon: Pill,
    color:
      "border border-brand-soft-sky bg-brand-ice-blue text-brand-deep-sky group-hover:bg-brand-primary group-hover:text-white group-hover:border-brand-primary",
  },
  {
    name: "Laboratory",
    slug: "laboratory",
    description: "Diagnostics and lab professionals",
    icon: Microscope,
    color:
      "border border-brand-secondary/25 bg-brand-mint text-brand-dark-teal group-hover:bg-brand-secondary group-hover:text-white group-hover:border-brand-secondary",
  },
  {
    name: "Administration",
    slug: "administration",
    description: "Healthcare management roles",
    icon: Building2,
    color:
      "border border-brand-indigo/20 bg-brand-lavender text-brand-primary group-hover:bg-brand-primary group-hover:text-white group-hover:border-brand-primary",
  },
];

export default function SpecialtySection({
  specialties: dynamicSpecialties = [],
}: {
  specialties?: Array<{ id: string; name: string; slug: string }>;
}) {
  const items =
    dynamicSpecialties.length > 0
      ? dynamicSpecialties.slice(0, 6).map((item, idx) => {
          const normalizedSlug = item.slug?.trim().toLowerCase();
          const normalizedName = item.name?.trim().toLowerCase();
          const matchedPreset = defaultSpecialties.find(
            (p) =>
              p.slug === normalizedSlug ||
              p.name.toLowerCase() === normalizedName
          );
          const preset =
            matchedPreset ||
            defaultSpecialties[idx % defaultSpecialties.length];
          return {
            name: item.name,
            slug: item.slug,
            description: matchedPreset
              ? matchedPreset.description
              : `Browse ${item.name} healthcare openings`,
            icon: preset.icon,
            color: preset.color,
          };
        })
      : defaultSpecialties;
  return (
    <section className="bg-white py-10 sm:py-16 lg:py-24">

      <div className="mx-auto max-w-7xl px-4 sm:px-8">

        {/* Section Heading */}

        <div className="mb-6 flex flex-col justify-between gap-3 sm:mb-10 sm:flex-row sm:items-end sm:gap-5">

          <div>

            <span className="text-xs font-bold uppercase tracking-[0.2em] text-brand-deep-sky">
              Explore Opportunities
            </span>

            <h2 className="mt-3 text-3xl font-bold tracking-tight text-brand-primary sm:text-4xl">
              Browse by Specialty
            </h2>

            <p className="mt-3 max-w-xl text-sm leading-7 text-brand-muted sm:text-base">
              Find opportunities that match your expertise
              and healthcare career goals.
            </p>

          </div>

          <Link
            href="/jobs"
            className="inline-flex shrink-0 items-center gap-2 text-sm font-semibold text-brand-primary transition-colors hover:text-brand-deep-sky"
          >
            Explore all jobs
            <ArrowRight size={18} />
          </Link>

        </div>

        {/* Specialty Cards */}

        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3">

          {items.map((specialty) => {
            const Icon = specialty.icon;

            return (
              <Link
                key={specialty.slug}
                href={`/jobs?specialty=${encodeURIComponent(specialty.name)}`}
                className="group relative flex flex-col items-start gap-3 rounded-2xl border border-brand-border bg-white p-4 transition-all duration-300 hover:-translate-y-0.5 hover:border-brand-accent hover:shadow-[0_10px_30px_rgba(12,6,113,0.06)] sm:flex-row sm:gap-4 sm:p-6"
              >

                <div
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition-colors duration-300 sm:h-13 sm:w-13 sm:rounded-2xl ${specialty.color}`}
                >
                  <Icon size={22} strokeWidth={1.8} />
                </div>

                <div className="w-full flex-1 sm:pr-4">

                  <h3 className="text-sm font-bold text-brand-primary sm:text-base">
                    {specialty.name}
                  </h3>

                  <p className="mt-1 hidden text-sm leading-6 text-brand-muted sm:block">
                    {specialty.description}
                  </p>

                  <span className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-brand-dark-teal transition-colors group-hover:text-brand-deep-sky sm:mt-3.5">
                    Explore jobs
                    <ArrowRight size={13} className="transition-transform group-hover:translate-x-0.5" />
                  </span>

                </div>

                <ArrowUpRight
                  size={17}
                  className="absolute right-3.5 top-4 text-slate-400 transition-all group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-brand-primary sm:right-5 sm:top-5"
                />

              </Link>
            );
          })}

        </div>

      </div>

    </section>
  );
}