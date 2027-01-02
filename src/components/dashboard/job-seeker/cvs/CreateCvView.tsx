"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Briefcase,
  Check,
  CheckCircle2,
  Eye,
  FileCheck2,
  FilePlus2,
  Loader2,
  Search,
  UserCheck,
} from "lucide-react";

import AppModal from "@/components/ui/modal";
import { ApiError } from "@/lib/api";
import { notify } from "@/lib/notify";
import { cvService } from "@/services/cvService";
import { jobSearchApi } from "@/services/jobSeekerJobService";
import { profileService } from "@/services/profileService";
import type { JobSeekerJob } from "@/types/jobSeekerJob";
import type { JobSeekerProfile } from "@/types/profile";
import {
  CV_TEMPLATE_OPTIONS,
  type CvData,
  type CvTemplateKey,
  type CvUsageMeta,
} from "@/types/cv";
import CvA4Preview from "./CvA4Preview";

function parseTemplateParam(value: string | null): CvTemplateKey {
  if (
    value === "ATS_CLASSIC" ||
    value === "ATS_CLINICAL" ||
    value === "ATS_FRESHER"
  ) {
    return value;
  }
  return "ATS_CLASSIC";
}

const STEPS = [
  { num: 1, label: "Method & Target" },
  { num: 2, label: "Template" },
  { num: 3, label: "Profile & Details" },
  { num: 4, label: "Review & Create" },
] as const;

const SAMPLE_PREVIEW_DATA: CvData = {
  contact: {
    fullName: "Dr. Ananya Menon",
    email: "ananya.menon@example.com",
    phone: "+91 98765 43210",
    city: "Kochi",
    state: "Kerala",
    country: "India",
    linkedinUrl: "",
  },
  headline: "Resident Medical Officer — Critical Care",
  professionalSummary:
    "Dedicated medical graduate with hands-on ICU and emergency ward experience. Skilled in patient triage, clinical documentation, and multidisciplinary care coordination.",
  workExperience: [
    {
      organization: "City Medical Centre",
      designation: "Junior Resident",
      startDate: "2024-01",
      endDate: null,
      currentlyWorking: true,
      responsibilities:
        "Managed inpatient ward rounds and emergency triage assessments.\nCoordinated diagnostic workups and daily clinical progress notes.",
    },
  ],
  education: [
    {
      degree: "MBBS",
      institution: "Government Medical College",
      specialization: "General Medicine",
      graduationYear: 2023,
    },
  ],
  skills: [
    { name: "Clinical Assessment" },
    { name: "Emergency Triage" },
    { name: "ICU Monitoring" },
  ],
  certifications: [
    {
      name: "BLS & ACLS",
      issuer: "AHA",
      year: 2024,
      licenseNumber: "REG-2024-1042",
    },
  ],
  languages: [{ language: "English", proficiency: "Fluent" }],
};

