"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Briefcase,
  CheckCircle2,
  Copy,
  Download,
  Edit3,
  Eye,
  FileCheck2,
  FileText,
  LayoutTemplate,
  Loader2,
  Plus,
  RefreshCw,
  Search,
  ShieldCheck,
  Trash2,
} from "lucide-react";

import ConfirmDialog from "@/components/common/ConfirmDialog";
import AppModal from "@/components/ui/modal";
import { ApiError } from "@/lib/api";
import { notify } from "@/lib/notify";
import { cvService } from "@/services/cvService";
import {
  CV_TEMPLATE_OPTIONS,
  type CvUsageMeta,
  type GeneratedCv,
} from "@/types/cv";
import CvA4Preview from "./CvA4Preview";

type SortMode = "UPDATED" | "TITLE_ASC" | "ATS_DESC";

function getTemplateLabel(key: GeneratedCv["templateKey"]): string {
  return CV_TEMPLATE_OPTIONS.find((t) => t.key === key)?.name ?? "ATS Classic";
}

export default function MyCvsView() {
  const router = useRouter();
  const [cvs, setCvs] = useState<GeneratedCv[]>([]);
  const [meta, setMeta] = useState<CvUsageMeta | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<SortMode>("UPDATED");
  const [duplicatingId, setDuplicatingId] = useState<string | null>(null);
  const [downloadingKey, setDownloadingKey] = useState<string | null>(null);
  const [previewingCv, setPreviewingCv] = useState<GeneratedCv | null>(null);
  const [deletingCv, setDeletingCv] = useState<GeneratedCv | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  async function loadCvs() {
    setLoading(true);
    setError(null);
    try {
      const res = await cvService.listMyCvs();
      setCvs(res.data.cvs);
      setMeta(res.data.meta);
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : "Unable to load your CVs. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let active = true;
    async function init() {
      try {
        const res = await cvService.listMyCvs();
        if (!active) return;
        setCvs(res.data.cvs);
        setMeta(res.data.meta);
      } catch (err) {
        if (!active) return;
        setError(
          err instanceof ApiError
            ? err.message
            : "Unable to load your CVs. Please try again."
        );
      } finally {
        if (active) setLoading(false);
      }
    }
    void init();
    return () => {
      active = false;
    };
  }, []);

  const filteredCvs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = q
      ? cvs.filter(
          (cv) =>
            cv.title.toLowerCase().includes(q) ||
            (cv.targetRole ?? "").toLowerCase().includes(q) ||
            (cv.targetJob?.title ?? "").toLowerCase().includes(q) ||
            getTemplateLabel(cv.templateKey).toLowerCase().includes(q)
        )
      : [...cvs];

    list.sort((a, b) => {
      if (sortBy === "TITLE_ASC") {
        return a.title.localeCompare(b.title);
      }
      if (sortBy === "ATS_DESC") {
        const scoreA = a.atsScore ?? -1;
        const scoreB = b.atsScore ?? -1;
        if (scoreB !== scoreA) return scoreB - scoreA;
      }
      return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
    });

    return list;
  }, [cvs, searchQuery, sortBy]);

  async function handleDuplicate(cv: GeneratedCv) {
    if (duplicatingId) return;
    setDuplicatingId(cv.id);
    try {
      const res = await cvService.duplicateCv(cv.id);
      notify.success("CV duplicated", `Created a copy of "${cv.title}".`);
      await loadCvs();
      router.push(`/job-seeker/cvs/${res.data.id}`);
    } catch (err) {
      notify.error(
        err instanceof ApiError ? err.message : "Failed to duplicate CV."
      );
    } finally {
      setDuplicatingId(null);
    }
  }

  async function handleDownload(cv: GeneratedCv, format: "pdf" | "docx") {
    const key = `${cv.id}:${format}`;
    if (downloadingKey) return;
    setDownloadingKey(key);
    try {
      const blob =
        format === "pdf"
          ? await cvService.downloadPdf(cv.id)
          : await cvService.downloadDocx(cv.id);
      const safeName =
        cv.title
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
      notify.success(`${format.toUpperCase()} downloaded`);
    } catch (err) {
      notify.error(
        err instanceof ApiError
          ? err.message
          : `Failed to export ${format.toUpperCase()}.`
      );
    } finally {
      setDownloadingKey(null);
    }
  }

  async function handleConfirmDelete() {
    if (!deletingCv || isDeleting) return;
    setIsDeleting(true);
    try {
      await cvService.deleteCv(deletingCv.id);
      notify.success("CV deleted");
      setDeletingCv(null);
      await loadCvs();
    } catch (err) {
      notify.error(
        err instanceof ApiError ? err.message : "Failed to delete CV."
      );
    } finally {
      setIsDeleting(false);
    }
  }

  const maxReached = meta ? meta.savedCount >= meta.maxSaved : false;

  return (
    <div className="space-y-5">
      {/* Compact Workspace Header */}
      <div className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-[#EAF7FD] px-3 py-1 text-xs font-semibold text-[#0C0671]">
            <FileCheck2 className="h-3.5 w-3.5 text-[#06B59A]" />
            Healthcare CV Workspace
          </div>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-[#0C0671]">
            My CVs
          </h1>
          <p className="mt-0.5 text-sm text-slate-600">
            Build, tailor, check ATS readiness, and export clean single-column healthcare resumes.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/job-seeker/cvs/templates"
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-[#50C4FA] hover:bg-slate-50"
          >
            <LayoutTemplate className="h-4 w-4 text-[#0284C7]" />
            Templates
          </Link>
          <Link
            href={maxReached ? "#" : "/job-seeker/cvs/new"}
            aria-disabled={maxReached}
            onClick={(e) => {
              if (maxReached) {
                e.preventDefault();
                notify.info(
                  `Maximum of ${meta?.maxSaved ?? 5} saved CVs reached. Delete one to create a new CV.`
                );
              }
            }}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition ${
              maxReached
                ? "cursor-not-allowed bg-slate-400"
                : "bg-[#0C0671] hover:bg-[#16108E]"
            }`}
          >
            <Plus className="h-4 w-4" />
            Create New CV
          </Link>
        </div>
      </div>

      {/* Compact Usage & Search Toolbar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          {meta ? (
            <>
              <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-[#0C0671]">
                Saved: {meta.savedCount} / {meta.maxSaved}
              </span>
              {meta.aiEnabled ? (
                <span className="inline-flex items-center gap-1.5 rounded-lg border border-sky-200 bg-[#EAF7FD] px-3 py-1.5 text-xs font-semibold text-[#0C0671]">
                  AI Assist: {meta.remainingToday}/{meta.dailyUserLimit} left today
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-600">
                  Standard Editor Active
                </span>
              )}
            </>
          ) : null}
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <div className="relative flex-1 sm:w-64">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search CVs, roles, or templates..."
              className="w-full rounded-xl border border-slate-200 bg-white py-2 pr-3 pl-9 text-sm text-slate-800 outline-none focus:border-[#50C4FA]"
            />
          </div>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortMode)}
            aria-label="Sort CVs"
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 outline-none focus:border-[#50C4FA]"
          >
            <option value="UPDATED">Sort: Last Modified</option>
            <option value="TITLE_ASC">Sort: Title (A–Z)</option>
            <option value="ATS_DESC">Sort: Highest ATS Score</option>
          </select>
        </div>
      </div>

      {/* Main Content */}
      {loading ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="animate-pulse rounded-2xl border border-slate-200 bg-white p-4"
            >
              <div className="h-44 rounded-xl bg-slate-100" />
              <div className="mt-4 h-5 w-2/3 rounded bg-slate-200" />
              <div className="mt-2 h-4 w-1/2 rounded bg-slate-100" />
              <div className="mt-4 h-9 w-full rounded-xl bg-slate-100" />
            </div>
          ))}
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center">
          <p className="text-sm font-medium text-red-700">{error}</p>
          <button
            type="button"
            onClick={() => void loadCvs()}
            className="mt-3 inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2 text-sm font-semibold text-red-700 shadow-xs ring-1 ring-red-200 hover:bg-red-50"
          >
            <RefreshCw className="h-4 w-4" />
            Retry
          </button>
        </div>
      ) : cvs.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EAF7FD] text-[#0C0671]">
            <FileText className="h-6 w-6" />
          </div>
          <h2 className="mt-4 text-lg font-bold text-[#0C0671]">
            No CVs created yet
          </h2>
          <p className="mx-auto mt-1 max-w-md text-sm text-slate-600">
            Import your Job Seeker profile to build an ATS-friendly single-column CV in minutes, or tailor one for a specific healthcare vacancy.
          </p>
          <Link
            href="/job-seeker/cvs/new"
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#0C0671] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#16108E]"
          >
            <Plus className="h-4 w-4" />
            Create Your First CV
          </Link>
        </div>
      ) : filteredCvs.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center">
          <p className="text-sm font-semibold text-[#0C0671]">
            No CVs match &ldquo;{searchQuery}&rdquo;
          </p>
          <button
            type="button"
            onClick={() => setSearchQuery("")}
            className="mt-3 text-xs font-semibold text-[#0284C7] hover:underline"
          >
            Clear search
          </button>
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {filteredCvs.map((cv) => (
            <article
              key={cv.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-xs transition hover:border-[#50C4FA]"
            >
              <div>
                {/* Document Thumbnail Preview */}
                <button
                  type="button"
                  onClick={() => setPreviewingCv(cv)}
                  className="group relative block w-full text-left"
                  aria-label={`Preview ${cv.title}`}
                >
                  <CvA4Preview
                    cvData={cv.cvData}
                    templateKey={cv.templateKey}
                    targetRole={cv.targetRole}
                    thumbnail
                  />
                  <span className="absolute right-2.5 bottom-2.5 inline-flex items-center gap-1 rounded-lg bg-[#0C0671]/90 px-2.5 py-1 text-[11px] font-semibold text-white opacity-0 transition group-hover:opacity-100">
                    <Eye className="h-3 w-3" />
                    Quick Preview
                  </span>
                </button>

                {/* Title & Metadata */}
                <div className="mt-3.5 flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="truncate text-base font-bold text-[#0C0671]">
                      {cv.title}
                    </h3>
                    <p className="mt-0.5 text-xs text-slate-500">
                      Modified {new Date(cv.updatedAt).toLocaleDateString()} • v{cv.version}
                    </p>
                  </div>
                  <span className="shrink-0 rounded-full bg-[#EAF7FD] px-2.5 py-1 text-[11px] font-semibold text-[#0C0671]">
                    {getTemplateLabel(cv.templateKey)}
                  </span>
                </div>

                {/* Target Job / Role */}
                {cv.targetJob ? (
                  <div className="mt-2.5 flex items-center gap-2 rounded-lg bg-slate-50 px-2.5 py-1.5 text-xs text-slate-700">
                    <Briefcase className="h-3.5 w-3.5 shrink-0 text-[#06B59A]" />
                    <span className="truncate">
                      {cv.targetJob.title} • {cv.targetJob.employer.organizationName}
                    </span>
                  </div>
                ) : cv.targetRole ? (
                  <div className="mt-2.5 flex items-center gap-2 rounded-lg bg-slate-50 px-2.5 py-1.5 text-xs text-slate-700">
                    <Briefcase className="h-3.5 w-3.5 shrink-0 text-[#0284C7]" />
                    <span className="truncate">{cv.targetRole}</span>
                  </div>
                ) : null}

                {/* Genuine ATS Score Row (only when checked) */}
                <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                  {cv.atsScore !== null ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                      <ShieldCheck className="h-3 w-3" />
                      ATS {cv.atsScore}%
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-600">
                      ATS Not Checked
                    </span>
                  )}
                  {cv.jobMatchScore !== null ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#EAF7FD] px-2.5 py-0.5 text-[11px] font-semibold text-[#0C0671]">
                      <CheckCircle2 className="h-3 w-3 text-[#0284C7]" />
                      Job Match {cv.jobMatchScore}%
                    </span>
                  ) : null}
                </div>
              </div>

              {/* Quick Actions */}
              <div className="mt-4 space-y-2 border-t border-slate-100 pt-3">
                <div className="flex items-center gap-2">
                  <Link
                    href={`/job-seeker/cvs/${cv.id}`}
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#0C0671] px-3 py-2 text-xs font-semibold text-white transition hover:bg-[#16108E]"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                    Edit
                  </Link>
                  <button
                    type="button"
                    onClick={() => setPreviewingCv(cv)}
                    className="inline-flex items-center justify-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    Preview
                  </button>
                </div>

                <div className="grid grid-cols-4 gap-1.5">
                  <button
                    type="button"
                    disabled={downloadingKey !== null}
                    onClick={() => void handleDownload(cv, "pdf")}
                    className="inline-flex items-center justify-center gap-1 rounded-lg border border-slate-200 bg-white py-1.5 text-[11px] font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                    title="Download PDF"
                  >
                    {downloadingKey === `${cv.id}:pdf` ? (
                      <Loader2 className="h-3 w-3 animate-spin" />
                    ) : (
                      <Download className="h-3 w-3" />
                    )}
                    PDF
                  </button>
                  <button
                    type="button"
                    disabled={downloadingKey !== null}
                    onClick={() => void handleDownload(cv, "docx")}
                    className="inline-flex items-center justify-center gap-1 rounded-lg border border-slate-200 bg-white py-1.5 text-[11px] font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                    title="Download DOCX"
                  >
                    {downloadingKey === `${cv.id}:docx` ? (
                      <Loader2 className="h-3 w-3 animate-spin" />
                    ) : (
                      <Download className="h-3 w-3" />
                    )}
                    DOCX
                  </button>
                  <button
                    type="button"
                    disabled={maxReached || duplicatingId === cv.id}
                    onClick={() => void handleDuplicate(cv)}
                    className="inline-flex items-center justify-center gap-1 rounded-lg border border-slate-200 bg-white py-1.5 text-[11px] font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                    title="Duplicate CV"
                  >
                    {duplicatingId === cv.id ? (
                      <Loader2 className="h-3 w-3 animate-spin" />
                    ) : (
                      <Copy className="h-3 w-3" />
                    )}
                    Copy
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeletingCv(cv)}
                    className="inline-flex items-center justify-center gap-1 rounded-lg border border-red-200 bg-white py-1.5 text-[11px] font-semibold text-red-600 hover:bg-red-50"
                    title="Delete CV"
                  >
                    <Trash2 className="h-3 w-3" />
                    Del
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Full Preview Modal */}
      <AppModal
        open={Boolean(previewingCv)}
        onClose={() => setPreviewingCv(null)}
        title={previewingCv ? `${previewingCv.title} — Preview` : "CV Preview"}
      >
        {previewingCv ? (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5">
              <span className="text-xs font-semibold text-slate-700">
                Template: {getTemplateLabel(previewingCv.templateKey)}
              </span>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => void handleDownload(previewingCv, "pdf")}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                >
                  <Download className="h-3.5 w-3.5" />
                  PDF
                </button>
                <button
                  type="button"
                  onClick={() => void handleDownload(previewingCv, "docx")}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                >
                  <Download className="h-3.5 w-3.5" />
                  DOCX
                </button>
                <Link
                  href={`/job-seeker/cvs/${previewingCv.id}`}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#0C0671] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#16108E]"
                >
                  <Edit3 className="h-3.5 w-3.5" />
                  Open in Editor
                </Link>
              </div>
            </div>
            <div className="max-h-[70vh] overflow-y-auto rounded-xl bg-[#F6F7FB] p-3 sm:p-5">
              <CvA4Preview
                cvData={previewingCv.cvData}
                templateKey={previewingCv.templateKey}
                targetRole={previewingCv.targetRole}
              />
            </div>
          </div>
        ) : null}
      </AppModal>

      <ConfirmDialog
        open={Boolean(deletingCv)}
        title="Delete CV"
        description={`Are you sure you want to delete "${deletingCv?.title ?? "this CV"}"? This action cannot be undone and will not affect your uploaded resumes.`}
        confirmLabel="Delete CV"
        destructive
        loading={isDeleting}
        onCancel={() => setDeletingCv(null)}
        onConfirm={() => void handleConfirmDelete()}
      />
    </div>
  );
}
