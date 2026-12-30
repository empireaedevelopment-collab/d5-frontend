"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Briefcase,
  Copy,
  Edit3,
  FileCheck2,
  FileText,
  Info,
  LayoutTemplate,
  Loader2,
  Plus,
  RefreshCw,
  Trash2,
} from "lucide-react";

import ConfirmDialog from "@/components/common/ConfirmDialog";
import { ApiError } from "@/lib/api";
import { notify } from "@/lib/notify";
import { cvService } from "@/services/cvService";
import {
  CV_TEMPLATE_OPTIONS,
  type CvUsageMeta,
  type GeneratedCv,
} from "@/types/cv";

function getTemplateLabel(key: GeneratedCv["templateKey"]): string {
  return (
    CV_TEMPLATE_OPTIONS.find((t) => t.key === key)?.name ?? "ATS Classic"
  );
}

export default function MyCvsView() {
  const router = useRouter();
  const [cvs, setCvs] = useState<GeneratedCv[]>([]);
  const [meta, setMeta] = useState<CvUsageMeta | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [duplicatingId, setDuplicatingId] = useState<string | null>(null);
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
      const msg =
        err instanceof ApiError
          ? err.message
          : "Unable to load your CVs. Please try again.";
      setError(msg);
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
        const msg =
          err instanceof ApiError
            ? err.message
            : "Unable to load your CVs. Please try again.";
        setError(msg);
      } finally {
        if (active) setLoading(false);
      }
    }
    void init();
    return () => {
      active = false;
    };
  }, []);

  async function handleDuplicate(cv: GeneratedCv) {
    if (duplicatingId) return;
    setDuplicatingId(cv.id);
    try {
      const res = await cvService.duplicateCv(cv.id);
      notify.success("CV duplicated successfully.");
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

  async function handleConfirmDelete() {
    if (!deletingCv || isDeleting) return;
    setIsDeleting(true);
    try {
      await cvService.deleteCv(deletingCv.id);
      notify.success("CV deleted successfully.");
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
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full bg-[#E0F2FE] px-3 py-1 text-xs font-semibold text-[#0C0671]">
            <FileCheck2 className="h-3.5 w-3.5 text-[#0284C7]" />
            ATS-Friendly CV Builder
          </div>
          <h1 className="mt-2 text-2xl font-bold text-[#0C0671]">My CVs</h1>
          <p className="mt-1 text-sm text-slate-600">
            Create, tailor, and edit clean single-column ATS-friendly CVs separate from your uploaded resumes.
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
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-white transition ${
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

      {/* Usage & Feature Availability Banner */}
      {meta ? (
        <div className="grid gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Saved CVs
            </p>
            <p className="mt-1 text-xl font-bold text-[#0C0671]">
              {meta.savedCount} / {meta.maxSaved}
            </p>
            <p className="mt-0.5 text-xs text-slate-500">
              {maxReached
                ? "Limit reached — delete a CV to add another"
                : `${meta.maxSaved - meta.savedCount} slots available`}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              AI Generations Today
            </p>
            <p className="mt-1 text-xl font-bold text-[#0C0671]">
              {meta.usedToday} / {meta.dailyUserLimit}
            </p>
            <p className="mt-0.5 text-xs text-slate-500">
              {meta.remainingToday} remaining today
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              AI Assistant Status
            </p>
            <p className="mt-1 flex items-center gap-1.5 text-sm font-bold text-slate-900">
              <span
                className={`h-2.5 w-2.5 rounded-full ${
                  meta.aiEnabled ? "bg-emerald-500" : "bg-amber-500"
                }`}
              />
              {meta.aiEnabled ? "AI Generation Active" : "Manual Mode Active"}
            </p>
            <p className="mt-0.5 text-xs text-slate-500">
              {meta.aiEnabled
                ? "Section-level & job-tailored AI writing enabled"
                : "AI generation is currently disabled; manual editing is fully available"}
            </p>
          </div>
        </div>
      ) : null}

      {meta && !meta.aiEnabled ? (
        <div className="flex items-start gap-3 rounded-xl border border-sky-200 bg-[#F0F9FF] p-4 text-sm text-slate-700">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#0284C7]" />
          <p>
            AI CV generation is currently disabled while safety checks are finalized. You can still import your profile, select ATS templates, edit all CV sections manually, and save up to {meta.maxSaved} CVs.
          </p>
        </div>
      ) : null}

      {/* Content */}
      {loading ? (
        <div className="grid gap-4 md:grid-cols-2">
          {[1, 2].map((i) => (
            <div
              key={i}
              className="h-44 animate-pulse rounded-2xl border border-slate-200 bg-white p-5"
            >
              <div className="h-5 w-1/2 rounded bg-slate-200" />
              <div className="mt-3 h-4 w-1/3 rounded bg-slate-100" />
              <div className="mt-8 h-9 w-full rounded bg-slate-100" />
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
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#E0F2FE] text-[#0C0671]">
            <FileText className="h-6 w-6" />
          </div>
          <h2 className="mt-4 text-lg font-bold text-[#0C0671]">
            No CVs created yet
          </h2>
          <p className="mx-auto mt-1 max-w-md text-sm text-slate-600">
            Import your existing Job Seeker profile to build an ATS-friendly single-column CV in seconds, or tailor one for a specific vacancy.
          </p>
          <Link
            href="/job-seeker/cvs/new"
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#0C0671] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#16108E]"
          >
            <Plus className="h-4 w-4" />
            Create Your First CV
          </Link>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {cvs.map((cv) => (
            <div
              key={cv.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition hover:border-[#50C4FA]"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="text-base font-bold text-[#0C0671]">
                      {cv.title}
                    </h3>
                    <p className="mt-0.5 text-xs text-slate-500">
                      Updated {new Date(cv.updatedAt).toLocaleDateString()} • v{cv.version}
                    </p>
                  </div>
                  <span className="shrink-0 rounded-full bg-[#E0F2FE] px-2.5 py-1 text-xs font-semibold text-[#0C0671]">
                    {getTemplateLabel(cv.templateKey)}
                  </span>
                </div>

                {cv.targetJob ? (
                  <div className="mt-3 flex items-center gap-2 rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-700">
                    <Briefcase className="h-3.5 w-3.5 shrink-0 text-[#06B59A]" />
                    <span className="truncate">
                      Tailored for: <strong>{cv.targetJob.title}</strong> ({cv.targetJob.employer.organizationName})
                    </span>
                  </div>
                ) : cv.targetRole ? (
                  <div className="mt-3 flex items-center gap-2 rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-700">
                    <Briefcase className="h-3.5 w-3.5 shrink-0 text-[#0284C7]" />
                    <span className="truncate">Target Role: {cv.targetRole}</span>
                  </div>
                ) : null}
              </div>

              <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-4">
                <Link
                  href={`/job-seeker/cvs/${cv.id}`}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#0C0671] px-3 py-2 text-xs font-semibold text-white transition hover:bg-[#16108E]"
                >
                  <Edit3 className="h-3.5 w-3.5" />
                  Edit & Preview
                </Link>

                <button
                  type="button"
                  disabled={maxReached || duplicatingId === cv.id}
                  onClick={() => void handleDuplicate(cv)}
                  title={
                    maxReached
                      ? `Maximum of ${meta?.maxSaved ?? 5} CVs reached`
                      : "Duplicate CV"
                  }
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {duplicatingId === cv.id ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                  Duplicate
                </button>

                <button
                  type="button"
                  onClick={() => setDeletingCv(cv)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-white px-3 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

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
