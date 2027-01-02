"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Briefcase,
  Check,
  CheckCircle2,
  Eye,
  FileCheck2,
  FileEdit,
  Loader2,
  RefreshCw,
  Search,
  Sparkles,
  Target,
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
  type GeneratedCv,
} from "@/types/cv";
import CvA4Preview from "./CvA4Preview";

type CreationMethod = "AI" | "TAILOR" | "MANUAL";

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

  const [method, setMethod] = useState<CreationMethod>("AI");
  const [templateKey, setTemplateKey] = useState<CvTemplateKey>(() =>
    parseTemplateParam(searchParams.get("template"))
  );
  const [title, setTitle] = useState("");
  const [targetRole, setTargetRole] = useState("");
  const [extraSkills, setExtraSkills] = useState("");

  // Missing essential info overrides (when profile lacks them)
  const [phoneOverride, setPhoneOverride] = useState("");
  const [cityOverride, setCityOverride] = useState("");
  const [headlineOverride, setHeadlineOverride] = useState("");

  // Tailor to a Job state
  const [tailorSource, setTailorSource] = useState<"PROFILE" | "EXISTING">(
    "PROFILE"
  );
  const [sourceCvId, setSourceCvId] = useState("");
  const [selectedJobId, setSelectedJobId] = useState("");
  const [jobSearch, setJobSearch] = useState("");

  const [jobs, setJobs] = useState<JobSeekerJob[]>([]);
  const [existingCvs, setExistingCvs] = useState<GeneratedCv[]>([]);
  const [profile, setProfile] = useState<JobSeekerProfile | null>(null);
  const [meta, setMeta] = useState<CvUsageMeta | null>(null);
  const [loadingInit, setLoadingInit] = useState(true);
  const [previewTemplate, setPreviewTemplate] = useState<CvTemplateKey | null>(
    null
  );

  const [submitting, setSubmitting] = useState(false);
  const [progressText, setProgressText] = useState("");
  const [createdDraftIdForRetry, setCreatedDraftIdForRetry] = useState<
    string | null
  >(null);
  const [generationError, setGenerationError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function init() {
      try {
        const [cvsRes, jobsRes, profileRes] = await Promise.all([
          cvService.listMyCvs(),
          jobSearchApi.getJobs({ limit: 50 }).catch(() => ({ jobs: [] })),
          profileService.getProfile().catch(() => null),
        ]);
        if (!active) return;
        setMeta(cvsRes.data.meta);
        setExistingCvs(cvsRes.data.cvs ?? []);
        if (cvsRes.data.cvs?.length) {
          setSourceCvId(cvsRes.data.cvs[0].id);
        }
        setJobs(jobsRes.jobs ?? []);
        if (profileRes) {
          setProfile(profileRes);
          setPhoneOverride(profileRes.phone ?? "");
          setCityOverride(profileRes.city ?? "");
          setHeadlineOverride(profileRes.designation ?? "");
          setTargetRole(profileRes.designation ?? "");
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
        j.employerName.toLowerCase().includes(q) ||
        j.location.toLowerCase().includes(q)
    );
  }, [jobs, jobSearch]);

  const selectedJob = useMemo(
    () => jobs.find((j) => j.id === selectedJobId) ?? null,
    [jobs, selectedJobId]
  );

  const missingEssentials = useMemo(() => {
    if (!profile) return [];
    const missing: Array<{ key: string; label: string }> = [];
    if (!profile.phone?.trim()) missing.push({ key: "phone", label: "Phone number" });
    if (!profile.city?.trim()) missing.push({ key: "city", label: "City" });
    if (!profile.designation?.trim())
      missing.push({ key: "headline", label: "Current role / designation" });
    if ((profile.skills?.length ?? 0) === 0)
      missing.push({ key: "skills", label: "Key skills" });
    return missing;
  }, [profile]);

  const maxReached = meta ? meta.savedCount >= meta.maxSaved : false;
  const aiEnabled = meta?.aiEnabled ?? false;
  const remainingToday = meta?.remainingToday ?? 0;

  async function applyProfileOverrides(draft: GeneratedCv) {
    const extraSkillList = extraSkills
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    const hasPhoneChange =
      phoneOverride.trim() && phoneOverride.trim() !== draft.cvData.contact.phone;
    const hasCityChange =
      cityOverride.trim() && cityOverride.trim() !== draft.cvData.contact.city;
    const hasHeadlineChange =
      headlineOverride.trim() && headlineOverride.trim() !== draft.cvData.headline;

    if (!hasPhoneChange && !hasCityChange && !hasHeadlineChange && extraSkillList.length === 0) {
      return draft;
    }

    const existingNames = new Set(
      draft.cvData.skills.map((s) => s.name.trim().toLowerCase())
    );
    const mergedSkills = [...draft.cvData.skills];
    for (const sk of extraSkillList) {
      if (!existingNames.has(sk.toLowerCase())) {
        mergedSkills.push({ name: sk, level: null });
        existingNames.add(sk.toLowerCase());
      }
    }

    const updated = await cvService.updateCv(draft.id, {
      cvData: {
        ...draft.cvData,
        contact: {
          ...draft.cvData.contact,
          phone: phoneOverride.trim() || draft.cvData.contact.phone,
          city: cityOverride.trim() || draft.cvData.contact.city,
        },
        headline: headlineOverride.trim() || draft.cvData.headline,
        skills: mergedSkills,
      },
      expectedVersion: draft.version,
    });
    return updated.data;
  }

  async function handleSubmit() {
    if (submitting) return;
    setGenerationError(null);

    if (method === "TAILOR" && !selectedJobId) {
      notify.error("Select a job", "Please search and select a job vacancy first.");
      return;
    }

    const creatingNew = !(method === "TAILOR" && tailorSource === "EXISTING");
    if (creatingNew && maxReached && !createdDraftIdForRetry) {
      notify.error(
        "CV limit reached",
        `You have reached the maximum of ${meta?.maxSaved ?? 5} saved CVs.`
      );
      return;
    }

    setSubmitting(true);
    try {
      let workingCvId = createdDraftIdForRetry;

      if (!workingCvId) {
        if (method === "TAILOR" && tailorSource === "EXISTING") {
          if (!sourceCvId) {
            throw new Error("Please select an existing CV to tailor.");
          }
          setProgressText("Preparing your selected CV for tailoring...");
          const existingRes = await cvService.getCvById(sourceCvId);
          const updated = await cvService.updateCv(sourceCvId, {
            templateKey,
            targetJobId: selectedJobId,
            targetRole: selectedJob?.title ?? existingRes.data.targetRole ?? null,
            expectedVersion: existingRes.data.version,
          });
          workingCvId = updated.data.id;
        } else {
          setProgressText("Importing your profile information...");
          const draftRes = await cvService.importProfileAndCreateDraft({
            title:
              title.trim() ||
              (method === "TAILOR" && selectedJob
                ? `${selectedJob.title} CV`
                : undefined),
            templateKey,
            targetRole:
              method === "TAILOR"
                ? selectedJob?.title ?? null
                : targetRole.trim() || headlineOverride.trim() || null,
            targetJobId: method === "TAILOR" ? selectedJobId : null,
          });
          const withOverrides = await applyProfileOverrides(draftRes.data);
          workingCvId = withOverrides.id;
          setCreatedDraftIdForRetry(workingCvId);
        }
      }

      if (method === "MANUAL") {
        notify.success(
          "CV draft created",
          "Your profile details have been prefilled."
        );
        router.push(`/job-seeker/cvs/${workingCvId}`);
        return;
      }

      // AI or Tailor with AI
      if (aiEnabled && remainingToday > 0) {
        setProgressText(
          method === "TAILOR"
            ? "Tailoring your CV to the selected job..."
            : "Generating your complete CV draft with AI..."
        );
        await cvService.generateAiContent(workingCvId, {
          section: "ALL",
          targetRole:
            method === "TAILOR"
              ? selectedJob?.title ?? null
              : targetRole.trim() || headlineOverride.trim() || null,
          targetJobId: method === "TAILOR" ? selectedJobId : null,
        });
      }

      if (method === "TAILOR") {
        setProgressText("Checking ATS and job compatibility...");
        await cvService.runAtsCheck(workingCvId).catch(() => null);
        notify.success(
          "Tailored CV ready",
          "Review your tailored CV and job match assessment."
        );
        router.push(`/job-seeker/cvs/${workingCvId}?step=preview`);
      } else {
        notify.success(
          aiEnabled && remainingToday > 0
            ? "AI CV draft generated"
            : "CV draft created",
          aiEnabled && remainingToday > 0
            ? "Review and edit your generated CV."
            : "AI generation is unavailable right now; your profile was prefilled for manual editing."
        );
        router.push(`/job-seeker/cvs/${workingCvId}`);
      }
    } catch (err) {
      const msg =
        err instanceof ApiError
          ? err.status === 408 || err.status === 504
            ? "AI generation timed out. Your prefilled CV draft is saved — you can retry or open it in the editor."
            : err.message
          : err instanceof Error
            ? err.message
            : "Unable to create CV. Please try again.";
      setGenerationError(msg);
      notify.error("CV generation interrupted", msg);
    } finally {
      setSubmitting(false);
      setProgressText("");
    }
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6 pb-12">
      {/* Header */}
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
          Choose how you want to start. Your D5 Connect profile details are imported automatically.
        </p>
      </div>

      {/* 3 Clear Creation Methods */}
      <section className="grid gap-4 md:grid-cols-3">
        <button
          type="button"
          onClick={() => {
            setMethod("AI");
            setGenerationError(null);
          }}
          className={`flex flex-col justify-between rounded-2xl border p-5 text-left transition ${
            method === "AI"
              ? "border-[#0C0671] bg-[#EAF7FD]/70 ring-2 ring-[#50C4FA]/50"
              : "border-slate-200 bg-white hover:border-[#50C4FA]"
          }`}
        >
          <div>
            <div className="flex items-center justify-between">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0C0671] text-white">
                <Sparkles className="h-5 w-5" />
              </div>
              {method === "AI" ? (
                <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#06B59A] text-white">
                  <Check className="h-3.5 w-3.5" />
                </span>
              ) : null}
            </div>
            <h2 className="mt-4 text-base font-bold text-[#0C0671]">
              1. Create CV with AI
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
              Automatically import your profile, fill any missing essentials, and generate a complete CV draft in one click.
            </p>
          </div>
          {meta ? (
            <span className="mt-4 inline-block text-[11px] font-semibold text-[#0284C7]">
              {aiEnabled
                ? `${remainingToday}/${meta.dailyUserLimit} AI generations left today`
                : "Manual prefill active (AI disabled)"}
            </span>
          ) : null}
        </button>

        <button
          type="button"
          onClick={() => {
            setMethod("TAILOR");
            setGenerationError(null);
          }}
          className={`flex flex-col justify-between rounded-2xl border p-5 text-left transition ${
            method === "TAILOR"
              ? "border-[#0C0671] bg-[#EAF7FD]/70 ring-2 ring-[#50C4FA]/50"
              : "border-slate-200 bg-white hover:border-[#50C4FA]"
          }`}
        >
          <div>
            <div className="flex items-center justify-between">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#06B59A] text-white">
                <Target className="h-5 w-5" />
              </div>
              {method === "TAILOR" ? (
                <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#06B59A] text-white">
                  <Check className="h-3.5 w-3.5" />
                </span>
              ) : null}
            </div>
            <h2 className="mt-4 text-base font-bold text-[#0C0671]">
              2. Tailor CV to a Job
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
              Pick a job opening to highlight matching skills, spot missing requirements, and check job compatibility.
            </p>
          </div>
          <span className="mt-4 inline-block text-[11px] font-semibold text-[#06B59A]">
            Includes ATS & Job Match Check
          </span>
        </button>

        <button
          type="button"
          onClick={() => {
            setMethod("MANUAL");
            setGenerationError(null);
          }}
          className={`flex flex-col justify-between rounded-2xl border p-5 text-left transition ${
            method === "MANUAL"
              ? "border-[#0C0671] bg-[#EAF7FD]/70 ring-2 ring-[#50C4FA]/50"
              : "border-slate-200 bg-white hover:border-[#50C4FA]"
          }`}
        >
          <div>
            <div className="flex items-center justify-between">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#50C4FA] text-[#0C0671]">
                <FileEdit className="h-5 w-5" />
              </div>
              {method === "MANUAL" ? (
                <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#06B59A] text-white">
                  <Check className="h-3.5 w-3.5" />
                </span>
              ) : null}
            </div>
            <h2 className="mt-4 text-base font-bold text-[#0C0671]">
              3. Create Manually
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
              Start with your prefilled profile in a clean two-column editor. AI assistance stays optional.
            </p>
          </div>
          <span className="mt-4 inline-block text-[11px] font-semibold text-slate-500">
            Full manual control
          </span>
        </button>
      </section>

      {maxReached && !(method === "TAILOR" && tailorSource === "EXISTING") && !createdDraftIdForRetry ? (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          You have reached the maximum of {meta?.maxSaved ?? 5} saved CVs. Delete an existing CV or choose &ldquo;Tailor an Existing CV&rdquo; under Tailor CV to a Job.
        </div>
      ) : null}

      {/* Configuration Panel */}
      <section className="space-y-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
        {/* Tailor to a Job: Job Search & Source Selection */}
        {method === "TAILOR" ? (
          <div className="space-y-4">
            <div>
              <h3 className="text-sm font-bold text-[#0C0671]">
                Select a Job Vacancy
              </h3>
              <p className="mt-0.5 text-xs text-slate-600">
                Search published healthcare jobs to import their description and requirements.
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  value={jobSearch}
                  onChange={(e) => setJobSearch(e.target.value)}
                  placeholder="Search by job title, specialty, or hospital..."
                  className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm outline-none focus:border-[#50C4FA]"
                />
              </div>
              <select
                value={selectedJobId}
                onChange={(e) => setSelectedJobId(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-[#50C4FA]"
              >
                <option value="">Choose a job vacancy...</option>
                {filteredJobs.map((job) => (
                  <option key={job.id} value={job.id}>
                    {job.title} — {job.employerName} ({job.location})
                  </option>
                ))}
              </select>
            </div>

            {selectedJob ? (
              <div className="rounded-xl border border-[#50C4FA]/60 bg-[#EAF7FD]/50 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-sm font-bold text-[#0C0671]">
                      {selectedJob.title}
                    </p>
                    <p className="text-xs text-slate-600">
                      {selectedJob.employerName} · {selectedJob.location}
                      {selectedJob.specialty ? ` · ${selectedJob.specialty}` : ""}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-1 text-[11px] font-semibold text-[#06B59A]">
                    <Briefcase className="h-3.5 w-3.5" />
                    Requirements Imported
                  </span>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-slate-700">
                  Experience: {selectedJob.experience || `${selectedJob.experienceMin}+ years`} ·{" "}
                  {selectedJob.jobType.replace("_", " ")} ·{" "}
                  {selectedJob.workMode.replace("_", " ")}
                  {selectedJob.department ? ` · ${selectedJob.department}` : ""}
                </p>
              </div>
            ) : null}

            {/* Source: Profile vs Existing CV */}
            {existingCvs.length > 0 ? (
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-slate-200 p-3">
                  <input
                    type="radio"
                    name="tailorSource"
                    checked={tailorSource === "PROFILE"}
                    onChange={() => setTailorSource("PROFILE")}
                    className="accent-[#0C0671]"
                  />
                  <div>
                    <span className="block text-xs font-bold text-[#0C0671]">
                      Create New from Profile
                    </span>
                    <span className="block text-[11px] text-slate-500">
                      Import your latest profile details into a new tailored CV.
                    </span>
                  </div>
                </label>
                <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-slate-200 p-3">
                  <input
                    type="radio"
                    name="tailorSource"
                    checked={tailorSource === "EXISTING"}
                    onChange={() => setTailorSource("EXISTING")}
                    className="accent-[#0C0671]"
                  />
                  <div>
                    <span className="block text-xs font-bold text-[#0C0671]">
                      Tailor an Existing CV
                    </span>
                    <span className="block text-[11px] text-slate-500">
                      Update one of your saved CVs for this job.
                    </span>
                  </div>
                </label>
              </div>
            ) : null}

            {tailorSource === "EXISTING" && existingCvs.length > 0 ? (
              <select
                value={sourceCvId}
                onChange={(e) => setSourceCvId(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-[#50C4FA]"
              >
                {existingCvs.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title}
                  </option>
                ))}
              </select>
            ) : null}
          </div>
        ) : null}

        {/* Template Selection */}
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-[#0C0671]">
                Choose an ATS-Friendly Template
              </h3>
              <p className="mt-0.5 text-xs text-slate-600">
                Single-column layouts designed for healthcare recruiters. You can switch anytime.
              </p>
            </div>
            {profile ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EAF7FD] px-3 py-1 text-xs font-semibold text-[#0C0671]">
                <UserCheck className="h-3.5 w-3.5 text-[#06B59A]" />
                Profile data ready
              </span>
            ) : null}
          </div>

          <div className="grid gap-3 md:grid-cols-3">
            {CV_TEMPLATE_OPTIONS.map((tpl) => {
              const selected = templateKey === tpl.key;
              return (
                <div
                  key={tpl.key}
                  role="button"
                  tabIndex={0}
                  onClick={() => setTemplateKey(tpl.key)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setTemplateKey(tpl.key);
                    }
                  }}
                  className={`flex cursor-pointer flex-col justify-between rounded-xl border p-4 text-left transition ${
                    selected
                      ? "border-[#0C0671] bg-[#EAF7FD]/60 ring-1 ring-[#0C0671]"
                      : "border-slate-200 hover:border-[#50C4FA]"
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-1.5 text-sm font-bold text-[#0C0671]">
                        <FileCheck2 className="h-4 w-4 text-[#06B59A]" />
                        {tpl.name}
                      </span>
                      {selected ? (
                        <Check className="h-4 w-4 text-[#06B59A]" />
                      ) : null}
                    </div>
                    <p className="mt-1.5 text-xs text-slate-600">
                      {tpl.description}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setPreviewTemplate(tpl.key);
                    }}
                    className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[#0C0671] hover:underline"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    Preview Sample
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* Create CV with AI: Missing Essential Details Check */}
        {method === "AI" && !loadingInit ? (
          <div className="space-y-3 rounded-xl border border-slate-200 bg-[#F6F7FB] p-4">
            <div className="flex items-center gap-2">
              {missingEssentials.length === 0 ? (
                <CheckCircle2 className="h-4 w-4 text-[#06B59A]" />
              ) : (
                <AlertCircle className="h-4 w-4 text-amber-600" />
              )}
              <h3 className="text-xs font-bold text-[#0C0671]">
                {missingEssentials.length === 0
                  ? "Your profile has all essential details ready"
                  : `Complete ${missingEssentials.length} missing essential detail(s) before generating`}
              </h3>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Target Role / Headline
                </label>
                <input
                  type="text"
                  value={headlineOverride}
                  onChange={(e) => {
                    setHeadlineOverride(e.target.value);
                    setTargetRole(e.target.value);
                  }}
                  placeholder="e.g., ICU Registered Nurse"
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-[#50C4FA]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  CV Name (Optional)
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Critical Care Nurse CV"
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-[#50C4FA]"
                />
              </div>
              {!profile?.phone?.trim() ? (
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Phone Number
                  </label>
                  <input
                    type="text"
                    value={phoneOverride}
                    onChange={(e) => setPhoneOverride(e.target.value)}
                    placeholder="+91 98765 43210"
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-[#50C4FA]"
                  />
                </div>
              ) : null}
              {!profile?.city?.trim() ? (
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    City
                  </label>
                  <input
                    type="text"
                    value={cityOverride}
                    onChange={(e) => setCityOverride(e.target.value)}
                    placeholder="e.g., Kochi"
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-[#50C4FA]"
                  />
                </div>
              ) : null}
              {(profile?.skills?.length ?? 0) === 0 ? (
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700">
                    Key Skills (comma-separated)
                  </label>
                  <input
                    type="text"
                    value={extraSkills}
                    onChange={(e) => setExtraSkills(e.target.value)}
                    placeholder="e.g., Patient Triage, ICU Monitoring, BLS"
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-[#50C4FA]"
                  />
                </div>
              ) : null}
            </div>
          </div>
        ) : method === "MANUAL" ? (
          <div>
            <label className="block text-xs font-semibold text-slate-700">
              CV Name (Optional)
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., My Healthcare CV"
              className="mt-1 w-full max-w-md rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#50C4FA]"
            />
          </div>
        ) : null}

        {/* Generation Progress / Error & Retry */}
        {submitting && progressText ? (
          <div className="flex items-center gap-2.5 rounded-xl border border-[#50C4FA] bg-[#EAF7FD] px-4 py-3 text-xs font-semibold text-[#0C0671]">
            <Loader2 className="h-4 w-4 animate-spin text-[#0284C7]" />
            {progressText}
          </div>
        ) : null}

        {generationError && !submitting ? (
          <div className="flex flex-col gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-xs text-red-800 sm:flex-row sm:items-center sm:justify-between">
            <span>{generationError}</span>
            <div className="flex shrink-0 gap-2">
              <button
                type="button"
                onClick={() => void handleSubmit()}
                className="inline-flex items-center gap-1 rounded-lg border border-red-300 bg-white px-3 py-1.5 font-semibold text-red-800 hover:bg-red-100"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Retry
              </button>
              {createdDraftIdForRetry ? (
                <Link
                  href={`/job-seeker/cvs/${createdDraftIdForRetry}`}
                  className="inline-flex items-center gap-1 rounded-lg bg-[#0C0671] px-3 py-1.5 font-semibold text-white"
                >
                  Open Editor Manually
                </Link>
              ) : null}
            </div>
          </div>
        ) : null}

        {/* Primary Action */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
          <p className="text-xs text-slate-500">
            {method === "AI"
              ? "Your factual qualifications and personal details are always preserved."
              : method === "TAILOR"
                ? "We never invent qualifications or skills you do not have."
                : "You can still use optional AI polish inside the editor anytime."}
          </p>
          <button
            type="button"
            disabled={
              submitting ||
              (maxReached &&
                !(method === "TAILOR" && tailorSource === "EXISTING") &&
                !createdDraftIdForRetry)
            }
            onClick={() => void handleSubmit()}
            className="inline-flex items-center gap-2 rounded-xl bg-[#0C0671] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#16108E] disabled:opacity-50"
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Working...
              </>
            ) : method === "AI" ? (
              <>
                <Sparkles className="h-4 w-4" />
                Generate CV
              </>
            ) : method === "TAILOR" ? (
              <>
                <Target className="h-4 w-4" />
                Tailor CV & Check Match
              </>
            ) : (
              <>
                Create & Edit Manually
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>
        </div>
      </section>

      {/* Sample Template Preview Modal */}
      <AppModal
        open={Boolean(previewTemplate)}
        onClose={() => setPreviewTemplate(null)}
        title={`${
          CV_TEMPLATE_OPTIONS.find((t) => t.key === previewTemplate)?.name ??
          "Template"
        } — Sample Preview`}
        maxWidthClass="max-w-3xl"
      >
        {previewTemplate ? (
          <div className="max-h-[75vh] overflow-y-auto rounded-xl bg-[#F6F7FB] p-4">
            <CvA4Preview
              cvData={SAMPLE_PREVIEW_DATA}
              templateKey={previewTemplate}
              targetRole="Resident Medical Officer"
            />
          </div>
        ) : null}
      </AppModal>
    </div>
  );
}
