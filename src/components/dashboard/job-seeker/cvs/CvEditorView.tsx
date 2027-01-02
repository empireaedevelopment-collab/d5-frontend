"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Check,
  CheckCircle2,
  Download,
  Eye,
  FileCheck2,
  FolderPlus,
  Info,
  Loader2,
  PenLine,
  Plus,
  RefreshCw,
  Save,
  ShieldCheck,
  Trash2,
  ZoomIn,
  ZoomOut,
} from "lucide-react";

import AppModal from "@/components/ui/modal";
import { ApiError } from "@/lib/api";
import { notify } from "@/lib/notify";
import { cvService } from "@/services/cvService";
import { jobSearchApi } from "@/services/jobSeekerJobService";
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
  const [isGenerating, setIsGenerating] = useState(false);
  const [lastAiRequest, setLastAiRequest] = useState<{
    section: AiGenerateSection;
    experienceIndex?: number;
  } | null>(null);
  const [aiError, setAiError] = useState<{
    message: string;
    retryable: boolean;
  } | null>(null);
  const [runningAts, setRunningAts] = useState(false);
  const [exportingFormat, setExportingFormat] = useState<"pdf" | "docx" | null>(
    null
  );
  const [atsReport, setAtsReport] = useState<AtsReport | null>(null);
  const [saveResumeOpen, setSaveResumeOpen] = useState(false);
  const [resumeName, setResumeName] = useState("");
  const [setAsDefaultResume, setSetAsDefaultResume] = useState(false);
  const [savingToResumes, setSavingToResumes] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [versionConflict, setVersionConflict] = useState<string | null>(null);
  const [mobileTab, setMobileTab] = useState<"edit" | "preview">("edit");
  const [activeSection, setActiveSection] = useState<string>("all");
  const [previewZoom, setPreviewZoom] = useState<"fit" | "full">("fit");

  const hydrateFromServer = useCallback((record: GeneratedCv) => {
    setCv(record);
    setTitle(record.title);
    setTemplateKey(record.templateKey);
    setTargetRole(record.targetRole ?? "");
    setTargetJobId(record.targetJobId ?? "");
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

  function updateCvData(updater: (prev: CvData) => CvData) {
    setCvData((prev) => {
      if (!prev) return prev;
      return updater(prev);
    });
    setAtsReport(null);
    setDirty(true);
  }

  async function saveDraftBeforeAction(): Promise<boolean> {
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

  async function handleRunAtsCheck() {
    if (runningAts || !cvData) return;
    if (!(await saveDraftBeforeAction())) return;

    setRunningAts(true);
    try {
      const res = await cvService.runAtsCheck(cvId);
      setAtsReport(res.data);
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

  async function handleSave(forceOverwrite = false) {
    if (!cvData || saving) return;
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

  async function handleAiGenerate(
    section: AiGenerateSection,
    experienceIndex?: number
  ) {
    if (isGenerating || !cvData) return;

    if (dirty) {
      notify.info("Saving your manual edits before running AI generation...");
      try {
        const saved = await cvService.updateCv(cvId, {
          title: title.trim() || "My CV",
          templateKey,
          targetRole: targetRole.trim() || null,
          targetJobId: targetJobId || null,
          cvData,
          expectedVersion: version,
        });
        hydrateFromServer(saved.data);
      } catch (err) {
        if (err instanceof ApiError && err.status === 409) {
          setVersionConflict(err.message);
          notify.error(
            "Version conflict detected. Please resolve before running AI generation."
          );
          return;
        }
        notify.error(
          err instanceof ApiError
            ? err.message
            : "Please save your changes before generating."
        );
        return;
      }
    }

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
      notify.success("CV content updated successfully.");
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

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-16 animate-pulse rounded-2xl bg-white p-4" />
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="h-[520px] animate-pulse rounded-2xl bg-white lg:col-span-6" />
          <div className="h-[520px] animate-pulse rounded-2xl bg-white lg:col-span-6" />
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

  const sectionCompleteness = [
    Boolean(cvData.contact.fullName.trim() && cvData.contact.email.trim()),
    Boolean(cvData.professionalSummary.trim()),
    cvData.workExperience.length > 0,
    cvData.education.length > 0,
    cvData.skills.length > 0,
    cvData.certifications.length > 0,
    cvData.languages.length > 0,
  ];
  const filledSectionsCount = sectionCompleteness.filter(Boolean).length;
  const completenessPct = Math.round(
    (filledSectionsCount / sectionCompleteness.length) * 100
  );

  const editorTabs = [
    { id: "all", label: "All Sections", done: false },
    { id: "settings", label: "Settings", done: Boolean(title.trim()) },
    { id: "contact", label: "Contact", done: sectionCompleteness[0] },
    { id: "summary", label: "Summary", done: sectionCompleteness[1] },
    {
      id: "experience",
      label: `Experience (${cvData.workExperience.length})`,
      done: sectionCompleteness[2],
    },
    {
      id: "education",
      label: `Education (${cvData.education.length})`,
      done: sectionCompleteness[3],
    },
    {
      id: "skills",
      label: `Skills (${cvData.skills.length})`,
      done: sectionCompleteness[4],
    },
    {
      id: "certifications",
      label: `Certifications (${cvData.certifications.length})`,
      done: sectionCompleteness[5],
    },
    {
      id: "languages",
      label: `Languages (${cvData.languages.length})`,
      done: sectionCompleteness[6],
    },
    { id: "ats", label: "ATS Check", done: Boolean(atsReport) },
  ];

  const showSection = (id: string) =>
    activeSection === "all" || activeSection === id;

  return (
    <div className="space-y-5">
      {/* Top Toolbar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:flex-row sm:items-center sm:justify-between">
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
            <span className="rounded-full bg-[#E0F2FE] px-2.5 py-0.5 text-xs font-semibold text-[#0C0671]">
              v{version}
            </span>
            {dirty ? (
              <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
                Unsaved changes
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                <Check className="h-3 w-3" />
                Saved
              </span>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {aiEnabled && meta ? (
            <span className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-600">
              Writing Quota: {meta.usedToday}/{meta.dailyUserLimit} today
            </span>
          ) : null}

          {aiEnabled ? (
            <button
              type="button"
              disabled={aiDisabled}
              onClick={() => void handleAiGenerate("ALL")}
              title={
                remainingToday <= 0
                  ? "Daily writing assistant quota reached"
                  : "Polish summary & experience bullets"
              }
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#50C4FA] bg-[#F0F9FF] px-3.5 py-2 text-xs font-semibold text-[#0C0671] transition hover:bg-[#E0F2FE] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isGenerating ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <PenLine className="h-3.5 w-3.5 text-[#0284C7]" />
              )}
              {isGenerating ? "Polishing..." : "Polish All"}
            </button>
          ) : null}

          <button
            type="button"
            disabled={runningAts}
            onClick={() => void handleRunAtsCheck()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-800 transition hover:bg-emerald-100 disabled:opacity-50"
          >
            {runningAts ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <ShieldCheck className="h-3.5 w-3.5" />
            )}
            Check ATS
          </button>

          <button
            type="button"
            disabled={exportingFormat !== null}
            onClick={() => void handleExport("pdf")}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
          >
            {exportingFormat === "pdf" ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Download className="h-3.5 w-3.5" />
            )}
            PDF
          </button>

          <button
            type="button"
            disabled={exportingFormat !== null}
            onClick={() => void handleExport("docx")}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
          >
            {exportingFormat === "docx" ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Download className="h-3.5 w-3.5" />
            )}
            DOCX
          </button>

          <button
            type="button"
            onClick={() => {
              setResumeName(title.trim() || "Generated CV");
              setSetAsDefaultResume(false);
              setSaveResumeOpen(true);
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#50C4FA] bg-white px-3 py-2 text-xs font-semibold text-[#0C0671] transition hover:bg-[#F0F9FF]"
          >
            <FolderPlus className="h-3.5 w-3.5 text-[#0284C7]" />
            Save as Active Resume
          </button>

          <button
            type="button"
            disabled={saving || isGenerating}
            onClick={() => void handleSave(false)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#0C0671] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#16108E] disabled:opacity-50"
          >
            {saving ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Save className="h-3.5 w-3.5" />
            )}
            Save CV
          </button>
        </div>
      </div>

      {/* Optimistic Version Conflict Banner */}
      {versionConflict ? (
        <div className="flex flex-col gap-3 rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
            <div>
              <p className="font-semibold">Version Conflict Detected</p>
              <p className="text-xs text-amber-800">
                {versionConflict} Your unsaved edits are still in the form below.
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

      {/* Active Generation Loading Banner */}
      {isGenerating ? (
        <div className="flex items-center gap-2.5 rounded-xl border border-[#50C4FA] bg-[#F0F9FF] px-4 py-3 text-xs font-medium text-[#0C0671]">
          <Loader2 className="h-4 w-4 shrink-0 animate-spin text-[#0284C7]" />
          <span>
            Generating tailored CV content... Please wait and avoid refreshing this page.
          </span>
        </div>
      ) : null}

      {/* Safe Manual Retry Banner on AI Error */}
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

      {/* Quota Notice (only when AI is enabled and quota is exhausted) */}
      {aiEnabled && remainingToday <= 0 ? (
        <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
          <span>
            You have used all {meta?.dailyUserLimit ?? 3} automated writing assists for today. Manual editing remains unlimited.
          </span>
        </div>
      ) : null}

      {/* Interactive Section Progress & Quick-Jump Bar */}
      <div className="rounded-2xl border border-slate-200 bg-white p-3.5 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5">
          <span className="text-xs font-semibold text-slate-700">
            CV Sections ({filledSectionsCount}/{sectionCompleteness.length} completed)
          </span>
          <div className="flex items-center gap-2">
            <div className="h-2 w-28 overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-[#06B59A] transition-all duration-300"
                style={{ width: `${completenessPct}%` }}
              />
            </div>
            <span className="text-xs font-bold text-[#0C0671]">
              {completenessPct}%
            </span>
          </div>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {editorTabs.map((tab) => {
            const isActive = activeSection === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveSection(tab.id)}
                className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition ${
                  isActive
                    ? "bg-[#0C0671] text-white"
                    : "bg-slate-50 text-slate-700 hover:bg-[#E0F2FE] hover:text-[#0C0671]"
                }`}
              >
                {tab.done ? (
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      isActive ? "bg-[#50C4FA]" : "bg-[#06B59A]"
                    }`}
                  />
                ) : null}
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Mobile Edit / Preview Tabs */}
      <div className="grid grid-cols-2 gap-2 rounded-xl border border-slate-200 bg-white p-1 lg:hidden">
        <button
          type="button"
          onClick={() => setMobileTab("edit")}
          className={`inline-flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition ${
            mobileTab === "edit"
              ? "bg-[#0C0671] text-white"
              : "text-slate-600 hover:bg-slate-50"
          }`}
        >
          <PenLine className="h-3.5 w-3.5" />
          Edit Sections
        </button>
        <button
          type="button"
          onClick={() => setMobileTab("preview")}
          className={`inline-flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition ${
            mobileTab === "preview"
              ? "bg-[#0C0671] text-white"
              : "text-slate-600 hover:bg-slate-50"
          }`}
        >
          <Eye className="h-3.5 w-3.5" />
          Live A4 Preview
        </button>
      </div>

      {/* Desktop Split-Screen / Mobile Tabbed Content */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Editor Column */}
        <div
          className={`space-y-5 lg:col-span-6 ${
            mobileTab === "preview" ? "hidden lg:block" : "block"
          }`}
        >
          {/* CV Settings */}
          {showSection("settings") ? (
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <h2 className="text-sm font-bold text-[#0C0671]">CV Settings</h2>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700">
                  CV Title *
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
                  ATS Template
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
                  Target Role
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
                <label className="block text-xs font-semibold text-slate-700">
                  Tailored Vacancy (Optional)
                </label>
                <select
                  value={targetJobId}
                  onChange={(e) => {
                    setTargetJobId(e.target.value);
                    setDirty(true);
                  }}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-[#50C4FA]"
                >
                  <option value="">General CV (No specific vacancy)</option>
                  {jobs.map((job) => (
                    <option key={job.id} value={job.id}>
                      {job.title} — {job.employerName}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </section>
          ) : null}

          {/* Contact Information */}
          {showSection("contact") ? (
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <h2 className="text-sm font-bold text-[#0C0671]">
              Contact Information
            </h2>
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
          </section>
          ) : null}

          {/* Headline & Professional Summary */}
          {showSection("summary") ? (
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-bold text-[#0C0671]">
                Headline & Professional Summary
              </h2>
              {aiEnabled ? (
                <button
                  type="button"
                  disabled={aiDisabled}
                  onClick={() => void handleAiGenerate("SUMMARY")}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#50C4FA] bg-[#F0F9FF] px-2.5 py-1 text-xs font-semibold text-[#0C0671] hover:bg-[#E0F2FE] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <PenLine className="h-3 w-3 text-[#0284C7]" />
                  Draft Summary
                </button>
              ) : null}
            </div>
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
            </div>
          </section>
          ) : null}

          {/* Work Experience */}
          {showSection("experience") ? (
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-[#0C0671]">
                Work Experience
              </h2>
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
                Add Role
              </button>
            </div>

            <div className="mt-3 space-y-4">
              {cvData.workExperience.length === 0 ? (
                <p className="text-xs text-slate-500">
                  No work experience entries yet. Freshers can leave this blank or add clinical internships.
                </p>
              ) : (
                cvData.workExperience.map((exp, idx) => (
                  <div
                    key={exp.id || idx}
                    className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-slate-700">
                        Experience #{idx + 1}
                      </span>
                      <div className="flex items-center gap-1.5">
                        {idx > 0 ? (
                          <button
                            type="button"
                            onClick={() =>
                              updateCvData((p) => {
                                const list = [...p.workExperience];
                                [list[idx - 1], list[idx]] = [list[idx], list[idx - 1]];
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
                                [list[idx], list[idx + 1]] = [list[idx + 1], list[idx]];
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
                            onClick={() => void handleAiGenerate("EXPERIENCE", idx)}
                            className="inline-flex items-center gap-1 rounded-lg border border-[#50C4FA] bg-white px-2 py-1 text-[11px] font-semibold text-[#0C0671] disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            <PenLine className="h-3 w-3 text-[#0284C7]" />
                            Refine Bullets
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
                        value={exp.currentlyWorking ? "Present" : exp.endDate ?? ""}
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
                                    endDate: e.target.checked ? null : item.endDate,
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
                      placeholder="Responsibilities & clinical achievements (one bullet per line)"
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
          </section>
          ) : null}

          {/* Education */}
          {showSection("education") ? (
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-[#0C0671]">Education</h2>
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
                Add Education
              </button>
            </div>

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
                      placeholder="Graduation Year"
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
          </section>
          ) : null}

          {/* Skills */}
          {showSection("skills") ? (
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <h2 className="text-sm font-bold text-[#0C0671]">Skills</h2>
            <div className="mt-3 flex gap-2">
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
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#E0F2FE] px-3 py-1 text-xs font-semibold text-[#0C0671]"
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
          </section>
          ) : null}

          {/* Certifications & Registrations */}
          {showSection("certifications") ? (
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-[#0C0671]">
                Certifications & Registrations
              </h2>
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
                Add Certification
              </button>
            </div>
            <div className="mt-3 space-y-3">
              {cvData.certifications.length === 0 ? (
                <p className="text-xs text-slate-500">
                  Add medical council registrations, BLS/ACLS, or professional certifications.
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
                            i === idx ? { ...item, name: e.target.value } : item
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
                            i === idx ? { ...item, issuer: e.target.value } : item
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
          </section>
          ) : null}

          {/* Languages */}
          {showSection("languages") ? (
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-[#0C0671]">Languages</h2>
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
                Add Language
              </button>
            </div>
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
                          i === idx ? { ...item, language: e.target.value } : item
                        ),
                      }))
                    }
                    className="flex-1 rounded-lg border border-slate-200 px-3 py-1.5 text-sm outline-none focus:border-[#50C4FA]"
                  />
                  <input
                    type="text"
                    placeholder="Proficiency (e.g., Fluent)"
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
          </section>
          ) : null}

          {/* Rule-Based ATS Analysis Panel */}
          {showSection("ats") ? (
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <FileCheck2 className="h-4 w-4 text-[#06B59A]" />
                <h2 className="text-sm font-bold text-[#0C0671]">
                  ATS Compatibility & Job Match Analysis
                </h2>
              </div>
              <button
                type="button"
                disabled={runningAts}
                onClick={() => void handleRunAtsCheck()}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#06B59A] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#059669] disabled:opacity-50"
              >
                {runningAts ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <ShieldCheck className="h-3.5 w-3.5" />
                )}
                {atsReport ? "Re-run ATS Check" : "Run ATS Check"}
              </button>
            </div>

            {!atsReport ? (
              <p className="mt-2 text-xs text-slate-600">
                {dirty
                  ? "Your CV was edited — run the ATS Check to evaluate your latest changes."
                  : "Run our rule-based ATS checker to inspect formatting, date consistency, completeness, and job keyword alignment."}
              </p>
            ) : (
              <div className="mt-4 space-y-4">
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                    <p className="text-xs font-semibold text-slate-500">
                      ATS Formatting & Completeness
                    </p>
                    <p className="mt-1 text-2xl font-bold text-[#0C0671]">
                      {atsReport.atsScore}%
                    </p>
                    {atsReport.isFresherMode ? (
                      <span className="mt-1 inline-block rounded-full bg-[#E0F2FE] px-2 py-0.5 text-[11px] font-semibold text-[#0C0671]">
                        Fresher-friendly evaluation
                      </span>
                    ) : null}
                  </div>

                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                    <p className="text-xs font-semibold text-slate-500">
                      Job Keyword Match
                    </p>
                    <p className="mt-1 text-2xl font-bold text-[#0C0671]">
                      {atsReport.jobMatchScore !== null
                        ? `${atsReport.jobMatchScore}%`
                        : "N/A"}
                    </p>
                    <p className="mt-0.5 text-[11px] text-slate-500">
                      {atsReport.jobMatchScore !== null
                        ? `${atsReport.matchedKeywords.length} matched keywords`
                        : "Link a target vacancy to score keyword match"}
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
                          <p className="font-semibold text-slate-800">
                            {chk.label}
                          </p>
                          <p className="text-slate-600">{chk.detail}</p>
                        </div>
                      </div>
                      <span className="shrink-0 font-bold text-slate-700">
                        {chk.score}/{chk.maxScore}
                      </span>
                    </div>
                  ))}
                </div>

                {atsReport.suggestions.length > 0 ? (
                  <div>
                    <p className="text-xs font-semibold text-slate-700">
                      Improvement Suggestions
                    </p>
                    <ul className="mt-1.5 list-disc space-y-1 pl-4 text-xs text-slate-600">
                      {atsReport.suggestions.map((s, idx) => (
                        <li key={idx}>{s}</li>
                      ))}
                    </ul>
                  </div>
                ) : null}

                {atsReport.missingRequirements.length > 0 ? (
                  <div>
                    <p className="text-xs font-semibold text-slate-700">
                      Missing Target Job Keywords
                    </p>
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      {atsReport.missingRequirements.map((kw) => (
                        <span
                          key={kw}
                          className="rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-800 ring-1 ring-amber-200"
                        >
                          {kw}
                        </span>
                      ))}
                    </div>
                  </div>
                ) : null}

                <p className="text-[11px] text-slate-500">
                  {atsReport.disclaimer}
                </p>
              </div>
            )}
          </section>
          ) : null}

          {/* Separate AI Suggestions Panel (Never auto-merged into CV content) */}
          {cv.aiSuggestions &&
          (cv.aiSuggestions.missingSkills.length > 0 ||
            cv.aiSuggestions.suggestedKeywords.length > 0) ? (
            <section className="rounded-2xl border border-sky-200 bg-[#F0F9FF] p-5">
              <div className="flex items-center gap-2">
                <FileCheck2 className="h-4 w-4 text-[#0284C7]" />
                <h2 className="text-sm font-bold text-[#0C0671]">
                  Keyword & Skill Gap Insights (Separate from CV)
                </h2>
              </div>
              <p className="mt-1 text-xs text-slate-600">
                These suggestions are not added to your CV automatically. Only include skills you genuinely possess.
              </p>

              {cv.aiSuggestions.suggestedKeywords.length > 0 ? (
                <div className="mt-3">
                  <p className="text-xs font-semibold text-slate-700">
                    Suggested Keywords
                  </p>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {cv.aiSuggestions.suggestedKeywords.map((kw) => (
                      <span
                        key={kw}
                        className="rounded-full bg-white px-2.5 py-0.5 text-xs font-medium text-slate-700 ring-1 ring-sky-200"
                      >
                        {kw}
                      </span>
                    ))}
                  </div>
                </div>
              ) : null}

              {cv.aiSuggestions.missingSkills.length > 0 ? (
                <div className="mt-3">
                  <p className="text-xs font-semibold text-slate-700">
                    Missing Skills (Compared to Target Job)
                  </p>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {cv.aiSuggestions.missingSkills.map((sk) => (
                      <span
                        key={sk}
                        className="rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-800 ring-1 ring-amber-200"
                      >
                        {sk}
                      </span>
                    ))}
                  </div>
                </div>
              ) : null}
            </section>
          ) : null}
        </div>

        {/* Live A4 Preview Column */}
        <div
          className={`lg:col-span-6 ${
            mobileTab === "edit" ? "hidden lg:block" : "block"
          }`}
        >
          <div className="sticky top-4 rounded-2xl border border-slate-200 bg-[#F6F7FB] p-3 sm:p-5">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1 rounded-xl border border-slate-200 bg-white p-1">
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
                        : "text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    {tpl.name}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() =>
                  setPreviewZoom((z) => (z === "fit" ? "full" : "fit"))
                }
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-50"
              >
                {previewZoom === "fit" ? (
                  <>
                    <ZoomIn className="h-3.5 w-3.5" />
                    100%
                  </>
                ) : (
                  <>
                    <ZoomOut className="h-3.5 w-3.5" />
                    Fit
                  </>
                )}
              </button>
            </div>
            <div
              className={
                previewZoom === "full"
                  ? "overflow-x-auto"
                  : ""
              }
            >
              <CvA4Preview
                cvData={cvData}
                templateKey={templateKey}
                targetRole={targetRole}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Explicit Confirmation Modal for Save as Active Resume */}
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