export default function CreateCvView() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [step, setStep] = useState<number>(1);
  const [mode, setMode] = useState<"GENERAL" | "JOB_SPECIFIC">("GENERAL");
  const [title, setTitle] = useState("");
  const [targetRole, setTargetRole] = useState("");
  const [headlineOverride, setHeadlineOverride] = useState("");
  const [summaryOverride, setSummaryOverride] = useState("");
  const [templateKey, setTemplateKey] = useState<CvTemplateKey>(() =>
    parseTemplateParam(searchParams.get("template"))
  );
  const [selectedJobId, setSelectedJobId] = useState("");
  const [jobSearch, setJobSearch] = useState("");
  const [jobs, setJobs] = useState<JobSeekerJob[]>([]);
  const [profile, setProfile] = useState<JobSeekerProfile | null>(null);
  const [loadingInit, setLoadingInit] = useState(true);
  const [meta, setMeta] = useState<CvUsageMeta | null>(null);
  const [previewTemplate, setPreviewTemplate] = useState<CvTemplateKey | null>(
    null
  );
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    async function init() {
      try {
        const [cvsRes, jobsRes, profileRes] = await Promise.all([
          cvService.listMyCvs(),
          jobSearchApi.getJobs({ limit: 40 }).catch(() => ({ jobs: [] })),
          profileService.getProfile().catch(() => null),
        ]);
        if (!active) return;
        setMeta(cvsRes.data.meta);
        setJobs(jobsRes.jobs ?? []);
        if (profileRes) {
          setProfile(profileRes);
          setHeadlineOverride(profileRes.designation ?? "");
          setSummaryOverride(profileRes.professionalSummary ?? "");
        }
      } catch {
        // non-blocking
      } finally {
        if (active) setLoadingInit(false);
      }
    }
    void init();
    return () => {
      active = false;
    };
  }, []);

  const filteredJobs = useMemo(() => {
    const q = jobSearch.trim().toLowerCase();
    if (!q) return jobs;
    return jobs.filter(
      (j) =>
        j.title.toLowerCase().includes(q) ||
        (j.specialty ?? "").toLowerCase().includes(q) ||
        j.employerName.toLowerCase().includes(q)
    );
  }, [jobs, jobSearch]);

  const selectedJob = useMemo(
    () => jobs.find((j) => j.id === selectedJobId) ?? null,
    [jobs, selectedJobId]
  );

  const maxReached = meta ? meta.savedCount >= meta.maxSaved : false;

  function handleNext() {
    if (step === 1 && mode === "JOB_SPECIFIC" && !selectedJobId) {
      notify.error("Please select a published job to tailor your CV.");
      return;
    }
    setStep((s) => Math.min(4, s + 1));
  }

  async function handleCreateDraft() {
    if (submitting || maxReached) return;
    if (mode === "JOB_SPECIFIC" && !selectedJobId) {
      notify.error("Please select a published job to tailor your CV.");
      setStep(1);
      return;
    }

    setSubmitting(true);
    try {
      const res = await cvService.importProfileAndCreateDraft({
        title: title.trim() || undefined,
        templateKey,
        targetRole:
          targetRole.trim() ||
          (mode === "JOB_SPECIFIC" ? selectedJob?.title ?? null : null),
        targetJobId: mode === "JOB_SPECIFIC" ? selectedJobId : null,
      });

      const created = res.data;
      const hasOverrides =
        headlineOverride.trim() !== (created.cvData.headline ?? "") ||
        summaryOverride.trim() !== (created.cvData.professionalSummary ?? "");

      if (hasOverrides) {
        await cvService.updateCv(created.id, {
          cvData: {
            ...created.cvData,
            headline: headlineOverride.trim(),
            professionalSummary: summaryOverride.trim(),
          },
          expectedVersion: created.version,
        });
      }

      notify.success("CV draft created from your profile.");
      router.push(`/job-seeker/cvs/${created.id}`);
    } catch (err) {
      notify.error(
        err instanceof ApiError
          ? err.message
          : "Unable to create CV draft. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link
            href="/job-seeker/cvs"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-[#0C0671]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to My CVs
          </Link>
          <h1 className="mt-2 text-2xl font-bold text-[#0C0671]">
            Create Healthcare CV
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Follow the guided steps below to import your profile and build an ATS-ready CV.
          </p>
        </div>
      </div>

      {/* Step Progress Indicator */}
      <nav
        aria-label="CV Creation Steps"
        className="grid grid-cols-2 gap-2 rounded-2xl border border-slate-200 bg-white p-3 shadow-xs sm:grid-cols-4"
      >
        {STEPS.map((item) => {
          const isCurrent = step === item.num;
          const isDone = step > item.num;
          return (
            <button
              key={item.num}
              type="button"
              onClick={() => {
                if (item.num <= step || (mode === "GENERAL" || selectedJobId)) {
                  setStep(item.num);
                }
              }}
              className={`flex items-center gap-2.5 rounded-xl px-3 py-2 text-left transition ${
                isCurrent
                  ? "bg-[#0C0671] text-white"
                  : isDone
                    ? "bg-[#EAF7FD] text-[#0C0671]"
                    : "bg-slate-50 text-slate-600 hover:bg-slate-100"
              }`}
            >
              <span
                className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                  isCurrent
                    ? "bg-white text-[#0C0671]"
                    : isDone
                      ? "bg-[#06B59A] text-white"
                      : "bg-white text-slate-600"
                }`}
              >
                {isDone ? <Check className="h-3.5 w-3.5" /> : item.num}
              </span>
              <span className="truncate text-xs font-semibold">{item.label}</span>
            </button>
          );
        })}
      </nav>

      {maxReached ? (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          You have reached the maximum of {meta?.maxSaved ?? 5} saved CVs. Please delete an existing CV before creating a new one.
        </div>
      ) : null}

      {/* Step 1: Method & Target */}
      {step === 1 ? (
        <section className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
          <div>
            <h2 className="text-base font-bold text-[#0C0671]">
              1. Choose Creation Method
            </h2>
            <p className="mt-0.5 text-xs text-slate-600">
              Start with a general healthcare CV or tailor your CV to a published D5 Connect vacancy.
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => {
                setMode("GENERAL");
                setSelectedJobId("");
              }}
              className={`rounded-xl border p-4 text-left transition ${
                mode === "GENERAL"
                  ? "border-[#0C0671] bg-[#EAF7FD]/60 ring-1 ring-[#0C0671]"
                  : "border-slate-200 hover:border-[#50C4FA]"
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold text-[#0C0671]">
                  General Healthcare CV
                </span>
                {mode === "GENERAL" ? (
                  <CheckCircle2 className="h-4 w-4 text-[#06B59A]" />
                ) : null}
              </div>
              <p className="mt-1 text-xs text-slate-600">
                All-purpose ATS CV populated from your verified profile for hospital & clinic applications.
              </p>
            </button>

            <button
              type="button"
              onClick={() => setMode("JOB_SPECIFIC")}
              className={`rounded-xl border p-4 text-left transition ${
                mode === "JOB_SPECIFIC"
                  ? "border-[#0C0671] bg-[#EAF7FD]/60 ring-1 ring-[#0C0671]"
                  : "border-slate-200 hover:border-[#50C4FA]"
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold text-[#0C0671]">
                  Job-Specific Tailored CV
                </span>
                {mode === "JOB_SPECIFIC" ? (
                  <CheckCircle2 className="h-4 w-4 text-[#06B59A]" />
                ) : null}
              </div>
              <p className="mt-1 text-xs text-slate-600">
                Link a published vacancy for keyword matching, ATS job alignment, and tailored summaries.
              </p>
            </button>
          </div>

          {mode === "JOB_SPECIFIC" ? (
            <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
              <label className="block text-xs font-semibold text-slate-700">
                Select Published Vacancy *
              </label>
              <div className="relative">
                <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={jobSearch}
                  onChange={(e) => setJobSearch(e.target.value)}
                  placeholder="Search jobs by title, specialty, or hospital..."
                  className="w-full rounded-xl border border-slate-200 bg-white py-2 pr-3 pl-9 text-sm text-slate-800 outline-none focus:border-[#50C4FA]"
                />
              </div>

              {loadingInit ? (
                <p className="text-xs text-slate-500">Loading published jobs...</p>
              ) : filteredJobs.length === 0 ? (
                <p className="text-xs text-slate-500">
                  No matching published jobs found.
                </p>
              ) : (
                <div className="max-h-52 space-y-2 overflow-y-auto pr-1">
                  {filteredJobs.map((job) => (
                    <button
                      key={job.id}
                      type="button"
                      onClick={() => {
                        setSelectedJobId(job.id);
                        if (!title.trim()) setTitle(`${job.title} CV`);
                        if (!targetRole.trim()) setTargetRole(job.title);
                      }}
                      className={`flex w-full items-center justify-between rounded-xl border bg-white px-3.5 py-2.5 text-left transition ${
                        selectedJobId === job.id
                          ? "border-[#0C0671] ring-1 ring-[#0C0671]"
                          : "border-slate-200 hover:border-[#50C4FA]"
                      }`}
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-[#0C0671]">
                          {job.title}
                        </p>
                        <p className="truncate text-xs text-slate-500">
                          {job.employerName} • {job.specialty}
                        </p>
                      </div>
                      <Briefcase className="h-4 w-4 shrink-0 text-slate-400" />
                    </button>
                  ))}
                </div>
              )}
            </div>
          ) : null}

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                CV Title (optional)
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                maxLength={160}
                placeholder="e.g., ICU Resident Doctor CV"
                className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-800 outline-none focus:border-[#50C4FA]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Target Role (optional)
              </label>
              <input
                type="text"
                value={targetRole}
                onChange={(e) => setTargetRole(e.target.value)}
                maxLength={160}
                placeholder="e.g., Staff Nurse / Resident Medical Officer"
                className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-800 outline-none focus:border-[#50C4FA]"
              />
            </div>
          </div>
        </section>
      ) : null}

      {/* Step 2: Template */}
      {step === 2 ? (
        <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
          <div>
            <h2 className="text-base font-bold text-[#0C0671]">
              2. Select ATS-Friendly Template
            </h2>
            <p className="mt-0.5 text-xs text-slate-600">
              All templates are single-column, text-based, and switchable later without losing your content.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            {CV_TEMPLATE_OPTIONS.map((tpl) => {
              const isSelected = templateKey === tpl.key;
              return (
                <div
                  key={tpl.key}
                  onClick={() => setTemplateKey(tpl.key)}
                  className={`flex cursor-pointer flex-col justify-between rounded-xl border p-4 transition ${
                    isSelected
                      ? "border-[#0C0671] bg-[#EAF7FD]/60 ring-1 ring-[#0C0671]"
                      : "border-slate-200 hover:border-[#50C4FA]"
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-full bg-[#EAF7FD] px-2.5 py-0.5 text-[11px] font-semibold text-[#0C0671]">
                        {tpl.badge}
                      </span>
                      {isSelected ? (
                        <CheckCircle2 className="h-4 w-4 text-[#06B59A]" />
                      ) : null}
                    </div>
                    <h3 className="mt-2.5 text-sm font-bold text-[#0C0671]">
                      {tpl.name}
                    </h3>
                    <p className="mt-1 text-xs text-slate-600">
                      {tpl.description}
                    </p>
                    <p className="mt-2 text-[11px] font-medium text-slate-500">
                      Best for: {tpl.bestFor}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setPreviewTemplate(tpl.key);
                    }}
                    className="mt-3 inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    Preview Layout
                  </button>
                </div>
              );
            })}
          </div>
        </section>
      ) : null}

      {/* Step 3: Profile Import & Initial Details */}
      {step === 3 ? (
        <section className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
          <div className="flex items-start gap-3 rounded-xl border border-sky-200 bg-[#EAF7FD]/70 p-4">
            <UserCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#0284C7]" />
            <div>
              <h2 className="text-sm font-bold text-[#0C0671]">
                Automatic Profile Import Ready
              </h2>
              <p className="mt-0.5 text-xs text-slate-700">
                Your saved Education, Clinical Experience, Skills, Registrations, Certifications, and Languages will be imported into this CV draft automatically.
              </p>
              {profile ? (
                <div className="mt-2 flex flex-wrap gap-2 text-[11px] font-semibold text-[#0C0671]">
                  <span className="rounded-md bg-white px-2 py-0.5">
                    {profile.education?.length ?? 0} Education
                  </span>
                  <span className="rounded-md bg-white px-2 py-0.5">
                    {profile.workExperience?.length ?? 0} Experience
                  </span>
                  <span className="rounded-md bg-white px-2 py-0.5">
                    {profile.skills?.length ?? 0} Skills
                  </span>
                  <span className="rounded-md bg-white px-2 py-0.5">
                    {profile.certifications?.length ?? 0} Certifications
                  </span>
                </div>
              ) : null}
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                CV Headline
              </label>
              <input
                type="text"
                value={headlineOverride}
                onChange={(e) => setHeadlineOverride(e.target.value)}
                maxLength={180}
                placeholder="e.g., Senior Critical Care Nurse | BLS & ACLS Certified"
                className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-800 outline-none focus:border-[#50C4FA]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Professional Summary
              </label>
              <textarea
                rows={4}
                value={summaryOverride}
                onChange={(e) => setSummaryOverride(e.target.value)}
                maxLength={2500}
                placeholder="Summarize your clinical training, specialties, and patient-care experience..."
                className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-800 outline-none focus:border-[#50C4FA]"
              />
            </div>
          </div>
        </section>
      ) : null}

      {/* Step 4: Review & Create */}
      {step === 4 ? (
        <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
          <h2 className="text-base font-bold text-[#0C0671]">
            4. Review & Create CV Draft
          </h2>
          <div className="grid gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm sm:grid-cols-2">
            <div>
              <p className="text-xs font-semibold text-slate-500">Purpose</p>
              <p className="mt-0.5 font-semibold text-[#0C0671]">
                {mode === "JOB_SPECIFIC"
                  ? `Tailored for ${selectedJob?.title ?? "Selected Job"}`
                  : "General Healthcare CV"}
              </p>
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-500">Template</p>
              <p className="mt-0.5 font-semibold text-[#0C0671]">
                {CV_TEMPLATE_OPTIONS.find((t) => t.key === templateKey)?.name}
              </p>
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-500">CV Title</p>
              <p className="mt-0.5 font-semibold text-[#0C0671]">
                {title.trim() || "Auto-named from profile / target job"}
              </p>
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-500">Target Role</p>
              <p className="mt-0.5 font-semibold text-[#0C0671]">
                {targetRole.trim() || headlineOverride.trim() || "From profile"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs text-slate-600">
            <FileCheck2 className="h-4 w-4 shrink-0 text-[#06B59A]" />
            <span>
              Your draft opens directly in the interactive editor where you can customize every section, run ATS checks, and export PDF/DOCX.
            </span>
          </div>
        </section>
      ) : null}

      {/* Step Navigation Footer */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
        <button
          type="button"
          disabled={step === 1 || submitting}
          onClick={() => setStep((s) => Math.max(1, s - 1))}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </button>

        {step < 4 ? (
          <button
            type="button"
            onClick={handleNext}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#0C0671] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#16108E]"
          >
            Continue
            <ArrowRight className="h-4 w-4" />
          </button>
        ) : (
          <button
            type="button"
            disabled={submitting || maxReached}
            onClick={() => void handleCreateDraft()}
            className="inline-flex items-center gap-2 rounded-xl bg-[#0C0671] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#16108E] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {submitting ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <FilePlus2 className="h-4 w-4" />
            )}
            Import Profile & Open Editor
          </button>
        )}
      </div>

      {/* Template Preview Modal */}
      <AppModal
        open={Boolean(previewTemplate)}
        onClose={() => setPreviewTemplate(null)}
        title={
          previewTemplate
            ? `${CV_TEMPLATE_OPTIONS.find((t) => t.key === previewTemplate)?.name} — Preview`
            : "Template Preview"
        }
      >
        {previewTemplate ? (
          <div className="max-h-[75vh] overflow-y-auto rounded-xl bg-[#F6F7FB] p-3 sm:p-5">
            <CvA4Preview
              cvData={SAMPLE_PREVIEW_DATA}
              templateKey={previewTemplate}
            />
          </div>
        ) : null}
      </AppModal>
    </div>
  );
}
