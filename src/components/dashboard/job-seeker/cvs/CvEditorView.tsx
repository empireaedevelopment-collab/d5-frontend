"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  AlertTriangle,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Download,
  Eye,
  FileCheck2,
  FileText,
  FolderPlus,
  Loader2,
  Maximize2,
  Plus,
  RefreshCw,
  RotateCcw,
  Save,
  ShieldCheck,
  Sparkles,
  Trash2,
  UserPlus,
  ZoomIn,
  ZoomOut,
} from "lucide-react";

import AppModal from "@/components/ui/modal";
import { ApiError } from "@/lib/api";
import { notify } from "@/lib/notify";
import { cvService } from "@/services/cvService";
import { jobSearchApi } from "@/services/jobSeekerJobService";
import { profileService } from "@/services/profileService";
import type { JobSeekerJob } from "@/types/jobSeekerJob";
import {
  CV_TEMPLATE_OPTIONS,
  type AiGenerateSection,
  type AtsReport,
  type CvData,
  type CvTemplateKey,
  type CvUsageMeta,
  type GeneratedCv,
} from "@/types/cv";
import CvA4Preview from "./CvA4Preview";

interface CvEditorViewProps {
  cvId: string;
}

type SectionId =
  | "settings"
  | "contact"
  | "summary"
  | "experience"
  | "education"
  | "skills"
  | "certifications"
  | "languages";

interface PendingAiDiff {
  section: AiGenerateSection;
  previousCvData: CvData;
  previousVersion: number;
  summaryBefore: string;
  summaryAfter: string;
}

function mapIssueSectionToId(section: string): SectionId {
  const s = section.toLowerCase();
  if (s.includes("contact")) return "contact";
  if (s.includes("summary")) return "summary";
  if (s.includes("experience")) return "experience";
  if (s.includes("education")) return "education";
  if (s.includes("skill")) return "skills";
  if (s.includes("cert")) return "certifications";
  if (s.includes("lang")) return "languages";
  return "settings";
}

