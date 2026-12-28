import Link from "next/link";
import { ArrowUpRight, ArrowRight } from "lucide-react";
import type { IconType } from "react-icons";
import {
  FaUserDoctor,
  FaUserNurse,
  FaPrescriptionBottleMedical,
  FaMicroscope,
  FaPersonWalking,
  FaKitMedical,
  FaHospital,
  FaBriefcaseMedical,
  FaUserGraduate,
} from "react-icons/fa6";

interface SpecialtyCardItem {
  name: string;
  slug: string;
  description: string;
  href: string;
  countLookupKeys: string[];
  tag: string;
  icon: IconType;
  tone: "blue" | "teal" | "indigo";
}

const specialtyItems: SpecialtyCardItem[] = [
  {
    name: "Doctors",
    slug: "doctors",
    description: "Physicians, surgeons, and medical specialists",
    href: "/jobs?specialty=Doctors",
    countLookupKeys: ["doctors", "doctor", "physicians"],
    tag: "Clinical",
    icon: FaUserDoctor,
    tone: "blue",
  },
  {
    name: "Nursing",
    slug: "nursing",
    description: "Registered nurses, ICU, OT, and care leaders",
    href: "/jobs?specialty=Nursing",
    countLookupKeys: ["nursing", "nurse"],
    tag: "Clinical",
    icon: FaUserNurse,
    tone: "teal",
  },
  {
    name: "Pharmacy",
    slug: "pharmacy",
    description: "Clinical pharmacists and dispensary teams",
    href: "/jobs?specialty=Pharmacy",
    countLookupKeys: ["pharmacy", "pharmacist"],
    tag: "Clinical",
    icon: FaPrescriptionBottleMedical,
    tone: "indigo",
  },
  {
    name: "Laboratory",
    slug: "laboratory",
    description: "Pathology, diagnostics, and lab technologists",
    href: "/jobs?specialty=Laboratory",
    countLookupKeys: ["laboratory", "lab", "diagnostics"],
    tag: "Diagnostics",
    icon: FaMicroscope,
    tone: "blue",
  },
  {
    name: "Physiotherapy",
    slug: "physiotherapy",
    description: "Rehabilitation, sports therapy, and mobility care",
    href: "/jobs?specialty=Physiotherapy",
    countLookupKeys: ["physiotherapy", "physiotherapist"],
    tag: "Rehab",
    icon: FaPersonWalking,
    tone: "teal",
  },
  {
    name: "Allied Healthcare",
    slug: "allied-health",
    description: "Radiology, nutrition, optometry, and technicians",
    href: "/jobs?specialty=Allied%20Health",
    countLookupKeys: ["allied health", "allied healthcare"],
    tag: "Allied",
    icon: FaKitMedical,
    tone: "indigo",
  },
  {
    name: "Hospital Administration",
    slug: "hospital-administration",
    description: "Operations, quality, billing, and health management",
    href: "/jobs?specialty=Administration",
    countLookupKeys: ["administration", "hospital administration"],
    tag: "Management",
    icon: FaHospital,
    tone: "blue",
  },
  {
    name: "Trainee Jobs",
    slug: "trainee-jobs",
    description: "Entry-level clinical and hospital trainee roles",
    href: "/jobs?search=Trainee",
    countLookupKeys: ["trainee", "trainee jobs"],
    tag: "Career Stage",
    icon: FaBriefcaseMedical,
    tone: "teal",
  },
  {
    name: "Internships",
    slug: "internships",
    description: "Medical, nursing, and allied health internships",
    href: "/jobs?search=Internship",
    countLookupKeys: ["internship", "internships"],
    tag: "Career Stage",
    icon: FaUserGraduate,
    tone: "indigo",
  },
];

const toneStyles = {
  blue: "border border-brand-soft-sky bg-brand-ice-blue text-brand-deep-sky group-hover:border-brand-primary group-hover:bg-brand-primary group-hover:text-white",
  teal: "border border-brand-secondary/25 bg-brand-mint text-brand-dark-teal group-hover:border-brand-secondary group-hover:bg-brand-secondary group-hover:text-white",
  indigo:
    "border border-brand-indigo/20 bg-brand-lavender text-brand-primary group-hover:border-brand-primary group-hover:bg-brand-primary group-hover:text-white",
};

