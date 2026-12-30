"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  Briefcase,
  CheckCircle2,
  FilePlus2,
  FileCheck2,
  LayoutTemplate,
  Loader2,
  Search,
} from "lucide-react";

import { ApiError } from "@/lib/api";
import { notify } from "@/lib/notify";
import { cvService } from "@/services/cvService";
import { jobSearchApi } from "@/services/jobSeekerJobService";
import type { JobSeekerJob } from "@/types/jobSeekerJob";
import {
  CV_TEMPLATE_OPTIONS,
  type CvTemplateKey,
  type CvUsageMeta,
} from "@/types/cv";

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

export default function CreateCvView() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [mode, setMode] = useState<"GENERAL" | "JOB_SPECIFIC">("GENERAL");
  const [title, setTitle] = useState("");
  const [targetRole, setTargetRole] = useState("");
  const [templateKey, setTemplateKey] = useState<CvTemplateKey>(() =>
    parseTemplateParam(searchParams.get("template"))
  );
  const [selectedJobId, setSelectedJobId] = useState("");
  const [jobSearch, setJobSearch] = useState("");
  const [jobs, setJobs] = useState<JobSeekerJob[]>([]);
  const [loadingJobs, setLoadingJobs] = useState(false);
  const [meta, setMeta] = useState<CvUsageMeta | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    async function init() {
      setLoadingJobs(true);
      try {
        const [cvsRes, jobsRes] = await Promise.all([
          cvService.listMyCvs(),
          jobSearchApi.getJobs({ limit: 40 }),
        ]);
        if (!active) return;
        setMeta(cvsRes.data.meta);
        setJobs(jobsRes.jobs ?? []);
      } catch {
        // Non-blocking for job list; user can still create a general CV
      } finally {
        if (active) setLoadingJobs(false);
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

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (submitting || maxReached) return;
    if (mode === "JOB_SPECIFIC" && !selectedJobId) {
      notify.error("Please select a published job to tailor your CV.");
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
      notify.success("CV draft created from your profile.");
      router.push(`/job-seeker/cvs/${res.data.id}`);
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
            Create ATS-Friendly CV
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Auto-populate your education, clinical experience, skills, and registrations from your profile, then edit every field in the editor.
          </p>
        </div>

        <Link
          href="/job-seeker/cvs/templates"
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:border-[#50C4FA]"
        >
          <LayoutTemplate className="h-4 w-4 text-[#0284C7]" />
          Compare Templates
        </Link>
      </div>

      {maxReached ? (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          You have reached the maximum of {meta?.maxSaved ?? 5} saved CVs. Please delete an existing CV before creating a new one.
        </div>
      ) : null}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Step 1: Purpose */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
          <h2 className="text-base font-bold text-[#0C0671]">
            1. Choose CV Purpose
          </h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => {
                setMode("GENERAL");
                setSelectedJobId("");
              }}
              className={`rounded-xl border p-4 text-left transition ${
                mode === "GENERAL"
                  ? "border-[#0C0671] bg-[#F0F9FF]"
                  : "border-slate-200 hover:border-slate-300"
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
                Clean all-purpose CV populated from your profile for broad healthcare applications.
              </p>
            </button>

            <button
              type="button"
              onClick={() => setMode("JOB_SPECIFIC")}
              className={`rounded-xl border p-4 text-left transition ${
                mode === "JOB_SPECIFIC"
                  ? "border-[#0C0671] bg-[#F0F9FF]"
                  : "border-slate-200 hover:border-slate-300"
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
                Link a published vacancy on D5 Connect to tailor your headline and summary.
              </p>
            </button>
          </div>

          {mode === "JOB_SPECIFIC" ? (
            <div className="mt-4 space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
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

              {loadingJobs ? (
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

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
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

        {/* Step 2: ATS Template */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
          <h2 className="text-base font-bold text-[#0C0671]">
            2. Select ATS-Friendly Template
          </h2>
          <p className="mt-1 text-xs text-slate-600">
            All templates use single-column text formatting with standard headings for reliable ATS parsing.
          </p>

          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            {CV_TEMPLATE_OPTIONS.map((tpl) => (
              <button
                key={tpl.key}
                type="button"
                onClick={() => setTemplateKey(tpl.key)}
                className={`flex flex-col justify-between rounded-xl border p-4 text-left transition ${
                  templateKey === tpl.key
                    ? "border-[#0C0671] bg-[#F0F9FF] ring-1 ring-[#0C0671]"
                    : "border-slate-200 hover:border-[#50C4FA]"
                }`}
              >
                <div>
                  <span className="inline-block rounded-full bg-[#E0F2FE] px-2.5 py-0.5 text-[11px] font-semibold text-[#0C0671]">
                    {tpl.badge}
                  </span>
                  <h3 className="mt-2 text-sm font-bold text-[#0C0671]">
                    {tpl.name}
                  </h3>
                  <p className="mt-1 text-xs text-slate-600">
                    {tpl.description}
                  </p>
                </div>
                <p className="mt-3 text-[11px] font-medium text-slate-500">
                  Best for: {tpl.bestFor}
                </p>
              </button>
            ))}
          </div>
        </section>

        {/* Submit */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center gap-2 text-xs text-slate-600">
            <FileCheck2 className="h-4 w-4 text-[#0284C7]" />
            <span>
              Your profile data is imported as a separate editable draft without altering your uploaded resumes.
            </span>
          </div>

          <button
            type="submit"
            disabled={submitting || maxReached}
            className="inline-flex items-center gap-2 rounded-xl bg-[#0C0671] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#16108E] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {submitting ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <FilePlus2 className="h-4 w-4" />
            )}
            Import Profile & Create Draft
          </button>
        </div>
      </form>
    </div>
  );
}
