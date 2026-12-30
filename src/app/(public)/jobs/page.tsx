"use client";

import {
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useState,
  type FormEvent,
} from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import {
  Search,
  MapPin,
  BriefcaseBusiness,
  Building2,
  BadgeCheck,
  SearchX,
  Loader2,
  Clock3,
  SlidersHorizontal,
  ChevronDown,
  ChevronUp,
  Heart,
  Share2,
  Send,
  FileText,
  CheckCircle2,
  X,
  ExternalLink,
  CalendarDays,
} from "lucide-react";
import { publicService } from "@/services/publicService";
import { savedJobService } from "@/services/savedJobService";
import { useAuth } from "@/contexts/AuthContext";
import { notify } from "@/lib/notify";

const JOB_TYPE_LABELS: Record<string, string> = {
  FULL_TIME: "Full-time",
  PART_TIME: "Part-time",
  CONTRACT: "Contract",
  LOCUM: "Locum",
};

const WORK_MODE_LABELS: Record<string, string> = {
  ON_SITE: "On-site",
  HYBRID: "Hybrid",
  REMOTE: "Remote",
};

const EXPERIENCE_OPTIONS = [
  { value: "", label: "Any Experience" },
  { value: "0", label: "0+ years (Fresher)" },
  { value: "2", label: "2+ years" },
  { value: "5", label: "5+ years" },
  { value: "10", label: "10+ years" },
];

const SALARY_OPTIONS = [
  { value: "", label: "Any Salary" },
  { value: "25000", label: "₹25,000+ / mo" },
  { value: "50000", label: "₹50,000+ / mo" },
  { value: "100000", label: "₹1,00,000+ / mo" },
];

type JobSummary = Record<string, unknown>;
type JobDetail = Record<string, unknown>;

function PublicJobsContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, isAuthenticated } = useAuth();

  // Draft search bar inputs
  const [searchInput, setSearchInput] = useState(
    searchParams.get("search") || ""
  );
  const [locationInput, setLocationInput] = useState(
    searchParams.get("location") || ""
  );
  const [jobTypeInput, setJobTypeInput] = useState(
    searchParams.get("jobType") || ""
  );

  // Active applied filters
  const [search, setSearch] = useState(searchParams.get("search") || "");
  const [location, setLocation] = useState(searchParams.get("location") || "");
  const [specialty, setSpecialty] = useState(
    searchParams.get("specialty") || ""
  );
  const [jobType, setJobType] = useState(searchParams.get("jobType") || "");
  const [workMode, setWorkMode] = useState(searchParams.get("workMode") || "");
  const [experience, setExperience] = useState(
    searchParams.get("experience") || ""
  );
  const [minSalary, setMinSalary] = useState(
    searchParams.get("minSalary") || ""
  );
  const [sortBy, setSortBy] = useState("RECENT");
  const [page, setPage] = useState(1);

  // List & detail state
  const [jobs, setJobs] = useState<JobSummary[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [selectedJobId, setSelectedJobId] = useState<string | null>(null);
  const [selectedJobDetail, setSelectedJobDetail] =
    useState<JobDetail | null>(null);

  // Saved jobs state
  const [savedIds, setSavedIds] = useState<Record<string, boolean>>({});

  // Sidebar accordions & mobile drawers
  const [showMobileFilters, setShowMobileFilters] = useState(false);
  const [mobileDetailOpen, setMobileDetailOpen] = useState(false);
  const [showAllSpecialties, setShowAllSpecialties] = useState(false);
  const [openSections, setOpenSections] = useState<Record<string, boolean>>({
    specialty: true,
    experience: false,
    jobType: false,
    workMode: false,
    location: false,
    salary: false,
  });

  const toggleSection = (key: string) =>
    setOpenSections((prev) => ({ ...prev, [key]: !prev[key] }));

  const loadJobs = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const res = await publicService.listJobs({
        search: search.trim() || undefined,
        location: location.trim() || undefined,
        specialty: specialty.trim() || undefined,
        jobType: jobType || undefined,
        workMode: workMode || undefined,
        experience: experience || undefined,
        minSalary: minSalary || undefined,
        page,
        limit: 12,
      });
      setJobs(res.jobs);
      setTotal(res.total);
      setTotalPages(Math.max(1, res.totalPages));
      setSelectedJobId((prev) => {
        if (res.jobs.length === 0) return null;
        if (prev && res.jobs.some((j) => String(j.id) === prev)) return prev;
        return String(res.jobs[0].id);
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load jobs.");
    } finally {
      setLoading(false);
    }
  }, [search, location, specialty, jobType, workMode, experience, minSalary, page]);

  useEffect(() => {
    const id = window.setTimeout(() => void loadJobs(), 0);
    return () => window.clearTimeout(id);
  }, [loadJobs]);

  useEffect(() => {
    if (!selectedJobId) return;
    let active = true;
    (async () => {
      try {
        const data = await publicService.getJobById(selectedJobId);
        if (active) setSelectedJobDetail(data);
      } catch {
        if (active) setSelectedJobDetail(null);
      }
    })();
    return () => {
      active = false;
    };
  }, [selectedJobId]);

  const sortedJobs = useMemo(() => {
    const list = [...jobs];
    if (sortBy === "SALARY_HIGH") {
      list.sort(
        (a, b) => Number(b.salaryMax || b.salaryMin || 0) - Number(a.salaryMax || a.salaryMin || 0)
      );
    } else if (sortBy === "EXPERIENCE_LOW") {
      list.sort(
        (a, b) => Number(a.experienceMin || 0) - Number(b.experienceMin || 0)
      );
    }
    return list;
  }, [jobs, sortBy]);

  const specialtyOptions = useMemo(() => {
    const counts = new Map<string, number>();
    jobs.forEach((job) => {
      const sp = String(job.specialty || "").trim();
      if (sp) counts.set(sp, (counts.get(sp) || 0) + 1);
    });
    if (specialty && !counts.has(specialty)) {
      counts.set(specialty, 0);
    }
    return Array.from(counts.entries()).sort((a, b) => b[1] - a[1]);
  }, [jobs, specialty]);

  const visibleSpecialties = showAllSpecialties
    ? specialtyOptions
    : specialtyOptions.slice(0, 5);

  const hasActiveFilters = Boolean(
    search || location || specialty || jobType || workMode || experience || minSalary
  );

  function handleSearchSubmit(e: FormEvent) {
    e.preventDefault();
    setSearch(searchInput);
    setLocation(locationInput);
    setJobType(jobTypeInput);
    setPage(1);
  }

  function clearAllFilters() {
    setSearchInput("");
    setLocationInput("");
    setJobTypeInput("");
    setSearch("");
    setLocation("");
    setSpecialty("");
    setJobType("");
    setWorkMode("");
    setExperience("");
    setMinSalary("");
    setPage(1);
  }

  async function handleToggleSave(jobId: string) {
    const redirectUrl = encodeURIComponent(`/job-seeker/jobs/${jobId}`);
    if (!isAuthenticated || user?.role !== "JOB_SEEKER") {
      router.push(`/login?role=job-seeker&redirect=${redirectUrl}`);
      return;
    }
    const currentlySaved = Boolean(savedIds[jobId]);
    try {
      if (currentlySaved) {
        await savedJobService.removeSavedJob(jobId);
        setSavedIds((prev) => ({ ...prev, [jobId]: false }));
        notify.success("Job removed from saved list.");
      } else {
        await savedJobService.saveJob(jobId);
        setSavedIds((prev) => ({ ...prev, [jobId]: true }));
        notify.success("Job saved to your profile.");
      }
    } catch {
      notify.error("Unable to update saved job.");
    }
  }

  async function handleShare(jobId: string, title: string) {
    const shareUrl = `${window.location.origin}/jobs/${jobId}`;
    try {
      if (navigator.share) {
        await navigator.share({
          title,
          text: `Explore ${title} on D5 Connect`,
          url: shareUrl,
        });
        return;
      }
      await navigator.clipboard.writeText(shareUrl);
      notify.success("Job link copied to clipboard.");
    } catch (err) {
      if (err instanceof Error && err.name === "AbortError") return;
      notify.error("Unable to copy job link.");
    }
  }

  const activeChips: Array<{ key: string; label: string; onClear: () => void }> = [];
  if (specialty) {
    activeChips.push({
      key: "specialty",
      label: specialty,
      onClear: () => {
        setSpecialty("");
        setPage(1);
      },
    });
  }
  if (jobType) {
    activeChips.push({
      key: "jobType",
      label: JOB_TYPE_LABELS[jobType] || jobType,
      onClear: () => {
        setJobType("");
        setJobTypeInput("");
        setPage(1);
      },
    });
  }
  if (workMode) {
    activeChips.push({
      key: "workMode",
      label: WORK_MODE_LABELS[workMode] || workMode,
      onClear: () => {
        setWorkMode("");
        setPage(1);
      },
    });
  }
  if (location) {
    activeChips.push({
      key: "location",
      label: location,
      onClear: () => {
        setLocation("");
        setLocationInput("");
        setPage(1);
      },
    });
  }
  if (experience) {
    activeChips.push({
      key: "experience",
      label: `${experience}+ yrs`,
      onClear: () => {
        setExperience("");
        setPage(1);
      },
    });
  }
  if (minSalary) {
    activeChips.push({
      key: "minSalary",
      label: `₹${Number(minSalary).toLocaleString("en-IN")}+`,
      onClear: () => {
        setMinSalary("");
        setPage(1);
      },
    });
  }

  const filterSidebarContent = (
    <div className="space-y-1">
      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
        <div className="flex items-center gap-2 text-sm font-bold text-brand-dark">
          <SlidersHorizontal size={16} className="text-brand-primary" />
          Filters
        </div>
        {hasActiveFilters && (
          <button
            type="button"
            onClick={clearAllFilters}
            className="text-xs font-semibold text-brand-secondary hover:underline"
          >
            Clear All
          </button>
        )}
      </div>

      {/* Specialty */}
      <div className="border-b border-slate-100 py-3">
        <button
          type="button"
          onClick={() => toggleSection("specialty")}
          className="flex w-full items-center justify-between text-xs font-semibold text-brand-dark"
        >
          <span>Specialty</span>
          {openSections.specialty ? (
            <ChevronUp size={15} className="text-slate-400" />
          ) : (
            <ChevronDown size={15} className="text-slate-400" />
          )}
        </button>
        {openSections.specialty && (
          <div className="mt-2.5 space-y-2">
            {specialtyOptions.length === 0 ? (
              <p className="text-xs text-slate-400">No specialties loaded</p>
            ) : (
              visibleSpecialties.map(([sp, count]) => {
                const checked = specialty === sp;
                return (
                  <label
                    key={sp}
                    className="flex cursor-pointer items-center justify-between gap-2 text-xs text-slate-600 hover:text-brand-dark"
                  >
                    <span className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => {
                          setSpecialty(checked ? "" : sp);
                          setPage(1);
                        }}
                        className="h-3.5 w-3.5 rounded border-slate-300 accent-brand-secondary"
                      />
                      <span className="truncate">{sp}</span>
                    </span>
                    {count > 0 && (
                      <span className="text-[11px] text-slate-400">
                        ({count})
                      </span>
                    )}
                  </label>
                );
              })
            )}
            {specialtyOptions.length > 5 && (
              <button
                type="button"
                onClick={() => setShowAllSpecialties((p) => !p)}
                className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-brand-secondary hover:underline"
              >
                {showAllSpecialties ? "Show Less" : "Show More"}
                {showAllSpecialties ? (
                  <ChevronUp size={13} />
                ) : (
                  <ChevronDown size={13} />
                )}
              </button>
            )}
          </div>
        )}
      </div>

      {/* Experience */}
      <div className="border-b border-slate-100 py-3">
        <button
          type="button"
          onClick={() => toggleSection("experience")}
          className="flex w-full items-center justify-between text-xs font-semibold text-brand-dark"
        >
          <span>Experience</span>
          {openSections.experience ? (
            <ChevronUp size={15} className="text-slate-400" />
          ) : (
            <ChevronDown size={15} className="text-slate-400" />
          )}
        </button>
        {openSections.experience && (
          <div className="mt-2.5 space-y-1.5">
            {EXPERIENCE_OPTIONS.map((opt) => (
              <label
                key={opt.value || "any"}
                className="flex cursor-pointer items-center gap-2 text-xs text-slate-600"
              >
                <input
                  type="radio"
                  name="experience"
                  checked={experience === opt.value}
                  onChange={() => {
                    setExperience(opt.value);
                    setPage(1);
                  }}
                  className="h-3.5 w-3.5 accent-brand-secondary"
                />
                <span>{opt.label}</span>
              </label>
            ))}
          </div>
        )}
      </div>

      {/* Job Type */}
      <div className="border-b border-slate-100 py-3">
        <button
          type="button"
          onClick={() => toggleSection("jobType")}
          className="flex w-full items-center justify-between text-xs font-semibold text-brand-dark"
        >
          <span>Job Type</span>
          {openSections.jobType ? (
            <ChevronUp size={15} className="text-slate-400" />
          ) : (
            <ChevronDown size={15} className="text-slate-400" />
          )}
        </button>
        {openSections.jobType && (
          <div className="mt-2.5 space-y-1.5">
            {Object.entries(JOB_TYPE_LABELS).map(([val, label]) => {
              const checked = jobType === val;
              return (
                <label
                  key={val}
                  className="flex cursor-pointer items-center gap-2 text-xs text-slate-600"
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => {
                      const next = checked ? "" : val;
                      setJobType(next);
                      setJobTypeInput(next);
                      setPage(1);
                    }}
                    className="h-3.5 w-3.5 rounded border-slate-300 accent-brand-secondary"
                  />
                  <span>{label}</span>
                </label>
              );
            })}
          </div>
        )}
      </div>

      {/* Work Mode */}
      <div className="border-b border-slate-100 py-3">
        <button
          type="button"
          onClick={() => toggleSection("workMode")}
          className="flex w-full items-center justify-between text-xs font-semibold text-brand-dark"
        >
          <span>Work Mode</span>
          {openSections.workMode ? (
            <ChevronUp size={15} className="text-slate-400" />
          ) : (
            <ChevronDown size={15} className="text-slate-400" />
          )}
        </button>
        {openSections.workMode && (
          <div className="mt-2.5 space-y-1.5">
            {Object.entries(WORK_MODE_LABELS).map(([val, label]) => {
              const checked = workMode === val;
              return (
                <label
                  key={val}
                  className="flex cursor-pointer items-center gap-2 text-xs text-slate-600"
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => {
                      setWorkMode(checked ? "" : val);
                      setPage(1);
                    }}
                    className="h-3.5 w-3.5 rounded border-slate-300 accent-brand-secondary"
                  />
                  <span>{label}</span>
                </label>
              );
            })}
          </div>
        )}
      </div>

      {/* Location */}
      <div className="border-b border-slate-100 py-3">
        <button
          type="button"
          onClick={() => toggleSection("location")}
          className="flex w-full items-center justify-between text-xs font-semibold text-brand-dark"
        >
          <span>Location</span>
          {openSections.location ? (
            <ChevronUp size={15} className="text-slate-400" />
          ) : (
            <ChevronDown size={15} className="text-slate-400" />
          )}
        </button>
        {openSections.location && (
          <div className="mt-2.5">
            <input
              value={location}
              onChange={(e) => {
                setLocation(e.target.value);
                setLocationInput(e.target.value);
                setPage(1);
              }}
              placeholder="Filter by city or state..."
              className="w-full rounded-lg border border-slate-200 px-2.5 py-2 text-xs outline-none focus:border-brand-accent"
            />
          </div>
        )}
      </div>

      {/* Salary Range */}
      <div className="pt-3">
        <button
          type="button"
          onClick={() => toggleSection("salary")}
          className="flex w-full items-center justify-between text-xs font-semibold text-brand-dark"
        >
          <span>Salary Range</span>
          {openSections.salary ? (
            <ChevronUp size={15} className="text-slate-400" />
          ) : (
            <ChevronDown size={15} className="text-slate-400" />
          )}
        </button>
        {openSections.salary && (
          <div className="mt-2.5 space-y-1.5">
            {SALARY_OPTIONS.map((opt) => (
              <label
                key={opt.value || "any"}
                className="flex cursor-pointer items-center gap-2 text-xs text-slate-600"
              >
                <input
                  type="radio"
                  name="minSalary"
                  checked={minSalary === opt.value}
                  onChange={() => {
                    setMinSalary(opt.value);
                    setPage(1);
                  }}
                  className="h-3.5 w-3.5 accent-brand-secondary"
                />
                <span>{opt.label}</span>
              </label>
            ))}
          </div>
        )}
      </div>
    </div>
  );

  const detail =
    selectedJobId &&
    selectedJobDetail &&
    String(selectedJobDetail.id) === selectedJobId
      ? selectedJobDetail
      : null;
  const loadingDetail = Boolean(selectedJobId) && !detail;
  const detailId = detail ? String(detail.id) : "";
  const detailQualifications = Array.isArray(detail?.qualifications)
    ? (detail.qualifications as string[])
    : [];
  const detailResponsibilities = Array.isArray(detail?.responsibilities)
    ? (detail.responsibilities as string[])
    : [];
  const detailRequirements =
    detailQualifications.length > 0
      ? detailQualifications
      : detailResponsibilities;

  const jobDetailContent = loadingDetail ? (
    <div className="flex items-center justify-center py-24 text-xs text-slate-500">
      <Loader2
        size={18}
        className="mr-2 animate-spin text-brand-secondary"
      />
      Loading job details...
    </div>
  ) : !detail ? (
    <div className="py-24 text-center text-xs text-slate-500">
      Select a job from the list to view full details and apply.
    </div>
  ) : (
    <div className="space-y-5">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-3">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-brand-ice-blue text-brand-primary">
            {detail.employerLogo ? (
              <Image
                src={String(detail.employerLogo)}
                alt={String(detail.employerName)}
                width={48}
                height={48}
                unoptimized
                className="h-12 w-12 object-cover"
              />
            ) : (
              <Building2 size={22} />
            )}
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <h2 className="text-lg font-bold text-brand-dark">
                {String(detail.title)}
              </h2>
              {Boolean(detail.isVerified) && (
                <BadgeCheck
                  size={16}
                  className="shrink-0 text-brand-secondary"
                />
              )}
            </div>
            <p className="text-xs text-slate-600">
              {String(detail.employerName)}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            aria-label="Share job"
            onClick={() =>
              void handleShare(detailId, String(detail.title))
            }
            className="rounded-full border border-slate-200 p-2 text-slate-500 hover:bg-slate-50"
          >
            <Share2 size={15} />
          </button>
          <button
            type="button"
            aria-label={savedIds[detailId] ? "Unsave job" : "Save job"}
            onClick={() => void handleToggleSave(detailId)}
            className={`rounded-full border p-2 transition ${
              savedIds[detailId]
                ? "border-brand-soft-sky bg-brand-ice-blue text-brand-primary"
                : "border-slate-200 text-slate-500 hover:bg-slate-50"
            }`}
          >
            <Heart
              size={15}
              className={
                savedIds[detailId] ? "fill-brand-primary" : ""
              }
            />
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-500">
        <span className="inline-flex items-center gap-1">
          <MapPin size={14} className="text-slate-400" />
          {String(detail.location)}
        </span>
        <span className="inline-flex items-center gap-1">
          <BriefcaseBusiness size={14} className="text-slate-400" />
          {JOB_TYPE_LABELS[String(detail.jobType)] ||
            String(detail.jobType)}
        </span>
        <span className="inline-flex items-center gap-1">
          <Building2 size={14} className="text-slate-400" />
          {WORK_MODE_LABELS[String(detail.workMode)] ||
            String(detail.workMode)}
        </span>
        {Boolean(detail.postedAt) && (
          <span className="inline-flex items-center gap-1">
            <CalendarDays size={14} className="text-slate-400" />
            Posted{" "}
            {new Date(String(detail.postedAt)).toLocaleDateString(
              "en-GB",
              {
                day: "2-digit",
                month: "short",
                year: "numeric",
              }
            )}
          </span>
        )}
      </div>

      {Boolean(detail.showSalary) && Number(detail.salaryMin || 0) > 0 && (
        <div className="rounded-xl bg-brand-ice-blue/70 px-3.5 py-2 text-xs font-semibold text-brand-primary">
          Salary: {String(detail.currency || "INR")}{" "}
          {Number(detail.salaryMin).toLocaleString("en-IN")}
          {Number(detail.salaryMax || 0) > Number(detail.salaryMin)
            ? ` – ${Number(detail.salaryMax).toLocaleString("en-IN")}`
            : ""}
        </div>
      )}

      {/* Apply & Save Actions */}
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        <Link
          href={
            isAuthenticated && user?.role === "JOB_SEEKER"
              ? `/job-seeker/jobs/${detailId}`
              : `/login?role=job-seeker&redirect=${encodeURIComponent(
                  `/job-seeker/jobs/${detailId}`
                )}`
          }
          className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl bg-brand-primary px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-brand-indigo"
        >
          <Send size={14} />
          Apply Now
        </Link>
        <button
          type="button"
          onClick={() => void handleToggleSave(detailId)}
          className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-brand-dark hover:bg-slate-50"
        >
          <Heart
            size={14}
            className={
              savedIds[detailId]
                ? "fill-brand-primary text-brand-primary"
                : ""
            }
          />
          {savedIds[detailId] ? "Saved" : "Save Job"}
        </button>
      </div>

      {/* Job Overview */}
      {Boolean(detail.description) && (
        <div className="border-t border-slate-100 pt-4">
          <h3 className="flex items-center gap-1.5 text-sm font-bold text-brand-dark">
            <FileText size={15} className="text-brand-primary" />
            Job Overview
          </h3>
          <p className="mt-2 line-clamp-5 whitespace-pre-line text-xs leading-6 text-slate-600">
            {String(detail.description)}
          </p>
        </div>
      )}

      {/* Requirements */}
      {detailRequirements.length > 0 && (
        <div className="border-t border-slate-100 pt-4">
          <h3 className="flex items-center gap-1.5 text-sm font-bold text-brand-dark">
            <BriefcaseBusiness
              size={15}
              className="text-brand-primary"
            />
            Requirements
          </h3>
          <ul className="mt-2 space-y-2">
            {detailRequirements.slice(0, 5).map((item, idx) => (
              <li
                key={idx}
                className="flex items-start gap-2 text-xs leading-5 text-slate-600"
              >
                <CheckCircle2
                  size={15}
                  className="mt-0.5 shrink-0 text-brand-secondary"
                />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="border-t border-slate-100 pt-3 text-right">
        <Link
          href={`/jobs/${detailId}`}
          className="inline-flex items-center gap-1 text-xs font-semibold text-brand-primary hover:underline"
        >
          Open Full Job Page
          <ExternalLink size={12} />
        </Link>
      </div>
    </div>
  );

  return (
    <div className="min-h-[75vh] bg-brand-background">
      {/* Hero Banner */}
      <section className="relative overflow-hidden bg-gradient-to-r from-[#0C0671] via-[#1B2287] to-[#06B59A] py-5 sm:py-6">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-white/5"
        />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-brand-pale-blue">
            <BriefcaseBusiness size={13} />
            Healthcare Careers
          </div>
          <h1 className="mt-2.5 text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Find Your Next Healthcare Opportunity
          </h1>
          <p className="mt-1 max-w-2xl text-xs text-brand-pale-blue/90 sm:text-sm">
            Discover verified healthcare jobs, connect with top employers and
            grow your career.
          </p>

          {/* Unified Search Bar */}
          <form
            onSubmit={handleSearchSubmit}
            className="mt-4 grid gap-2 rounded-2xl bg-white p-2 shadow-lg lg:grid-cols-[1.4fr_1fr_0.9fr_auto]"
          >
            <div className="flex items-center gap-2 rounded-xl border border-slate-200 px-3">
              <Search size={17} className="shrink-0 text-slate-400" />
              <input
                type="search"
                aria-label="Job title, specialty or skill"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Job title, specialty or skill"
                className="min-w-0 flex-1 bg-transparent py-2.5 text-sm text-brand-dark outline-none"
              />
            </div>

            <div className="flex items-center gap-2 rounded-xl border border-slate-200 px-3">
              <MapPin size={17} className="shrink-0 text-slate-400" />
              <input
                type="search"
                aria-label="City or location"
                value={locationInput}
                onChange={(e) => setLocationInput(e.target.value)}
                placeholder="City or location"
                className="min-w-0 flex-1 bg-transparent py-2.5 text-sm text-brand-dark outline-none"
              />
            </div>

            <select
              aria-label="Job type"
              value={jobTypeInput}
              onChange={(e) => setJobTypeInput(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-brand-dark outline-none"
            >
              <option value="">All Job Types</option>
              <option value="FULL_TIME">Full-time</option>
              <option value="PART_TIME">Part-time</option>
              <option value="CONTRACT">Contract</option>
              <option value="LOCUM">Locum</option>
            </select>

            <button
              type="submit"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-secondary px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#059680]"
            >
              <Search size={15} />
              Find Jobs
            </button>
          </form>
        </div>
      </section>

      {/* Main 3-Column Content */}
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        {/* Mobile Filter Trigger */}
        <div className="mb-4 flex items-center justify-between lg:hidden">
          <button
            type="button"
            onClick={() => setShowMobileFilters((p) => !p)}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-brand-dark"
          >
            <SlidersHorizontal size={15} className="text-brand-primary" />
            {showMobileFilters ? "Hide Filters" : "Filters"}
          </button>
          <span className="text-xs text-slate-600">
            Showing <strong>{sortedJobs.length}</strong> of{" "}
            <strong>{total}</strong> jobs
          </span>
        </div>

        {showMobileFilters && (
          <div className="fixed inset-0 z-50 flex items-end bg-slate-900/40 backdrop-blur-[1px] sm:items-center sm:justify-center lg:hidden">
            <div className="max-h-[85vh] w-full overflow-y-auto rounded-t-2xl bg-white p-5 shadow-2xl sm:max-w-md sm:rounded-2xl">
              <div className="mb-3 flex items-center justify-between border-b border-slate-100 pb-3">
                <span className="text-sm font-bold text-brand-dark">
                  Filter Jobs
                </span>
                <button
                  type="button"
                  aria-label="Close filters"
                  onClick={() => setShowMobileFilters(false)}
                  className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
                >
                  <X size={18} />
                </button>
              </div>
              {filterSidebarContent}
              <button
                type="button"
                onClick={() => setShowMobileFilters(false)}
                className="mt-4 w-full rounded-xl bg-brand-primary py-2.5 text-xs font-semibold text-white"
              >
                Show {sortedJobs.length} Jobs
              </button>
            </div>
          </div>
        )}

        <div className="grid gap-5 lg:grid-cols-[220px_1fr_340px] xl:grid-cols-[250px_1fr_420px] 2xl:grid-cols-[260px_1fr_460px]">
          {/* Left Filter Sidebar */}
          <aside className="hidden h-fit rounded-2xl border border-slate-200 bg-white p-4 lg:sticky lg:top-24 lg:block lg:max-h-[calc(100vh-7rem)] lg:overflow-y-auto">
            {filterSidebarContent}
          </aside>

          {/* Middle Job List */}
          <div className="min-w-0 space-y-4">
            {/* Count & Sort */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="hidden text-sm text-slate-600 lg:block">
                Showing <strong className="text-brand-dark">{sortedJobs.length}</strong>{" "}
                of <strong className="text-brand-dark">{total}</strong> jobs
              </p>
              <div className="flex items-center gap-2 text-xs">
                <span className="text-slate-500">Sort by:</span>
                <select
                  aria-label="Sort jobs"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-brand-dark outline-none"
                >
                  <option value="RECENT">Most Recent</option>
                  <option value="SALARY_HIGH">Salary: High to Low</option>
                  <option value="EXPERIENCE_LOW">Experience: Low to High</option>
                </select>
              </div>
            </div>

            {/* Active Filter Chips */}
            {activeChips.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {activeChips.map((chip) => (
                  <button
                    key={chip.key}
                    type="button"
                    onClick={chip.onClear}
                    className="inline-flex items-center gap-1.5 rounded-full border border-brand-secondary/30 bg-brand-soft-mint px-3 py-1 text-xs font-medium text-brand-dark hover:bg-emerald-100/70"
                  >
                    {chip.label}
                    <X size={12} />
                  </button>
                ))}
              </div>
            )}

            {error && (
              <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                {error}
              </div>
            )}

            {loading ? (
              <div className="flex items-center justify-center rounded-2xl border border-slate-200 bg-white py-20 text-sm text-slate-500">
                <Loader2
                  size={20}
                  className="mr-2 animate-spin text-brand-secondary"
                />
                Loading healthcare jobs...
              </div>
            ) : sortedJobs.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-200 bg-white px-6 py-16 text-center">
                <SearchX size={40} className="mx-auto text-slate-300" />
                <h2 className="mt-4 text-lg font-semibold text-brand-dark">
                  No published jobs match your search
                </h2>
                <p className="mt-1.5 text-xs text-slate-500">
                  Try clearing your filters or adjusting your search keywords.
                </p>
                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={clearAllFilters}
                    className="mt-4 rounded-xl bg-brand-primary px-4 py-2 text-xs font-semibold text-white hover:bg-brand-indigo"
                  >
                    Clear All Filters
                  </button>
                )}
              </div>
            ) : (
              <div className="space-y-3">
                {sortedJobs.map((job) => {
                  const id = String(job.id);
                  const isSelected = selectedJobId === id;
                  const isSaved = Boolean(savedIds[id]);
                  const logo = job.employerLogo ? String(job.employerLogo) : "";
                  const jType = String(job.jobType || "");
                  const wMode = String(job.workMode || "");

                  return (
                    <article
                      key={id}
                      onClick={() => {
                        setSelectedJobId(id);
                        setMobileDetailOpen(true);
                      }}
                      className={`cursor-pointer rounded-2xl border bg-white p-4 transition-all ${
                        isSelected
                          ? "border-brand-secondary ring-1 ring-brand-secondary/30 shadow-sm"
                          : "border-slate-200 hover:border-brand-soft-sky hover:shadow-sm"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex min-w-0 items-start gap-3">
                          <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-brand-ice-blue text-brand-primary">
                            {logo ? (
                              <Image
                                src={logo}
                                alt={String(job.employerName)}
                                width={44}
                                height={44}
                                unoptimized
                                className="h-11 w-11 object-cover"
                              />
                            ) : (
                              <Building2 size={20} />
                            )}
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <h2 className="truncate text-sm font-bold text-brand-dark sm:text-base">
                                {String(job.title)}
                              </h2>
                              {Boolean(job.isVerified) && (
                                <BadgeCheck
                                  size={15}
                                  className="shrink-0 text-brand-secondary"
                                />
                              )}
                            </div>
                            <p className="truncate text-xs text-slate-600">
                              {String(job.employerName)}
                            </p>
                          </div>
                        </div>

                        <button
                          type="button"
                          aria-label={isSaved ? "Unsave job" : "Save job"}
                          onClick={(e) => {
                            e.stopPropagation();
                            void handleToggleSave(id);
                          }}
                          className={`rounded-full p-1.5 transition ${
                            isSaved
                              ? "bg-brand-ice-blue text-brand-primary"
                              : "text-slate-400 hover:bg-slate-100 hover:text-brand-primary"
                          }`}
                        >
                          <Heart
                            size={17}
                            className={isSaved ? "fill-brand-primary" : ""}
                          />
                        </button>
                      </div>

                      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-500">
                        <span className="inline-flex items-center gap-1">
                          <MapPin size={13} className="text-slate-400" />
                          {String(job.location)}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <BriefcaseBusiness size={13} className="text-slate-400" />
                          {JOB_TYPE_LABELS[jType] || jType}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Building2 size={13} className="text-slate-400" />
                          {WORK_MODE_LABELS[wMode] || wMode}
                        </span>
                        {Boolean(job.postedAt) && (
                          <span className="inline-flex items-center gap-1">
                            <Clock3 size={13} className="text-slate-400" />
                            Posted{" "}
                            {new Date(String(job.postedAt)).toLocaleDateString(
                              "en-GB",
                              {
                                day: "2-digit",
                                month: "short",
                                year: "numeric",
                              }
                            )}
                          </span>
                        )}
                      </div>

                      {/* Mobile quick link to full details */}
                      <div className="mt-3 flex items-center justify-end lg:hidden">
                        <Link
                          href={`/jobs/${id}`}
                          onClick={(e) => e.stopPropagation()}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-brand-primary hover:underline"
                        >
                          View Details
                          <ExternalLink size={12} />
                        </Link>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}

            {totalPages > 1 && (
              <div className="flex items-center justify-center gap-3 pt-2">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => p - 1)}
                  className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-brand-dark disabled:opacity-40"
                >
                  Previous
                </button>
                <span className="text-xs text-slate-600">
                  Page {page} of {totalPages}
                </span>
                <button
                  type="button"
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => p + 1)}
                  className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-brand-dark disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            )}
          </div>

          {/* Right Sticky Job Detail Panel (Desktop) */}
          <aside className="hidden lg:block">
            <div className="sticky top-24 max-h-[calc(100vh-7rem)] overflow-y-auto rounded-2xl border border-slate-200 bg-white p-5">
              {jobDetailContent}
            </div>
          </aside>
        </div>

        {/* Mobile/Tablet Job Detail Drawer */}
        {mobileDetailOpen && (
          <div className="fixed inset-0 z-50 flex items-end bg-slate-900/40 backdrop-blur-[1px] sm:items-center sm:justify-center lg:hidden">
            <div className="max-h-[88vh] w-full overflow-y-auto rounded-t-2xl bg-white p-5 shadow-2xl sm:max-w-lg sm:rounded-2xl">
              <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3">
                <span className="text-xs font-bold uppercase tracking-wider text-brand-primary">
                  Job Details
                </span>
                <button
                  type="button"
                  aria-label="Close job details"
                  onClick={() => setMobileDetailOpen(false)}
                  className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
                >
                  <X size={18} />
                </button>
              </div>
              {jobDetailContent}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function PublicJobsPage() {
  return (
    <Suspense
      fallback={
        <div className="py-20 text-center text-sm text-slate-500">
          Loading healthcare jobs...
        </div>
      }
    >
      <PublicJobsContent />
    </Suspense>
  );
}