export default function SpecialtySection({
  specialties: dynamicSpecialties = [],
  specialtyJobCounts = {},
}: {
  specialties?: Array<{ id: string; name: string; slug: string; jobCount?: number }>;
  specialtyJobCounts?: Record<string, number>;
}) {
  const countMap = new Map<string, number>();
  Object.entries(specialtyJobCounts).forEach(([k, v]) => {
    countMap.set(k.trim().toLowerCase(), Number(v) || 0);
  });
  dynamicSpecialties.forEach((s) => {
    if (typeof s.jobCount === "number") {
      countMap.set(s.name.trim().toLowerCase(), s.jobCount);
    }
  });

  return (
    <section className="bg-gradient-to-b from-white via-brand-ice-blue/40 to-white py-12 sm:py-16 lg:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-8">
        {/* Section Heading */}
        <div className="mb-8 flex flex-col justify-between gap-4 sm:mb-12 sm:flex-row sm:items-end sm:gap-6">
          <div>
            <span className="inline-flex items-center rounded-full border border-brand-soft-sky bg-brand-ice-blue px-3.5 py-1.5 text-xs font-bold uppercase tracking-[0.12em] text-brand-deep-sky">
              Explore Opportunities
            </span>

            <h2 className="mt-4 text-2xl font-bold tracking-tight text-brand-primary sm:text-3xl lg:text-4xl">
              Explore by{" "}
              <span className="text-brand-secondary">Specialty</span>
            </h2>

            <p className="mt-2.5 max-w-xl text-sm leading-6 text-brand-muted sm:text-base sm:leading-7">
              Browse verified openings across clinical specialties, hospital
              management, trainee tracks, and healthcare internships.
            </p>
          </div>

          <Link
            href="/jobs"
            className="inline-flex w-fit shrink-0 items-center gap-2 rounded-xl border border-brand-soft-sky bg-white px-4 py-2.5 text-sm font-semibold text-brand-primary shadow-2xs transition-all duration-200 hover:border-brand-primary hover:bg-brand-primary hover:text-white"
          >
            Explore all jobs
            <ArrowRight size={17} />
          </Link>
        </div>

        {/* Specialty Cards (9-card responsive grid) */}
        <div className="grid grid-cols-1 gap-4 min-[480px]:grid-cols-2 lg:grid-cols-3">
          {specialtyItems.map((specialty) => {
            const Icon = specialty.icon;
            const genuineCount = specialty.countLookupKeys.reduce(
              (sum, key) => sum + (countMap.get(key) ?? 0),
              0
            );

            return (
              <Link
                key={specialty.slug}
                href={specialty.href}
                className="group relative flex h-full flex-col justify-between rounded-2xl border border-brand-border bg-white p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-brand-accent hover:shadow-[0_14px_34px_rgba(12,6,113,0.07)] sm:p-6"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div
                      className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl transition-colors duration-200 ${toneStyles[specialty.tone]}`}
                    >
                      <Icon size={22} />
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="rounded-full bg-brand-ice-blue px-2.5 py-1 text-[11px] font-semibold text-brand-deep-sky">
                        {specialty.tag}
                      </span>
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-slate-200/80 bg-slate-50 text-slate-400 transition-all duration-200 group-hover:border-brand-primary group-hover:bg-brand-primary group-hover:text-white">
                        <ArrowUpRight size={15} />
                      </span>
                    </div>
                  </div>

                  <h3 className="mt-4 text-lg font-bold text-brand-dark transition-colors group-hover:text-brand-primary">
                    {specialty.name}
                  </h3>

                  <p className="mt-1.5 text-sm leading-relaxed text-brand-muted">
                    {specialty.description}
                  </p>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3.5 text-xs font-semibold">
                  <span className="text-brand-deep-sky">
                    {genuineCount > 0
                      ? `${genuineCount} open ${genuineCount === 1 ? "vacancy" : "vacancies"}`
                      : "Browse openings"}
                  </span>
                  <span className="inline-flex items-center gap-1 text-brand-dark-teal transition-colors group-hover:text-brand-primary">
                    View jobs
                    <ArrowRight
                      size={14}
                      className="transition-transform duration-200 group-hover:translate-x-1"
                    />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