export default function CvEditorView({ cvId }: CvEditorViewProps) {
  const [cv, setCv] = useState<GeneratedCv | null>(null);
  const [meta, setMeta] = useState<CvUsageMeta | null>(null);
  const [jobs, setJobs] = useState<JobSeekerJob[]>([]);

  const [title, setTitle] = useState("");
  const [templateKey, setTemplateKey] = useState<CvTemplateKey>("ATS_CLASSIC");
  const [targetRole, setTargetRole] = useState("");
  const [targetJobId, setTargetJobId] = useState<string>("");
  const [cvData, setCvData] = useState<CvData | null>(null);
  const [version, setVersion] = useState<number>(1);

  const [newSkill, setNewSkill] = useState("");
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [autoSaving, setAutoSaving] = useState(false);
  const [importingProfile, setImportingProfile] = useState(false);

  const [isGenerating, setIsGenerating] = useState(false);
  const [lastAiRequest, setLastAiRequest] = useState<{
    section: AiGenerateSection;
    experienceIndex?: number;
  } | null>(null);
  const [aiError, setAiError] = useState<{
    message: string;
    retryable: boolean;
  } | null>(null);
  const [pendingAiDiff, setPendingAiDiff] = useState<PendingAiDiff | null>(null);

  const [runningAts, setRunningAts] = useState(false);
  const [exportingFormat, setExportingFormat] = useState<"pdf" | "docx" | null>(
    null
  );
  const [atsReport, setAtsReport] = useState<AtsReport | null>(null);
  const [saveResumeOpen, setSaveResumeOpen] = useState(false);
  const [resumeName, setResumeName] = useState("");
  const [setAsDefaultResume, setSetAsDefaultResume] = useState(false);
  const [savingToResumes, setSavingToResumes] = useState(false);

  const searchParams = useSearchParams();
  const [dirty, setDirty] = useState(false);
  const [versionConflict, setVersionConflict] = useState<string | null>(null);
  const [workspaceStep, setWorkspaceStep] = useState<"details" | "preview">(
    () => (searchParams.get("step") === "preview" ? "preview" : "details")
  );
  const [downloadMenuOpen, setDownloadMenuOpen] = useState(false);
  const [tailorEnabled, setTailorEnabled] = useState(false);
  const [mobileTab, setMobileTab] = useState<"edit" | "preview">("edit");
  const [zoomPercent, setZoomPercent] = useState<number>(100);
  const [fullScreenPreview, setFullScreenPreview] = useState(false);
  const [collapsed, setCollapsed] = useState<Record<SectionId, boolean>>({
    settings: false,
    contact: false,
    summary: false,
    experience: false,
    education: false,
    skills: false,
    certifications: false,
    languages: false,
  });

  const autoSaveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const hydrateFromServer = useCallback((record: GeneratedCv) => {
    setCv(record);
    setTitle(record.title);
    setTemplateKey(record.templateKey);
    setTargetRole(record.targetRole ?? "");
    setTargetJobId(record.targetJobId ?? "");
    setTailorEnabled(Boolean(record.targetJobId));
    setCvData(record.cvData);
    setAtsReport(record.atsReport ?? null);
    setVersion(record.version);
    setDirty(false);
    setVersionConflict(null);
  }, []);

  const loadAll = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const [cvRes, listRes, jobsRes] = await Promise.all([
        cvService.getCvById(cvId),
        cvService.listMyCvs(),
        jobSearchApi.getJobs({ limit: 40 }).catch(() => ({ jobs: [] })),
      ]);
      hydrateFromServer(cvRes.data);
      setMeta(listRes.data.meta);
      setJobs(jobsRes.jobs ?? []);
    } catch (err) {
      setLoadError(
        err instanceof ApiError
          ? err.message
          : "Unable to load this CV. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }, [cvId, hydrateFromServer]);

  useEffect(() => {
    let active = true;
    async function init() {
      try {
        const [cvRes, listRes, jobsRes] = await Promise.all([
          cvService.getCvById(cvId),
          cvService.listMyCvs(),
          jobSearchApi.getJobs({ limit: 40 }).catch(() => ({ jobs: [] })),
        ]);
        if (!active) return;
        hydrateFromServer(cvRes.data);
        setMeta(listRes.data.meta);
        setJobs(jobsRes.jobs ?? []);
      } catch (err) {
        if (!active) return;
        setLoadError(
          err instanceof ApiError
            ? err.message
            : "Unable to load this CV. Please try again."
        );
      } finally {
        if (active) setLoading(false);
      }
    }
    void init();
    return () => {
      active = false;
    };
  }, [cvId, hydrateFromServer]);

  useEffect(() => {
    if (!dirty) return;
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [dirty]);

  // Debounced auto-save (2.5s after user stops typing)
  useEffect(() => {
    if (
      !dirty ||
      !cvData ||
      saving ||
      isGenerating ||
      versionConflict ||
      !title.trim() ||
      title.trim().length < 2 ||
      !cvData.contact.fullName.trim() ||
      !cvData.contact.email.trim()
    ) {
      return;
    }

    if (autoSaveTimerRef.current) clearTimeout(autoSaveTimerRef.current);
    autoSaveTimerRef.current = setTimeout(async () => {
      setAutoSaving(true);
      try {
        const res = await cvService.updateCv(cvId, {
          title: title.trim(),
          templateKey,
          targetRole: targetRole.trim() || null,
          targetJobId: targetJobId || null,
          cvData,
          expectedVersion: version,
        });
        setCv(res.data);
        setVersion(res.data.version);
        setDirty(false);
      } catch (err) {
        if (err instanceof ApiError && err.status === 409) {
          setVersionConflict(err.message);
        }
      } finally {
        setAutoSaving(false);
      }
    }, 2500);

    return () => {
      if (autoSaveTimerRef.current) clearTimeout(autoSaveTimerRef.current);
    };
  }, [
    dirty,
    cvData,
    title,
    templateKey,
    targetRole,
    targetJobId,
    version,
    cvId,
    saving,
    isGenerating,
    versionConflict,
  ]);

  function updateCvData(updater: (prev: CvData) => CvData) {
    setCvData((prev) => {
      if (!prev) return prev;
      return updater(prev);
    });
    setAtsReport(null);
    setDirty(true);
  }

  function jumpToSection(id: SectionId) {
    setWorkspaceStep("details");
    setCollapsed((prev) => ({ ...prev, [id]: false }));
    setMobileTab("edit");
    setTimeout(() => {
      document
        .getElementById(`cv-section-${id}`)
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 60);
  }

  async function saveDraftBeforeAction(): Promise<boolean> {
    if (autoSaveTimerRef.current) clearTimeout(autoSaveTimerRef.current);
    if (!dirty || !cvData) return true;
    if (!title.trim() || title.trim().length < 2) {
      notify.error("CV title must be at least 2 characters.");
      return false;
    }
    if (!cvData.contact.fullName.trim() || !cvData.contact.email.trim()) {
      notify.error("Full name and email are required in Contact Information.");
      return false;
    }
    try {
      const saved = await cvService.updateCv(cvId, {
        title: title.trim(),
        templateKey,
        targetRole: targetRole.trim() || null,
        targetJobId: targetJobId || null,
        cvData,
        expectedVersion: version,
      });
      hydrateFromServer(saved.data);
      return true;
    } catch (err) {
      if (err instanceof ApiError && err.status === 409) {
        setVersionConflict(err.message);
      }
      notify.error(
        err instanceof ApiError
          ? err.message
          : "Please save your changes before continuing."
      );
      return false;
    }
  }

  async function handleSave(forceOverwrite = false) {
    if (!cvData || saving) return;
    if (autoSaveTimerRef.current) clearTimeout(autoSaveTimerRef.current);
    if (!title.trim() || title.trim().length < 2) {
      notify.error("CV title must be at least 2 characters.");
      return;
    }
    if (!cvData.contact.fullName.trim() || !cvData.contact.email.trim()) {
      notify.error("Full name and email are required in Contact Information.");
      return;
    }

    setSaving(true);
    try {
      const res = await cvService.updateCv(cvId, {
        title: title.trim(),
        templateKey,
        targetRole: targetRole.trim() || null,
        targetJobId: targetJobId || null,
        cvData,
        ...(forceOverwrite ? {} : { expectedVersion: version }),
      });
      hydrateFromServer(res.data);
      notify.success("CV saved successfully.");
    } catch (err) {
      if (err instanceof ApiError && err.status === 409) {
        setVersionConflict(err.message);
        notify.error(
          "Version conflict detected. Your unsaved edits were preserved."
        );
      } else {
        notify.error(
          err instanceof ApiError ? err.message : "Failed to save CV."
        );
      }
    } finally {
      setSaving(false);
    }
  }

  async function handleImportProfileDetails() {
    if (importingProfile || !cvData) return;
    setImportingProfile(true);
    try {
      const p = await profileService.getProfile();
      updateCvData((prev) => {
        const existingSkills = new Set(
          prev.skills.map((s) => s.name.trim().toLowerCase())
        );
        const newSkills = (p.skills ?? [])
          .filter((s) => !existingSkills.has(s.trim().toLowerCase()))
          .map((s) => ({ name: s, level: null }));

        const existingEdu = new Set(
          prev.education.map(
            (e) => `${e.degree.toLowerCase()}::${e.institution.toLowerCase()}`
          )
        );
        const newEdu = (p.education ?? [])
          .filter(
            (e) =>
              !existingEdu.has(
                `${e.degree.toLowerCase()}::${e.institution.toLowerCase()}`
              )
          )
          .map((e) => ({
            degree: e.degree,
            institution: e.institution,
            specialization: e.specialization ?? null,
            graduationYear: e.graduationYear ?? null,
          }));

        return {
          ...prev,
          headline: prev.headline || p.designation || "",
          professionalSummary:
            prev.professionalSummary || p.professionalSummary || "",
          skills: [...prev.skills, ...newSkills],
          education: [...prev.education, ...newEdu],
        };
      });
      notify.success("Profile details merged into your CV.");
    } catch {
      notify.error("Unable to fetch profile details.");
    } finally {
      setImportingProfile(false);
    }
  }

  async function handleAiGenerate(
    section: AiGenerateSection,
    experienceIndex?: number
  ) {
    if (isGenerating || !cvData) return;
    if (!(await saveDraftBeforeAction())) return;

    const previousSnapshot = structuredClone(cvData);
    const previousVer = version;

    setIsGenerating(true);
    setAiError(null);
    setLastAiRequest({ section, experienceIndex });
    try {
      const res = await cvService.generateAiContent(cvId, {
        section,
        targetRole: targetRole.trim() || null,
        targetJobId: targetJobId || null,
        ...(experienceIndex !== undefined ? { experienceIndex } : {}),
      });
      hydrateFromServer(res.data);
      const listRes = await cvService.listMyCvs().catch(() => null);
      if (listRes) setMeta(listRes.data.meta);
      setLastAiRequest(null);
      setPendingAiDiff({
        section,
        previousCvData: previousSnapshot,
        previousVersion: previousVer,
        summaryBefore: previousSnapshot.professionalSummary,
        summaryAfter: res.data.cvData.professionalSummary,
      });
      notify.success("AI suggestion ready for review.");
    } catch (err) {
      const status = err instanceof ApiError ? err.status : 0;
      const msg =
        err instanceof ApiError
          ? err.message
          : "Generation failed. Your existing CV content was preserved.";
      if (status === 409) {
        setVersionConflict(msg);
      }
      const isTimeoutOrTransient =
        status === 408 || status === 502 || status === 504 || status === 0;
      setAiError({
        message:
          status === 408 || status === 504
            ? "The request timed out before completion. Your CV edits are safe — you can retry manually or continue editing."
            : msg,
        retryable: isTimeoutOrTransient,
      });
      notify.error(msg);
    } finally {
      setIsGenerating(false);
    }
  }

  async function handleRejectAiSuggestion() {
    if (!pendingAiDiff || saving) return;
    setSaving(true);
    try {
      const res = await cvService.updateCv(cvId, {
        cvData: pendingAiDiff.previousCvData,
        expectedVersion: version,
      });
      hydrateFromServer(res.data);
      setPendingAiDiff(null);
      notify.info("Reverted to your original CV content.");
    } catch (err) {
      notify.error(
        err instanceof ApiError ? err.message : "Failed to revert changes."
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleRunAtsCheck() {
    if (runningAts || !cvData) return;
    if (!(await saveDraftBeforeAction())) return;

    setRunningAts(true);
    try {
      const res = await cvService.runAtsCheck(cvId);
      setAtsReport(res.data);
      setWorkspaceStep("preview");
      notify.success("ATS compatibility check completed.");
    } catch (err) {
      if (err instanceof ApiError && err.status === 409) {
        setVersionConflict(err.message);
      }
      notify.error(
        err instanceof ApiError ? err.message : "Failed to run ATS check."
      );
    } finally {
      setRunningAts(false);
    }
  }

  async function handleExport(format: "pdf" | "docx") {
    if (exportingFormat || !cvData) return;
    if (!(await saveDraftBeforeAction())) return;

    setExportingFormat(format);
    try {
      const blob =
        format === "pdf"
          ? await cvService.downloadPdf(cvId)
          : await cvService.downloadDocx(cvId);
      const safeName =
        title
          .trim()
          .replace(/[^a-zA-Z0-9_-]+/g, "-")
          .replace(/^-+|-+$/g, "") || "d5-connect-cv";
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `${safeName}.${format}`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
      notify.success(`${format.toUpperCase()} downloaded successfully.`);
    } catch (err) {
      notify.error(
        err instanceof ApiError
          ? err.message
          : `Failed to export ${format.toUpperCase()}.`
      );
    } finally {
      setExportingFormat(null);
    }
  }

  async function handleSaveToResumes() {
    if (savingToResumes || !cvData) return;
    if (!(await saveDraftBeforeAction())) return;

    setSavingToResumes(true);
    try {
      await cvService.saveToResumes(cvId, {
        name: resumeName.trim() || title.trim() || "Generated CV",
        setAsDefault: setAsDefaultResume,
      });
      setSaveResumeOpen(false);
      notify.success("CV saved to your active resumes.");
    } catch (err) {
      notify.error(
        err instanceof ApiError
          ? err.message
          : "Failed to save CV to active resumes."
      );
    } finally {
      setSavingToResumes(false);
    }
  }

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-16 animate-pulse rounded-2xl bg-white p-4" />
        <div className="grid gap-5 xl:grid-cols-12">
          <div className="hidden h-[540px] animate-pulse rounded-2xl bg-white xl:col-span-2 xl:block" />
          <div className="h-[540px] animate-pulse rounded-2xl bg-white xl:col-span-5" />
          <div className="h-[540px] animate-pulse rounded-2xl bg-white xl:col-span-5" />
        </div>
      </div>
    );
  }

  if (loadError || !cv || !cvData) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center">
        <p className="text-sm font-medium text-red-700">
          {loadError || "CV not found."}
        </p>
        <div className="mt-4 flex justify-center gap-3">
          <Link
            href="/job-seeker/cvs"
            className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700"
          >
            Back to My CVs
          </Link>
          <button
            type="button"
            onClick={() => void loadAll()}
            className="inline-flex items-center gap-2 rounded-xl bg-[#0C0671] px-4 py-2 text-sm font-semibold text-white"
          >
            <RefreshCw className="h-4 w-4" />
            Retry
          </button>
        </div>
      </div>
    );
  }

  const aiEnabled = meta?.aiEnabled ?? false;
  const remainingToday = meta?.remainingToday ?? 0;
  const aiDisabled = !aiEnabled || remainingToday <= 0 || isGenerating;

  const inlineAiSuggestionCard = pendingAiDiff ? (
    <div className="space-y-3 rounded-xl border border-[#50C4FA] bg-[#EAF7FD]/70 p-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-bold text-[#0C0671]">
          AI Suggestion Ready — Review Changes
        </span>
        <div className="flex gap-1.5">
          <button
            type="button"
            onClick={() => setPendingAiDiff(null)}
            className="rounded-lg bg-[#06B59A] px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-[#059669]"
          >
            Accept
          </button>
          <button
            type="button"
            onClick={() => void handleRejectAiSuggestion()}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-50"
          >
            <RotateCcw className="h-3 w-3" />
            Keep Original
          </button>
          <button
            type="button"
            disabled={aiDisabled}
            onClick={() => void handleAiGenerate(pendingAiDiff.section)}
            className="rounded-lg border border-[#50C4FA] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#0C0671] hover:bg-slate-50 disabled:opacity-50"
          >
            Try Again
          </button>
        </div>
      </div>

      <div className="grid gap-2 sm:grid-cols-2">
        <div className="rounded-lg border border-slate-200 bg-white p-2.5">
          <p className="text-[11px] font-semibold text-slate-500">Before</p>
          <p className="mt-1 text-xs text-slate-700">
            {pendingAiDiff.summaryBefore || "(Empty)"}
          </p>
        </div>
        <div className="rounded-lg border border-[#50C4FA] bg-white p-2.5">
          <p className="text-[11px] font-semibold text-[#0284C7]">Suggested</p>
          <p className="mt-1 text-xs text-slate-900">
            {pendingAiDiff.summaryAfter || "(No change)"}
          </p>
        </div>
      </div>
    </div>
  ) : null;

  const atsPanelBody = (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <FileCheck2 className="h-4 w-4 text-[#06B59A]" />
          <h3 className="text-sm font-bold text-[#0C0671]">
            ATS Compatibility Checker
          </h3>
        </div>
        <button
          type="button"
          disabled={runningAts}
          onClick={() => void handleRunAtsCheck()}
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#06B59A] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#059669] disabled:opacity-50"
        >
          {runningAts ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <ShieldCheck className="h-3.5 w-3.5" />
          )}
          {atsReport ? "Re-run Check" : "Run ATS Check"}
        </button>
      </div>

      {!atsReport ? (
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs text-slate-600">
          {dirty
            ? "Your CV has unsaved or recent edits. Click Run ATS Check to evaluate your latest version."
            : "Evaluate section headings, contact completeness, date consistency, and job keyword alignment."}
        </div>
      ) : (
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
              <p className="text-[11px] font-semibold text-slate-500">
                ATS Formatting
              </p>
              <p className="mt-0.5 text-2xl font-bold text-[#0C0671]">
                {atsReport.atsScore}%
              </p>
              {atsReport.isFresherMode ? (
                <span className="mt-1 inline-block rounded-full bg-[#EAF7FD] px-2 py-0.5 text-[10px] font-semibold text-[#0C0671]">
                  Fresher Mode
                </span>
              ) : null}
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
              <p className="text-[11px] font-semibold text-slate-500">
                Job Match
              </p>
              <p className="mt-0.5 text-2xl font-bold text-[#0C0671]">
                {atsReport.jobMatchScore !== null
                  ? `${atsReport.jobMatchScore}%`
                  : "N/A"}
              </p>
              <p className="mt-0.5 text-[10px] text-slate-500">
                {atsReport.jobMatchScore !== null
                  ? `${atsReport.matchedKeywords.length} matched`
                  : "Link a job in Settings"}
              </p>
            </div>
          </div>

          <div className="space-y-2">
            {atsReport.checks.map((chk) => (
              <div
                key={chk.key}
                className="flex items-start justify-between gap-2 rounded-lg border border-slate-100 bg-slate-50 px-3 py-2 text-xs"
              >
                <div className="flex items-start gap-2">
                  <CheckCircle2
                    className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${
                      chk.passed ? "text-emerald-600" : "text-amber-500"
                    }`}
                  />
                  <div>
                    <p className="font-semibold text-slate-800">{chk.label}</p>
                    <p className="text-slate-600">{chk.detail}</p>
                  </div>
                </div>
                <span className="shrink-0 font-bold text-slate-700">
                  {chk.score}/{chk.maxScore}
                </span>
              </div>
            ))}
          </div>

          {atsReport.issues.length > 0 ? (
            <div className="space-y-1.5">
              <p className="text-xs font-semibold text-slate-700">
                Issues Requiring Attention
              </p>
              {atsReport.issues.map((issue, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900"
                >
                  <span>{issue.message}</span>
                  <button
                    type="button"
                    onClick={() =>
                      jumpToSection(mapIssueSectionToId(issue.section))
                    }
                    className="shrink-0 font-semibold text-[#0C0671] underline"
                  >
                    Fix
                  </button>
                </div>
              ))}
            </div>
          ) : null}

          {atsReport.matchedKeywords.length > 0 ? (
            <div>
              <p className="text-xs font-semibold text-slate-700">
                Matched Keywords
              </p>
              <div className="mt-1 flex flex-wrap gap-1.5">
                {atsReport.matchedKeywords.map((kw) => (
                  <span
                    key={kw}
                    className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-medium text-emerald-700"
                  >
                    {kw}
                  </span>
                ))}
              </div>
            </div>
          ) : null}

          {atsReport.missingRequirements.length > 0 ? (
            <div>
              <p className="text-xs font-semibold text-slate-700">
                Missing Job Keywords
              </p>
              <div className="mt-1 flex flex-wrap gap-1.5">
                {atsReport.missingRequirements.map((kw) => (
                  <span
                    key={kw}
                    className="rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-medium text-amber-800 ring-1 ring-amber-200"
                  >
                    {kw}
                  </span>
                ))}
              </div>
            </div>
          ) : null}

          <p className="text-[11px] text-slate-500">{atsReport.disclaimer}</p>
        </div>
      )}
    </div>
  );

  return (
    <div className="space-y-4 pb-24 lg:pb-8">
      {/* Top Workspace Toolbar */}
      <div className="sticky top-0 z-20 flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white/95 p-3.5 shadow-xs backdrop-blur-sm sm:flex-row sm:items-center sm:justify-between sm:p-4">
        <div className="min-w-0">
          <Link
            href="/job-seeker/cvs"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-[#0C0671]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to My CVs
          </Link>
          <div className="mt-1 flex flex-wrap items-center gap-2">
            <h1 className="truncate text-lg font-bold text-[#0C0671] sm:text-xl">
              {title || "Untitled CV"}
            </h1>
            {autoSaving || saving ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
                <Loader2 className="h-3 w-3 animate-spin" />
                Saving...
              </span>
            ) : dirty ? (
              <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
                Unsaved changes
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                <Check className="h-3 w-3" />
                All changes saved
              </span>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={importingProfile}
            onClick={() => void handleImportProfileDetails()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            {importingProfile ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <UserPlus className="h-3.5 w-3.5 text-[#0284C7]" />
            )}
            Prefill from Profile
          </button>

          <button
            type="button"
            disabled={saving || isGenerating}
            onClick={() => void handleSave(false)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-[#0C0671] hover:bg-slate-50 disabled:opacity-50"
          >
            {saving ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Save className="h-3.5 w-3.5" />
            )}
            Save
          </button>

          {/* Prominent Download Menu */}
          <div className="relative">
            <button
              type="button"
              disabled={exportingFormat !== null}
              onClick={() => setDownloadMenuOpen((o) => !o)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#0C0671] px-4 py-2 text-xs font-semibold text-white hover:bg-[#16108E] disabled:opacity-50"
            >
              {exportingFormat !== null ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Download className="h-3.5 w-3.5" />
              )}
              Download
              <ChevronDown className="h-3.5 w-3.5" />
            </button>

            {downloadMenuOpen ? (
              <div
                onMouseLeave={() => setDownloadMenuOpen(false)}
                className="absolute right-0 z-30 mt-2 w-52 rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg"
              >
                <button
                  type="button"
                  onClick={() => {
                    setDownloadMenuOpen(false);
                    void handleExport("pdf");
                  }}
                  className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs font-semibold text-slate-700 hover:bg-[#EAF7FD] hover:text-[#0C0671]"
                >
                  <FileText className="h-4 w-4 text-[#0284C7]" />
                  Download as PDF
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setDownloadMenuOpen(false);
                    void handleExport("docx");
                  }}
                  className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs font-semibold text-slate-700 hover:bg-[#EAF7FD] hover:text-[#0C0671]"
                >
                  <FileText className="h-4 w-4 text-[#06B59A]" />
                  Download as Word (.docx)
                </button>
                <div className="my-1 border-t border-slate-100" />
                <button
                  type="button"
                  onClick={() => {
                    setDownloadMenuOpen(false);
                    setResumeName(title.trim() || "Generated CV");
                    setSetAsDefaultResume(false);
                    setSaveResumeOpen(true);
                  }}
                  className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs font-semibold text-[#0C0671] hover:bg-[#EAF7FD]"
                >
                  <FolderPlus className="h-4 w-4 text-[#06B59A]" />
                  Save to My Resumes
                </button>
              </div>
            ) : null}
          </div>
        </div>
      </div>

      {/* Simple 3-Step Progress Bar */}
      <nav
        aria-label="CV Builder Steps"
        className="grid grid-cols-3 gap-2 rounded-2xl border border-slate-200 bg-white p-2.5 shadow-xs"
      >
        <Link
          href="/job-seeker/cvs/new"
          className="flex items-center gap-2.5 rounded-xl bg-[#EAF7FD] px-3 py-2.5 text-[#0C0671] hover:bg-[#D8F0FC]"
        >
          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#06B59A] text-xs font-bold text-white">
            <Check className="h-3.5 w-3.5" />
          </span>
          <span className="truncate text-xs font-semibold sm:text-sm">
            Choose Template
          </span>
        </Link>

        <button
          type="button"
          onClick={() => setWorkspaceStep("details")}
          className={`flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-left transition ${
            workspaceStep === "details"
              ? "bg-[#0C0671] text-white"
              : "bg-[#EAF7FD] text-[#0C0671] hover:bg-[#D8F0FC]"
          }`}
        >
          <span
            className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
              workspaceStep === "details"
                ? "bg-white text-[#0C0671]"
                : "bg-[#06B59A] text-white"
            }`}
          >
            {workspaceStep === "preview" ? (
              <Check className="h-3.5 w-3.5" />
            ) : (
              "2"
            )}
          </span>
          <span className="truncate text-xs font-semibold sm:text-sm">
            Complete Details
          </span>
        </button>

        <button
          type="button"
          onClick={() => setWorkspaceStep("preview")}
          className={`flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-left transition ${
            workspaceStep === "preview"
              ? "bg-[#0C0671] text-white"
              : "bg-slate-50 text-slate-600 hover:bg-slate-100"
          }`}
        >
          <span
            className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
              workspaceStep === "preview"
                ? "bg-white text-[#0C0671]"
                : "bg-white text-slate-600"
            }`}
          >
            3
          </span>
          <span className="truncate text-xs font-semibold sm:text-sm">
            Preview & Download
          </span>
        </button>
      </nav>

      {/* Banners */}
      {isGenerating ? (
        <div className="flex items-center gap-2.5 rounded-xl border border-[#50C4FA] bg-[#EAF7FD] px-4 py-3 text-xs font-medium text-[#0C0671]">
          <Loader2 className="h-4 w-4 shrink-0 animate-spin text-[#0284C7]" />
          <span>
            Generating tailored CV content... Please wait and avoid refreshing this page.
          </span>
        </div>
      ) : null}

      {aiError && !isGenerating ? (
        <div className="flex flex-col gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-800 sm:flex-row sm:items-center sm:justify-between">
          <span>{aiError.message}</span>
          <div className="flex shrink-0 items-center gap-2">
            {aiError.retryable && lastAiRequest ? (
              <button
                type="button"
                onClick={() =>
                  void handleAiGenerate(
                    lastAiRequest.section,
                    lastAiRequest.experienceIndex
                  )
                }
                className="inline-flex items-center gap-1 rounded-lg border border-red-300 bg-white px-2.5 py-1 font-semibold text-red-800 hover:bg-red-100"
              >
                <RefreshCw className="h-3 w-3" />
                Retry
              </button>
            ) : null}
            <button
              type="button"
              onClick={() => setAiError(null)}
              className="rounded-lg px-2 py-1 font-semibold text-red-700 hover:bg-red-100"
            >
              Dismiss
            </button>
          </div>
        </div>
      ) : null}

      {versionConflict ? (
        <div className="flex flex-col gap-3 rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
            <div>
              <p className="font-semibold">Version Conflict Detected</p>
              <p className="text-xs text-amber-800">
                {versionConflict} Your unsaved edits are preserved below.
              </p>
            </div>
          </div>
          <div className="flex shrink-0 gap-2">
            <button
              type="button"
              onClick={() => void loadAll()}
              className="rounded-lg border border-amber-300 bg-white px-3 py-1.5 text-xs font-semibold text-amber-900 hover:bg-amber-100"
            >
              Reload Latest
            </button>
            <button
              type="button"
              onClick={() => void handleSave(true)}
              className="rounded-lg bg-amber-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-amber-800"
            >
              Overwrite with My Edits
            </button>
          </div>
        </div>
      ) : null}

      {/* Step 2: Two-Column Editor & Live A4 Preview */}
      {workspaceStep === "details" ? (
        <>
          {/* Mobile Edit / Preview Tabs */}
          <div className="grid grid-cols-2 gap-1.5 rounded-xl border border-slate-200 bg-white p-1 lg:hidden">
            <button
              type="button"
              onClick={() => setMobileTab("edit")}
              className={`inline-flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold ${
                mobileTab === "edit"
                  ? "bg-[#0C0671] text-white"
                  : "text-slate-600"
              }`}
            >
              Edit Details
            </button>
            <button
              type="button"
              onClick={() => setMobileTab("preview")}
              className={`inline-flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold ${
                mobileTab === "preview"
                  ? "bg-[#0C0671] text-white"
                  : "text-slate-600"
              }`}
            >
              <Eye className="h-3.5 w-3.5" />
              Live Preview
            </button>
          </div>

          <div className="grid gap-5 lg:grid-cols-12">
            {/* Left Column: Expandable CV Form Sections */}
            <div
              className={`space-y-4 lg:col-span-6 ${
                mobileTab === "preview" ? "hidden lg:block" : "block"
              }`}
            >
              {/* CV Title & Optional Job Tailoring */}
              <section
                id="cv-section-settings"
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
              >
                <button
                  type="button"
                  onClick={() =>
                    setCollapsed((p) => ({ ...p, settings: !p.settings }))
                  }
                  className="flex w-full items-center justify-between text-left"
                >
                  <h2 className="text-sm font-bold text-[#0C0671]">
                    CV Title & Job Tailoring
                  </h2>
                  {collapsed.settings ? (
                    <ChevronDown className="h-4 w-4 text-slate-400" />
                  ) : (
                    <ChevronUp className="h-4 w-4 text-slate-400" />
                  )}
                </button>
                {!collapsed.settings ? (
                  <div className="mt-3 grid gap-3 sm:grid-cols-2">
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-semibold text-slate-700">
                        CV Name *
                      </label>
                      <input
                        type="text"
                        value={title}
                        onChange={(e) => {
                          setTitle(e.target.value);
                          setDirty(true);
                        }}
                        maxLength={160}
                        className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#50C4FA]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700">
                        Template
                      </label>
                      <select
                        value={templateKey}
                        onChange={(e) => {
                          setTemplateKey(e.target.value as CvTemplateKey);
                          setDirty(true);
                        }}
                        className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-[#50C4FA]"
                      >
                        {CV_TEMPLATE_OPTIONS.map((t) => (
                          <option key={t.key} value={t.key}>
                            {t.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700">
                        Target Role (Optional)
                      </label>
                      <input
                        type="text"
                        value={targetRole}
                        onChange={(e) => {
                          setTargetRole(e.target.value);
                          setDirty(true);
                        }}
                        placeholder="e.g., ICU Staff Nurse"
                        className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#50C4FA]"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-slate-200 bg-[#F6F7FB] px-3 py-2.5">
                        <input
                          type="checkbox"
                          checked={tailorEnabled}
                          onChange={(e) => {
                            const checked = e.target.checked;
                            setTailorEnabled(checked);
                            if (!checked) {
                              setTargetJobId("");
                              setAtsReport(null);
                              setDirty(true);
                            }
                          }}
                          className="h-4 w-4 accent-[#0C0671]"
                        />
                        <div>
                          <span className="text-xs font-bold text-[#0C0671]">
                            Tailor to a Job (Optional)
                          </span>
                          <span className="block text-[11px] text-slate-500">
                            Select a job opening to match keywords and improve your summary.
                          </span>
                        </div>
                      </label>
                      {tailorEnabled ? (
                        <select
                          value={targetJobId}
                          onChange={(e) => {
                            setTargetJobId(e.target.value);
                            setAtsReport(null);
                            setDirty(true);
                          }}
                          className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-[#50C4FA]"
                        >
                          <option value="">Choose a published job...</option>
                          {jobs.map((job) => (
                            <option key={job.id} value={job.id}>
                              {job.title} — {job.employerName}
                            </option>
                          ))}
                        </select>
                      ) : null}
                    </div>
                  </div>
                ) : null}
              </section>

              {/* Personal Information */}
              <section
                id="cv-section-contact"
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
              >
                <button
                  type="button"
                  onClick={() =>
                    setCollapsed((p) => ({ ...p, contact: !p.contact }))
                  }
                  className="flex w-full items-center justify-between text-left"
                >
                  <h2 className="text-sm font-bold text-[#0C0671]">
                    Personal Information
                  </h2>
              {collapsed.contact ? (
                <ChevronDown className="h-4 w-4 text-slate-400" />
              ) : (
                <ChevronUp className="h-4 w-4 text-slate-400" />
              )}
            </button>
            {!collapsed.contact ? (
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    value={cvData.contact.fullName}
                    onChange={(e) =>
                      updateCvData((p) => ({
                        ...p,
                        contact: { ...p.contact, fullName: e.target.value },
                      }))
                    }
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#50C4FA]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Email *
                  </label>
                  <input
                    type="email"
                    value={cvData.contact.email}
                    onChange={(e) =>
                      updateCvData((p) => ({
                        ...p,
                        contact: { ...p.contact, email: e.target.value },
                      }))
                    }
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#50C4FA]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Phone
                  </label>
                  <input
                    type="text"
                    value={cvData.contact.phone}
                    onChange={(e) =>
                      updateCvData((p) => ({
                        ...p,
                        contact: { ...p.contact, phone: e.target.value },
                      }))
                    }
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#50C4FA]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    City
                  </label>
                  <input
                    type="text"
                    value={cvData.contact.city}
                    onChange={(e) =>
                      updateCvData((p) => ({
                        ...p,
                        contact: { ...p.contact, city: e.target.value },
                      }))
                    }
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#50C4FA]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    State
                  </label>
                  <input
                    type="text"
                    value={cvData.contact.state}
                    onChange={(e) =>
                      updateCvData((p) => ({
                        ...p,
                        contact: { ...p.contact, state: e.target.value },
                      }))
                    }
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#50C4FA]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Country
                  </label>
                  <input
                    type="text"
                    value={cvData.contact.country}
                    onChange={(e) =>
                      updateCvData((p) => ({
                        ...p,
                        contact: { ...p.contact, country: e.target.value },
                      }))
                    }
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#50C4FA]"
                  />
                </div>
              </div>
            ) : null}
          </section>

          {/* Headline & Summary */}
          <section
            id="cv-section-summary"
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
          >
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() =>
                  setCollapsed((p) => ({ ...p, summary: !p.summary }))
                }
                className="flex flex-1 items-center justify-between text-left"
              >
                <h2 className="text-sm font-bold text-[#0C0671]">
                  Headline & Summary
                </h2>
                {collapsed.summary ? (
                  <ChevronDown className="h-4 w-4 text-slate-400" />
                ) : (
                  <ChevronUp className="h-4 w-4 text-slate-400" />
                )}
              </button>
              {aiEnabled ? (
                <button
                  type="button"
                  disabled={aiDisabled}
                  onClick={() => void handleAiGenerate("SUMMARY")}
                  title={
                    remainingToday <= 0
                      ? "Daily AI limit reached"
                      : "Generate or improve summary with AI"
                  }
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#50C4FA] bg-[#EAF7FD] px-2.5 py-1 text-xs font-semibold text-[#0C0671] hover:bg-[#D8F0FC] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Sparkles className="h-3.5 w-3.5 text-[#0284C7]" />
                  {cvData.professionalSummary.trim()
                    ? "Improve with AI"
                    : "Generate with AI"}
                  {meta ? (
                    <span className="text-[10px] text-slate-500">
                      ({remainingToday}/{meta.dailyUserLimit})
                    </span>
                  ) : null}
                </button>
              ) : null}
            </div>
            {!collapsed.summary ? (
              <div className="mt-3 space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Professional Headline
                  </label>
                  <input
                    type="text"
                    value={cvData.headline}
                    onChange={(e) =>
                      updateCvData((p) => ({ ...p, headline: e.target.value }))
                    }
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#50C4FA]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Professional Summary
                  </label>
                  <textarea
                    rows={4}
                    value={cvData.professionalSummary}
                    onChange={(e) =>
                      updateCvData((p) => ({
                        ...p,
                        professionalSummary: e.target.value,
                      }))
                    }
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#50C4FA]"
                  />
                </div>
                {pendingAiDiff?.section === "SUMMARY" ||
                pendingAiDiff?.section === "ALL"
                  ? inlineAiSuggestionCard
                  : null}
              </div>
            ) : null}
          </section>

          {/* Work Experience */}
          <section
            id="cv-section-experience"
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
          >
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() =>
                  setCollapsed((p) => ({ ...p, experience: !p.experience }))
                }
                className="flex flex-1 items-center justify-between text-left"
              >
                <h2 className="text-sm font-bold text-[#0C0671]">
                  Clinical & Work Experience
                </h2>
                {collapsed.experience ? (
                  <ChevronDown className="h-4 w-4 text-slate-400" />
                ) : (
                  <ChevronUp className="h-4 w-4 text-slate-400" />
                )}
              </button>
              <button
                type="button"
                onClick={() =>
                  updateCvData((p) => ({
                    ...p,
                    workExperience: [
                      ...p.workExperience,
                      {
                        organization: "",
                        designation: "",
                        startDate: "",
                        endDate: null,
                        currentlyWorking: false,
                        responsibilities: "",
                      },
                    ],
                  }))
                }
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                <Plus className="h-3.5 w-3.5" />
                Add
              </button>
            </div>

            {!collapsed.experience ? (
              <div className="mt-3 space-y-4">
                {cvData.workExperience.length === 0 ? (
                  <p className="text-xs text-slate-500">
                    No experience entries yet. Freshers can keep this empty or add clinical rotations.
                  </p>
                ) : (
                  cvData.workExperience.map((exp, idx) => (
                    <div
                      key={exp.id || idx}
                      className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-slate-700">
                          Role #{idx + 1}
                        </span>
                        <div className="flex items-center gap-1.5">
                          {idx > 0 ? (
                            <button
                              type="button"
                              onClick={() =>
                                updateCvData((p) => {
                                  const list = [...p.workExperience];
                                  [list[idx - 1], list[idx]] = [
                                    list[idx],
                                    list[idx - 1],
                                  ];
                                  return { ...p, workExperience: list };
                                })
                              }
                              className="rounded-md border border-slate-200 bg-white p-1 text-slate-600 hover:bg-slate-100"
                              aria-label="Move experience up"
                            >
                              <ArrowUp className="h-3.5 w-3.5" />
                            </button>
                          ) : null}
                          {idx < cvData.workExperience.length - 1 ? (
                            <button
                              type="button"
                              onClick={() =>
                                updateCvData((p) => {
                                  const list = [...p.workExperience];
                                  [list[idx], list[idx + 1]] = [
                                    list[idx + 1],
                                    list[idx],
                                  ];
                                  return { ...p, workExperience: list };
                                })
                              }
                              className="rounded-md border border-slate-200 bg-white p-1 text-slate-600 hover:bg-slate-100"
                              aria-label="Move experience down"
                            >
                              <ArrowDown className="h-3.5 w-3.5" />
                            </button>
                          ) : null}
                          {aiEnabled ? (
                            <button
                              type="button"
                              disabled={aiDisabled}
                              onClick={() =>
                                void handleAiGenerate("EXPERIENCE", idx)
                              }
                              className="inline-flex items-center gap-1 rounded-lg border border-[#50C4FA] bg-[#EAF7FD] px-2.5 py-1 text-[11px] font-semibold text-[#0C0671] hover:bg-[#D8F0FC] disabled:opacity-50"
                            >
                              <Sparkles className="h-3 w-3 text-[#0284C7]" />
                              Improve with AI
                            </button>
                          ) : null}
                          <button
                            type="button"
                            onClick={() =>
                              updateCvData((p) => ({
                                ...p,
                                workExperience: p.workExperience.filter(
                                  (_, i) => i !== idx
                                ),
                              }))
                            }
                            className="text-red-600 hover:text-red-700"
                            aria-label="Remove experience"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>

                      <div className="grid gap-2.5 sm:grid-cols-2">
                        <input
                          type="text"
                          placeholder="Designation *"
                          value={exp.designation}
                          onChange={(e) =>
                            updateCvData((p) => ({
                              ...p,
                              workExperience: p.workExperience.map((item, i) =>
                                i === idx
                                  ? { ...item, designation: e.target.value }
                                  : item
                              ),
                            }))
                          }
                          className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm outline-none focus:border-[#50C4FA]"
                        />
                        <input
                          type="text"
                          placeholder="Organization / Hospital *"
                          value={exp.organization}
                          onChange={(e) =>
                            updateCvData((p) => ({
                              ...p,
                              workExperience: p.workExperience.map((item, i) =>
                                i === idx
                                  ? { ...item, organization: e.target.value }
                                  : item
                              ),
                            }))
                          }
                          className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm outline-none focus:border-[#50C4FA]"
                        />
                        <input
                          type="text"
                          placeholder="Start (YYYY-MM) *"
                          value={exp.startDate}
                          onChange={(e) =>
                            updateCvData((p) => ({
                              ...p,
                              workExperience: p.workExperience.map((item, i) =>
                                i === idx
                                  ? { ...item, startDate: e.target.value }
                                  : item
                              ),
                            }))
                          }
                          className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm outline-none focus:border-[#50C4FA]"
                        />
                        <input
                          type="text"
                          placeholder="End (YYYY-MM)"
                          disabled={exp.currentlyWorking}
                          value={
                            exp.currentlyWorking ? "Present" : exp.endDate ?? ""
                          }
                          onChange={(e) =>
                            updateCvData((p) => ({
                              ...p,
                              workExperience: p.workExperience.map((item, i) =>
                                i === idx
                                  ? { ...item, endDate: e.target.value }
                                  : item
                              ),
                            }))
                          }
                          className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm outline-none focus:border-[#50C4FA] disabled:bg-slate-100"
                        />
                      </div>

                      <label className="flex items-center gap-2 text-xs text-slate-700">
                        <input
                          type="checkbox"
                          checked={exp.currentlyWorking}
                          onChange={(e) =>
                            updateCvData((p) => ({
                              ...p,
                              workExperience: p.workExperience.map((item, i) =>
                                i === idx
                                  ? {
                                      ...item,
                                      currentlyWorking: e.target.checked,
                                      endDate: e.target.checked
                                        ? null
                                        : item.endDate,
                                    }
                                  : item
                              ),
                            }))
                          }
                        />
                        Currently working here
                      </label>

                      <textarea
                        rows={3}
                        placeholder="Clinical responsibilities & duties (one bullet per line)"
                        value={exp.responsibilities}
                        onChange={(e) =>
                          updateCvData((p) => ({
                            ...p,
                            workExperience: p.workExperience.map((item, i) =>
                              i === idx
                                ? { ...item, responsibilities: e.target.value }
                                : item
                            ),
                          }))
                        }
                        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-[#50C4FA]"
                      />
                    </div>
                  ))
                )}
              </div>
            ) : null}
          </section>

          {/* Education */}
          <section
            id="cv-section-education"
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
          >
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() =>
                  setCollapsed((p) => ({ ...p, education: !p.education }))
                }
                className="flex flex-1 items-center justify-between text-left"
              >
                <h2 className="text-sm font-bold text-[#0C0671]">Education</h2>
                {collapsed.education ? (
                  <ChevronDown className="h-4 w-4 text-slate-400" />
                ) : (
                  <ChevronUp className="h-4 w-4 text-slate-400" />
                )}
              </button>
              <button
                type="button"
                onClick={() =>
                  updateCvData((p) => ({
                    ...p,
                    education: [
                      ...p.education,
                      {
                        degree: "",
                        institution: "",
                        specialization: "",
                        graduationYear: null,
                      },
                    ],
                  }))
                }
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                <Plus className="h-3.5 w-3.5" />
                Add
              </button>
            </div>
            {!collapsed.education ? (
              <div className="mt-3 space-y-3">
                {cvData.education.map((edu, idx) => (
                  <div
                    key={edu.id || idx}
                    className="grid gap-2.5 rounded-xl border border-slate-200 bg-slate-50 p-3 sm:grid-cols-2"
                  >
                    <input
                      type="text"
                      placeholder="Degree *"
                      value={edu.degree}
                      onChange={(e) =>
                        updateCvData((p) => ({
                          ...p,
                          education: p.education.map((item, i) =>
                            i === idx ? { ...item, degree: e.target.value } : item
                          ),
                        }))
                      }
                      className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm outline-none focus:border-[#50C4FA]"
                    />
                    <input
                      type="text"
                      placeholder="Institution *"
                      value={edu.institution}
                      onChange={(e) =>
                        updateCvData((p) => ({
                          ...p,
                          education: p.education.map((item, i) =>
                            i === idx
                              ? { ...item, institution: e.target.value }
                              : item
                          ),
                        }))
                      }
                      className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm outline-none focus:border-[#50C4FA]"
                    />
                    <input
                      type="text"
                      placeholder="Specialization"
                      value={edu.specialization ?? ""}
                      onChange={(e) =>
                        updateCvData((p) => ({
                          ...p,
                          education: p.education.map((item, i) =>
                            i === idx
                              ? { ...item, specialization: e.target.value }
                              : item
                          ),
                        }))
                      }
                      className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm outline-none focus:border-[#50C4FA]"
                    />
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        placeholder="Year"
                        value={edu.graduationYear ?? ""}
                        onChange={(e) =>
                          updateCvData((p) => ({
                            ...p,
                            education: p.education.map((item, i) =>
                              i === idx
                                ? {
                                    ...item,
                                    graduationYear: e.target.value
                                      ? Number.parseInt(e.target.value, 10)
                                      : null,
                                  }
                                : item
                            ),
                          }))
                        }
                        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm outline-none focus:border-[#50C4FA]"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          updateCvData((p) => ({
                            ...p,
                            education: p.education.filter((_, i) => i !== idx),
                          }))
                        }
                        className="text-red-600 hover:text-red-700"
                        aria-label="Remove education"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : null}
          </section>

          {/* Skills */}
          <section
            id="cv-section-skills"
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
          >
            <button
              type="button"
              onClick={() => setCollapsed((p) => ({ ...p, skills: !p.skills }))}
              className="flex w-full items-center justify-between text-left"
            >
              <h2 className="text-sm font-bold text-[#0C0671]">
                Clinical & Technical Skills
              </h2>
              {collapsed.skills ? (
                <ChevronDown className="h-4 w-4 text-slate-400" />
              ) : (
                <ChevronUp className="h-4 w-4 text-slate-400" />
              )}
            </button>
            {!collapsed.skills ? (
              <div className="mt-3">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newSkill}
                    onChange={(e) => setNewSkill(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        const trimmed = newSkill.trim();
                        if (!trimmed) return;
                        updateCvData((p) => ({
                          ...p,
                          skills: [...p.skills, { name: trimmed, level: null }],
                        }));
                        setNewSkill("");
                      }
                    }}
                    placeholder="Add a verified clinical or technical skill..."
                    className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#50C4FA]"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const trimmed = newSkill.trim();
                      if (!trimmed) return;
                      updateCvData((p) => ({
                        ...p,
                        skills: [...p.skills, { name: trimmed, level: null }],
                      }));
                      setNewSkill("");
                    }}
                    className="rounded-xl bg-[#0C0671] px-3.5 py-2 text-xs font-semibold text-white"
                  >
                    Add
                  </button>
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  {cvData.skills.map((skill, idx) => (
                    <span
                      key={`${skill.name}-${idx}`}
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#EAF7FD] px-3 py-1 text-xs font-semibold text-[#0C0671]"
                    >
                      {skill.name}
                      <button
                        type="button"
                        onClick={() =>
                          updateCvData((p) => ({
                            ...p,
                            skills: p.skills.filter((_, i) => i !== idx),
                          }))
                        }
                        className="text-slate-500 hover:text-red-600"
                        aria-label={`Remove ${skill.name}`}
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
              </div>
            ) : null}
          </section>

          {/* Certifications & Registrations */}
          <section
            id="cv-section-certifications"
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
          >
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() =>
                  setCollapsed((p) => ({
                    ...p,
                    certifications: !p.certifications,
                  }))
                }
                className="flex flex-1 items-center justify-between text-left"
              >
                <h2 className="text-sm font-bold text-[#0C0671]">
                  Certifications & Registrations
                </h2>
                {collapsed.certifications ? (
                  <ChevronDown className="h-4 w-4 text-slate-400" />
                ) : (
                  <ChevronUp className="h-4 w-4 text-slate-400" />
                )}
              </button>
              <button
                type="button"
                onClick={() =>
                  updateCvData((p) => ({
                    ...p,
                    certifications: [
                      ...p.certifications,
                      { name: "", issuer: "", year: null, licenseNumber: "" },
                    ],
                  }))
                }
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                <Plus className="h-3.5 w-3.5" />
                Add
              </button>
            </div>
            {!collapsed.certifications ? (
              <div className="mt-3 space-y-3">
                {cvData.certifications.length === 0 ? (
                  <p className="text-xs text-slate-500">
                    Add medical/nursing council registrations, BLS/ACLS, or fellowships.
                  </p>
                ) : (
                  cvData.certifications.map((cert, idx) => (
                    <div
                      key={idx}
                      className="grid gap-2.5 rounded-xl border border-slate-200 bg-slate-50 p-3 sm:grid-cols-2"
                    >
                      <input
                        type="text"
                        placeholder="Certification / Registration Name *"
                        value={cert.name}
                        onChange={(e) =>
                          updateCvData((p) => ({
                            ...p,
                            certifications: p.certifications.map((item, i) =>
                              i === idx
                                ? { ...item, name: e.target.value }
                                : item
                            ),
                          }))
                        }
                        className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm outline-none focus:border-[#50C4FA]"
                      />
                      <input
                        type="text"
                        placeholder="Issuing Council / Organization"
                        value={cert.issuer ?? ""}
                        onChange={(e) =>
                          updateCvData((p) => ({
                            ...p,
                            certifications: p.certifications.map((item, i) =>
                              i === idx
                                ? { ...item, issuer: e.target.value }
                                : item
                            ),
                          }))
                        }
                        className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm outline-none focus:border-[#50C4FA]"
                      />
                      <input
                        type="text"
                        placeholder="License / Registration Number"
                        value={cert.licenseNumber ?? ""}
                        onChange={(e) =>
                          updateCvData((p) => ({
                            ...p,
                            certifications: p.certifications.map((item, i) =>
                              i === idx
                                ? { ...item, licenseNumber: e.target.value }
                                : item
                            ),
                          }))
                        }
                        className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm outline-none focus:border-[#50C4FA]"
                      />
                      <div className="flex items-center gap-2">
                        <input
                          type="number"
                          placeholder="Year"
                          value={cert.year ?? ""}
                          onChange={(e) =>
                            updateCvData((p) => ({
                              ...p,
                              certifications: p.certifications.map((item, i) =>
                                i === idx
                                  ? {
                                      ...item,
                                      year: e.target.value
                                        ? Number.parseInt(e.target.value, 10)
                                        : null,
                                    }
                                  : item
                              ),
                            }))
                          }
                          className="w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm outline-none focus:border-[#50C4FA]"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            updateCvData((p) => ({
                              ...p,
                              certifications: p.certifications.filter(
                                (_, i) => i !== idx
                              ),
                            }))
                          }
                          className="text-red-600 hover:text-red-700"
                          aria-label="Remove certification"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            ) : null}
          </section>

          {/* Languages */}
          <section
            id="cv-section-languages"
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
          >
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() =>
                  setCollapsed((p) => ({ ...p, languages: !p.languages }))
                }
                className="flex flex-1 items-center justify-between text-left"
              >
                <h2 className="text-sm font-bold text-[#0C0671]">Languages</h2>
                {collapsed.languages ? (
                  <ChevronDown className="h-4 w-4 text-slate-400" />
                ) : (
                  <ChevronUp className="h-4 w-4 text-slate-400" />
                )}
              </button>
              <button
                type="button"
                onClick={() =>
                  updateCvData((p) => ({
                    ...p,
                    languages: [
                      ...p.languages,
                      { language: "", proficiency: "" },
                    ],
                  }))
                }
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                <Plus className="h-3.5 w-3.5" />
                Add
              </button>
            </div>
            {!collapsed.languages ? (
              <div className="mt-3 space-y-2.5">
                {cvData.languages.map((lang, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <input
                      type="text"
                      placeholder="Language *"
                      value={lang.language}
                      onChange={(e) =>
                        updateCvData((p) => ({
                          ...p,
                          languages: p.languages.map((item, i) =>
                            i === idx
                              ? { ...item, language: e.target.value }
                              : item
                          ),
                        }))
                      }
                      className="flex-1 rounded-lg border border-slate-200 px-3 py-1.5 text-sm outline-none focus:border-[#50C4FA]"
                    />
                    <input
                      type="text"
                      placeholder="Proficiency"
                      value={lang.proficiency ?? ""}
                      onChange={(e) =>
                        updateCvData((p) => ({
                          ...p,
                          languages: p.languages.map((item, i) =>
                            i === idx
                              ? { ...item, proficiency: e.target.value }
                              : item
                          ),
                        }))
                      }
                      className="flex-1 rounded-lg border border-slate-200 px-3 py-1.5 text-sm outline-none focus:border-[#50C4FA]"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        updateCvData((p) => ({
                          ...p,
                          languages: p.languages.filter((_, i) => i !== idx),
                        }))
                      }
                      className="text-red-600 hover:text-red-700"
                      aria-label="Remove language"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            ) : null}
          </section>

              {pendingAiDiff?.section === "EXPERIENCE"
                ? inlineAiSuggestionCard
                : null}

              <div className="flex justify-end pt-2">
                <button
                  type="button"
                  onClick={() => setWorkspaceStep("preview")}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#0C0671] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#16108E]"
                >
                  Next: Preview & Download
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Right Column: Live A4 Preview */}
            <div
              className={`lg:col-span-6 ${
                mobileTab === "edit" ? "hidden lg:block" : "block"
              }`}
            >
              <div className="sticky top-24 space-y-3 rounded-2xl border border-slate-200 bg-white p-3.5 shadow-xs sm:p-4">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                  <div className="flex items-center gap-2">
                    <Eye className="h-4 w-4 text-[#0284C7]" />
                    <span className="text-xs font-bold text-[#0C0671]">
                      Live A4 Preview
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setZoomPercent((z) => Math.max(75, z - 15))}
                      className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-50"
                      aria-label="Zoom out"
                    >
                      <ZoomOut className="h-3.5 w-3.5" />
                    </button>
                    <span className="min-w-[40px] text-center text-xs font-semibold text-slate-700">
                      {zoomPercent}%
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setZoomPercent((z) => Math.min(125, z + 15))
                      }
                      className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-50"
                      aria-label="Zoom in"
                    >
                      <ZoomIn className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setFullScreenPreview(true)}
                      className="rounded-lg border border-slate-200 p-1.5 text-[#0C0671] hover:bg-slate-50"
                      aria-label="Full screen preview"
                    >
                      <Maximize2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 p-1">
                  {CV_TEMPLATE_OPTIONS.map((tpl) => (
                    <button
                      key={tpl.key}
                      type="button"
                      onClick={() => {
                        setTemplateKey(tpl.key);
                        setDirty(true);
                      }}
                      className={`flex-1 rounded-lg px-2 py-1 text-[11px] font-semibold transition ${
                        templateKey === tpl.key
                          ? "bg-[#0C0671] text-white"
                          : "text-slate-600 hover:bg-white"
                      }`}
                    >
                      {tpl.name}
                    </button>
                  ))}
                </div>

                <div className="max-h-[70vh] overflow-auto rounded-xl bg-[#F6F7FB] p-3">
                  <CvA4Preview
                    cvData={cvData}
                    templateKey={templateKey}
                    targetRole={targetRole}
                    zoomPercent={zoomPercent}
                  />
                </div>
              </div>
            </div>
          </div>
        </>
      ) : (
        /* Step 3: Preview, ATS Check & Download */
        <div className="grid gap-5 lg:grid-cols-12">
          <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
              <button
                type="button"
                onClick={() => setWorkspaceStep("details")}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0C0671] hover:underline"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Back to Edit Details
              </button>
              <div className="flex items-center gap-1.5">
                {CV_TEMPLATE_OPTIONS.map((tpl) => (
                  <button
                    key={tpl.key}
                    type="button"
                    onClick={() => {
                      setTemplateKey(tpl.key);
                      setDirty(true);
                    }}
                    className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
                      templateKey === tpl.key
                        ? "bg-[#0C0671] text-white"
                        : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                    }`}
                  >
                    {tpl.name}
                  </button>
                ))}
              </div>
            </div>
            <div className="max-h-[75vh] overflow-auto rounded-xl bg-[#F6F7FB] p-3">
              <CvA4Preview
                cvData={cvData}
                templateKey={templateKey}
                targetRole={targetRole}
                zoomPercent={zoomPercent}
              />
            </div>
          </div>

          <div className="space-y-4 lg:col-span-5">
            {/* Download & Save Card */}
            <section className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
              <h2 className="text-base font-bold text-[#0C0671]">
                Download & Save Your CV
              </h2>
              <p className="text-xs text-slate-600">
                Download your CV as a searchable PDF or editable Word document, or save it directly to My Resumes for job applications.
              </p>
              <div className="grid gap-2.5 sm:grid-cols-2">
                <button
                  type="button"
                  disabled={exportingFormat !== null}
                  onClick={() => void handleExport("pdf")}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0C0671] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#16108E] disabled:opacity-50"
                >
                  {exportingFormat === "pdf" ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Download className="h-4 w-4" />
                  )}
                  Download PDF
                </button>
                <button
                  type="button"
                  disabled={exportingFormat !== null}
                  onClick={() => void handleExport("docx")}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-[#0C0671] hover:bg-slate-50 disabled:opacity-50"
                >
                  {exportingFormat === "docx" ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Download className="h-4 w-4" />
                  )}
                  Download DOCX
                </button>
              </div>
              <button
                type="button"
                onClick={() => {
                  setResumeName(title.trim() || "Generated CV");
                  setSetAsDefaultResume(false);
                  setSaveResumeOpen(true);
                }}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#50C4FA] bg-[#EAF7FD] px-4 py-2.5 text-xs font-semibold text-[#0C0671] hover:bg-[#D8F0FC]"
              >
                <FolderPlus className="h-4 w-4 text-[#0284C7]" />
                Save to My Resumes
              </button>
            </section>

            {/* Simplified ATS Compatibility Check Card */}
            <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
              {atsPanelBody}

              {cv.aiSuggestions &&
              (cv.aiSuggestions.missingSkills.length > 0 ||
                cv.aiSuggestions.suggestedKeywords.length > 0) ? (
                <div className="space-y-2.5 border-t border-slate-100 pt-4">
                  <p className="text-xs font-bold text-[#0C0671]">
                    Suggested Keywords & Skills (Optional)
                  </p>
                  {cv.aiSuggestions.suggestedKeywords.length > 0 ? (
                    <div className="flex flex-wrap gap-1.5">
                      {cv.aiSuggestions.suggestedKeywords.map((kw) => (
                        <span
                          key={kw}
                          className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-700"
                        >
                          {kw}
                        </span>
                      ))}
                    </div>
                  ) : null}
                  {cv.aiSuggestions.missingSkills.length > 0 ? (
                    <div>
                      <p className="mb-1 text-[11px] font-semibold text-slate-600">
                        Missing Skills (Add only if you have them)
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {cv.aiSuggestions.missingSkills.map((sk) => (
                          <button
                            key={sk}
                            type="button"
                            onClick={() => {
                              const exists = cvData.skills.some(
                                (s) =>
                                  s.name.trim().toLowerCase() === sk.toLowerCase()
                              );
                              if (!exists) {
                                updateCvData((p) => ({
                                  ...p,
                                  skills: [...p.skills, { name: sk, level: null }],
                                }));
                                notify.success(`Added "${sk}" to Skills.`);
                              }
                            }}
                            className="rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-medium text-amber-800 ring-1 ring-amber-200 hover:bg-amber-100"
                          >
                            + {sk}
                          </button>
                        ))}
                      </div>
                    </div>
                  ) : null}
                </div>
              ) : null}
            </section>
          </div>
        </div>
      )}

      {/* Mobile Sticky Bottom Save & Download Bar */}
      <div className="fixed inset-x-0 bottom-14 z-20 flex items-center justify-between gap-2 border-t border-slate-200 bg-white/95 px-4 py-2.5 backdrop-blur-sm lg:hidden">
        <button
          type="button"
          disabled={saving || isGenerating}
          onClick={() => void handleSave(false)}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-[#0C0671]"
        >
          <Save className="h-3.5 w-3.5" />
          Save
        </button>
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={exportingFormat !== null}
            onClick={() => void handleExport("pdf")}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#50C4FA] bg-[#EAF7FD] px-3.5 py-2 text-xs font-semibold text-[#0C0671]"
          >
            <Download className="h-3.5 w-3.5" />
            PDF
          </button>
          <button
            type="button"
            onClick={() =>
              setWorkspaceStep((s) => (s === "details" ? "preview" : "details"))
            }
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#0C0671] px-4 py-2 text-xs font-semibold text-white"
          >
            {workspaceStep === "details" ? "Preview & Download" : "Edit Details"}
          </button>
        </div>
      </div>

      {/* Full-Screen Preview Modal */}
      <AppModal
        open={fullScreenPreview}
        onClose={() => setFullScreenPreview(false)}
        title={`${title || "CV"} — Full A4 Preview`}
      >
        <div className="max-h-[78vh] overflow-y-auto rounded-xl bg-[#F6F7FB] p-4 sm:p-6">
          <CvA4Preview
            cvData={cvData}
            templateKey={templateKey}
            targetRole={targetRole}
          />
        </div>
      </AppModal>

      {/* Save as Active Resume Confirmation Modal */}
      <AppModal
        open={saveResumeOpen}
        onClose={() => setSaveResumeOpen(false)}
        title="Save CV as Active Resume"
      >
        <div className="space-y-4">
          <p className="text-xs text-slate-600">
            Save a searchable PDF copy of this CV to your private My Resume library without altering existing resumes or past applications.
          </p>
          <div>
            <label className="block text-xs font-semibold text-slate-700">
              Resume Name *
            </label>
            <input
              type="text"
              value={resumeName}
              onChange={(e) => setResumeName(e.target.value)}
              maxLength={120}
              className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#50C4FA]"
            />
          </div>

          <label className="flex items-center gap-2 text-xs text-slate-700">
            <input
              type="checkbox"
              checked={setAsDefaultResume}
              onChange={(e) => setSetAsDefaultResume(e.target.checked)}
            />
            Set this resume as my default resume for job applications
          </label>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setSaveResumeOpen(false)}
              className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={savingToResumes}
              onClick={() => void handleSaveToResumes()}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#0C0671] px-4 py-2 text-xs font-semibold text-white hover:bg-[#16108E] disabled:opacity-50"
            >
              {savingToResumes ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : null}
              Confirm & Save Resume
            </button>
          </div>
        </div>
      </AppModal>
    </div>
  );
}
