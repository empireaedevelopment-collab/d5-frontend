
"use client";

import {
  useRef,
  useState,
  useEffect,
  type FormEvent,
} from "react";

import {
  FileText,
  UploadCloud,
  FolderOpen,
  Star,
  HardDrive,
  X,
  CheckCircle2,
  Loader2,
  ShieldCheck,
  Download,
  ExternalLink,
} from "lucide-react";

import { ApiError } from "@/lib/api";
import { resumeService } from "@/services/resumeService";
import { notify } from "@/lib/notify";
import AppModal from "@/components/ui/modal";
import ConfirmDialog from "@/components/common/ConfirmDialog";

import {
  MAX_RESUMES,
  formatFileSize,
  type Resume,
} from "@/types/resume";

import ResumeCard from "./ResumeCard";

export default function ResumeManager() {
  const [resumes, setResumes] = useState<Resume[]>([]);
  const [loadingResumes, setLoadingResumes] = useState(true);

  async function loadResumes() {
    try {
      setLoadingResumes(true);
      const res = await resumeService.getResumes();
      setResumes(res.data);
    } catch (err) {
      notify.error(
        "Unable to load resumes",
        err instanceof Error ? err.message : "Please try again."
      );
    } finally {
      setLoadingResumes(false);
    }
  }

  useEffect(() => {
    const id = window.setTimeout(() => void loadResumes(), 0);
    return () => window.clearTimeout(id);
  }, []);

  const defaultResume =
    resumes.find((item) => item.isDefault) || resumes[0];

  const fileInputRef = useRef<HTMLInputElement>(null);
  const reuploadInputRef = useRef<HTMLInputElement>(null);
  const uploadingRef = useRef(false);
  const previewBlobUrlRef = useRef<string | null>(null);

  const [reuploadTarget, setReuploadTarget] = useState<Resume | null>(null);
  const [busyByResumeId, setBusyByResumeId] = useState<
    Record<
      string,
      "preview" | "download" | "reupload" | "regenerate" | "retry" | null
    >
  >({});
  const [previewState, setPreviewState] = useState<{
    resume: Resume;
    blobUrl: string;
  } | null>(null);

  useEffect(() => {
    return () => {
      if (previewBlobUrlRef.current) {
        URL.revokeObjectURL(previewBlobUrlRef.current);
        previewBlobUrlRef.current = null;
      }
    };
  }, []);

  const [selectedFile, setSelectedFile] =
    useState<File | null>(null);

  const [resumeName, setResumeName] = useState("");
  const [uploading, setUploading] = useState(false);
  const [dragging, setDragging] = useState(false);

  const [dialogError, setDialogError] = useState("");

  const [selectedResume, setSelectedResume] =
    useState<Resume | null>(null);

  const [dialogMode, setDialogMode] = useState<
    "RENAME" | "DELETE" | null
  >(null);

  const [newName, setNewName] = useState("");
  const [processingDialog, setProcessingDialog] = useState(false);

  const totalSize = resumes.reduce(
    (total, resume) => total + resume.fileSize,
    0
  );

  function handleFileSelection(file?: File) {
    if (!file || uploadingRef.current) return;

    setSelectedFile(null);
    setResumeName("");

    if (
      file.type !== "application/pdf" ||
      !file.name.toLowerCase().endsWith(".pdf")
    ) {
      notify.error("Invalid file format", "Please select a PDF file.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      notify.error("File too large", "File size must not exceed 5 MB.");
      return;
    }

    if (file.size === 0) {
      notify.error("Empty file", "The selected file is empty.");
      return;
    }

    if (resumes.length >= MAX_RESUMES) {
      notify.warning(
        "Resume limit reached",
        `You can upload up to ${MAX_RESUMES} resumes. Delete one to upload a new file.`
      );
      return;
    }

    setSelectedFile(file);

    setResumeName(
      file.name.replace(/\.pdf$/i, "").slice(0, 100)
    );
  }

  async function handleUpload(event: FormEvent) {
    event.preventDefault();

    if (!selectedFile || uploadingRef.current) return;

    uploadingRef.current = true;

    try {
      setUploading(true);

      await resumeService.uploadResume(selectedFile, resumeName);
      await loadResumes();

      notify.success("Resume uploaded", "Your resume is ready to attach to applications.");

      setSelectedFile(null);
      setResumeName("");

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    } catch (err) {
      notify.error(
        "Upload failed",
        err instanceof Error ? err.message : "Unable to upload resume."
      );
    } finally {
      uploadingRef.current = false;
      setUploading(false);
    }
  }

  function openRenameDialog(resume: Resume) {
    setSelectedResume(resume);
    setNewName(resume.name);
    setDialogError("");
    setDialogMode("RENAME");
  }

  function openDeleteDialog(resume: Resume) {
    setSelectedResume(resume);
    setDialogError("");
    setDialogMode("DELETE");
  }

  function closeDialog() {
    setDialogMode(null);
    setSelectedResume(null);
    setNewName("");
    setDialogError("");
  }

  async function handleRename(event: FormEvent) {
    event.preventDefault();

    if (!selectedResume) return;

    setProcessingDialog(true);
    try {
      await resumeService.updateResume(selectedResume.id, {
        name: newName,
      });
      await loadResumes();

      notify.success("Resume renamed", `Updated name to "${newName.trim()}".`);

      closeDialog();
    } catch (err) {
      setDialogError(
        err instanceof Error
          ? err.message
          : "Unable to rename resume."
      );
    } finally {
      setProcessingDialog(false);
    }
  }

  async function handleDelete() {
    if (!selectedResume) return;

    setProcessingDialog(true);
    try {
      await resumeService.deleteResume(selectedResume.id);
      await loadResumes();

      notify.success("Resume deleted", `"${selectedResume.name}" has been removed.`);

      closeDialog();
    } catch (err) {
      notify.error(
        "Delete failed",
        err instanceof Error ? err.message : "Unable to delete resume."
      );
    } finally {
      setProcessingDialog(false);
    }
  }

  async function handleSetDefault(resumeId: string) {
    try {
      await resumeService.setDefaultResume(resumeId);
      await loadResumes();

      notify.success("Default resume updated", "This resume will be pre-selected when applying.");
    } catch (err) {
      notify.error(
        "Update failed",
        err instanceof Error ? err.message : "Unable to set default resume."
      );
    }
  }

  function closePreviewModal() {
    if (previewBlobUrlRef.current) {
      URL.revokeObjectURL(previewBlobUrlRef.current);
      previewBlobUrlRef.current = null;
    }
    setPreviewState(null);
  }

  function setResumeBusy(
    resumeId: string,
    action: "preview" | "download" | "reupload" | "regenerate" | "retry" | null
  ) {
    setBusyByResumeId((prev) => ({ ...prev, [resumeId]: action }));
  }

  async function handleDownload(resume: Resume, preview = false) {
    setResumeBusy(resume.id, preview ? "preview" : "download");
    try {
      const rawBlob = await resumeService.downloadResume(resume.id, preview);
      const pdfBlob =
        rawBlob.type === "application/pdf"
          ? rawBlob
          : new Blob([rawBlob], { type: "application/pdf" });
      const url = URL.createObjectURL(pdfBlob);

      if (preview) {
        if (previewBlobUrlRef.current) {
          URL.revokeObjectURL(previewBlobUrlRef.current);
        }
        previewBlobUrlRef.current = url;
        setPreviewState({ resume, blobUrl: url });
      } else {
        const anchor = document.createElement("a");
        anchor.href = url;
        anchor.download = resume.fileName || `${resume.name}.pdf`;
        document.body.appendChild(anchor);
        anchor.click();
        anchor.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
      }
    } catch (err) {
      if (err instanceof ApiError && err.status === 404) {
        setResumes((prev) =>
          prev.map((item) =>
            item.id === resume.id
              ? { ...item, fileAvailable: false, availabilityStatus: "MISSING" }
              : item
          )
        );
        notify.error(
          "File unavailable",
          "Requested file is not available on the server. Please re-upload or regenerate it."
        );
      } else if (
        err instanceof ApiError &&
        (err.status === 502 || err.status === 503 || err.status === 0)
      ) {
        setResumes((prev) =>
          prev.map((item) =>
            item.id === resume.id
              ? { ...item, availabilityStatus: "TEMPORARY_ERROR" }
              : item
          )
        );
        notify.error(
          "Storage temporarily unavailable",
          err.message || "Unable to access file right now.",
          {
            action: {
              label: "Retry",
              onClick: () => void handleDownload(resume, preview),
            },
          }
        );
      } else {
        notify.error(
          "Unable to access file",
          err instanceof Error ? err.message : "Unable to access resume file."
        );
      }
    } finally {
      setResumeBusy(resume.id, null);
    }
  }

  function triggerReupload(resume: Resume) {
    setReuploadTarget(resume);
    reuploadInputRef.current?.click();
  }

  async function handleReuploadFileSelected(file?: File) {
    const target = reuploadTarget;
    setReuploadTarget(null);
    if (!target || !file) return;

    if (
      file.type !== "application/pdf" ||
      !file.name.toLowerCase().endsWith(".pdf")
    ) {
      notify.error("Invalid file format", "Please select a PDF file.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      notify.error("File too large", "File size must not exceed 5 MB.");
      return;
    }

    if (file.size === 0) {
      notify.error("Empty file", "The selected file is empty.");
      return;
    }

    setResumeBusy(target.id, "reupload");
    try {
      const res = await resumeService.reuploadResume(target.id, file);
      setResumes((prev) =>
        prev.map((item) => (item.id === target.id ? res.data : item))
      );
      notify.success(
        "Resume restored",
        `"${target.name}" has been re-uploaded and is now available.`
      );
    } catch (err) {
      notify.error(
        "Re-upload failed",
        err instanceof Error ? err.message : "Unable to re-upload resume."
      );
    } finally {
      setResumeBusy(target.id, null);
    }
  }

  async function handleRegenerate(resume: Resume) {
    setResumeBusy(resume.id, "regenerate");
    try {
      const res = await resumeService.regenerateResume(resume.id);
      setResumes((prev) =>
        prev.map((item) => (item.id === resume.id ? res.data : item))
      );
      notify.success(
        "Resume regenerated",
        `"${resume.name}" PDF has been regenerated from your saved CV.`
      );
    } catch (err) {
      notify.error(
        "Regeneration failed",
        err instanceof Error ? err.message : "Unable to regenerate resume PDF."
      );
    } finally {
      setResumeBusy(resume.id, null);
    }
  }

  async function handleRetryAvailability(resume: Resume) {
    setResumeBusy(resume.id, "retry");
    try {
      const res = await resumeService.getResumeDetails(resume.id);
      setResumes((prev) =>
        prev.map((item) => (item.id === resume.id ? res.data : item))
      );
      if (res.data.availabilityStatus === "AVAILABLE") {
        notify.success("File available", `"${resume.name}" is ready.`);
      } else if (res.data.availabilityStatus === "TEMPORARY_ERROR") {
        notify.warning(
          "Still temporarily unavailable",
          "Storage did not respond yet. Please try again shortly."
        );
      }
    } catch (err) {
      notify.error(
        "Check failed",
        err instanceof Error ? err.message : "Unable to check availability."
      );
    } finally {
      setResumeBusy(resume.id, null);
    }
  }

  const stats = [
    {
      label: "Uploaded Resumes",
      value: `${resumes.length}/${MAX_RESUMES}`,
      icon: FolderOpen,
      color: "bg-brand-ice-blue text-brand-deep-sky",
    },
    {
      label: "Default Resume",
      value: defaultResume?.name || "Not selected",
      icon: Star,
      color: "bg-amber-50 text-amber-700",
    },
    {
      label: "Total File Size",
      value: formatFileSize(totalSize),
      icon: HardDrive,
      color: "bg-brand-mint text-brand-dark-teal",
    },
  ];

  return (
    <div className="space-y-6">

      {/* Compact Page Heading */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-brand-primary sm:text-3xl">
            My Resume
          </h1>
          <p className="mt-1 text-sm text-brand-muted">
            Upload, organize, and set your default PDF resume for job applications.
          </p>
        </div>

        <span className="inline-flex items-center gap-2 rounded-full border border-brand-soft-sky bg-brand-ice-blue px-3.5 py-1.5 text-xs font-semibold text-brand-deep-sky">
          <ShieldCheck size={15} className="text-brand-secondary" />
          Private until attached to an application
        </span>
      </div>

      {/* Statistics */}

      <section className="grid gap-4 sm:grid-cols-3">

        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.label}
              className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5"
            >
              <div
                className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${stat.color}`}
              >
                <Icon size={23} />
              </div>

              <div className="min-w-0">

                <p className="text-xs font-medium text-slate-500">
                  {stat.label}
                </p>

                <p
                  title={stat.value}
                  className="mt-2 truncate text-lg font-semibold text-brand-dark"
                >
                  {stat.value}
                </p>

              </div>
            </div>
          );
        })}

      </section>

      {/* Upload Section */}

      <section className="rounded-2xl border border-slate-200 bg-white p-6">

        <h2 className="text-xl font-semibold text-brand-dark">
          Upload New Resume
        </h2>

        <p className="mt-2 text-xs leading-6 text-slate-500">
          Upload a PDF resume to use when applying for
          healthcare jobs.
        </p>

        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf,application/pdf"
          className="hidden"
          disabled={uploading}
          onChange={(event) => {
            handleFileSelection(event.target.files?.[0]);
            event.target.value = "";
          }}
        />

        {resumes.length >= MAX_RESUMES ? (
          <div className="mt-5 rounded-xl bg-amber-50 p-5 text-sm text-amber-700">
            You have reached the maximum of {MAX_RESUMES}
            {" "}resumes. Delete an existing resume to
            upload another.
          </div>
        ) : (
          <form onSubmit={handleUpload} className="mt-5">

            {!selectedFile ? (
              <div
                onDragOver={(event) => {
                  event.preventDefault();
                  setDragging(true);
                }}
                onDragLeave={() => setDragging(false)}
                onDrop={(event) => {
                  event.preventDefault();
                  setDragging(false);

                  handleFileSelection(
                    event.dataTransfer.files[0]
                  );
                }}
                className={`rounded-2xl border-2 border-dashed px-6 py-12 text-center transition-colors ${
                  dragging
                    ? "border-emerald-500 bg-emerald-50"
                    : "border-slate-200 bg-slate-50"
                }`}
              >

                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-100 text-brand-secondary">
                  <UploadCloud size={32} />
                </div>

                <h3 className="mt-5 font-semibold text-brand-dark">
                  Drag and drop your resume here
                </h3>

                <p className="mt-2 text-sm text-slate-500">
                  or browse files from your device
                </p>

                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="mt-5 rounded-xl bg-brand-primary px-6 py-3 text-sm font-semibold text-white"
                >
                  Browse Files
                </button>

                <p className="mt-4 text-xs text-slate-400">
                  PDF only · Maximum file size: 5 MB
                </p>

              </div>
            ) : (
              <div className="space-y-5 rounded-xl border border-emerald-200 bg-emerald-50/40 p-5">

                <div className="flex items-center gap-4">

                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-600">
                    <FileText size={25} />
                  </div>

                  <div className="min-w-0 flex-1">

                    <p className="truncate text-sm font-semibold text-brand-dark">
                      {selectedFile.name}
                    </p>

                    <p className="mt-1 text-xs text-slate-500">
                      {formatFileSize(selectedFile.size)}
                    </p>

                  </div>

                  <button
                    type="button"
                    disabled={uploading}
                    aria-label="Remove selected file"
                    onClick={() => {
                      setSelectedFile(null);
                      setResumeName("");
                    }}
                    className="rounded-lg p-2 text-slate-500"
                  >
                    <X size={20} />
                  </button>

                </div>

                <div>
                  <label
                    htmlFor="resume-name"
                    className="text-sm font-medium text-brand-dark"
                  >
                    Resume Name
                  </label>

                  <input
                    id="resume-name"
                    value={resumeName}
                    required
                    maxLength={100}
                    disabled={uploading}
                    onChange={(event) =>
                      setResumeName(event.target.value)
                    }
                    placeholder="Example: Nursing Resume"
                    className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-emerald-500"
                  />
                </div>

                <button
                  type="submit"
                  disabled={uploading || !resumeName.trim()}
                  className="inline-flex items-center gap-2 rounded-xl bg-brand-primary px-6 py-3 text-sm font-semibold text-white disabled:opacity-50"
                >
                  {uploading ? (
                    <Loader2
                      size={18}
                      className="animate-spin"
                    />
                  ) : (
                    <UploadCloud size={18} />
                  )}

                  {uploading
                    ? "Uploading..."
                    : "Upload Resume"}
                </button>

              </div>
            )}

          </form>
        )}

      </section>

      {/* Uploaded Resumes */}

      <section>

        <div className="mb-5 flex items-center justify-between">

          <h2 className="text-xl font-semibold text-brand-dark">
            Your Resumes
          </h2>

          <span className="text-xs text-slate-500">
            {resumes.length} uploaded
          </span>

        </div>

        {loadingResumes ? (
          <div className="flex items-center justify-center rounded-2xl border border-slate-200 bg-white py-14 text-sm text-slate-500">
            <Loader2 size={20} className="mr-2 animate-spin text-brand-secondary" />
            Loading your resumes...
          </div>
        ) : resumes.length > 0 ? (
          <div className="grid gap-5 md:grid-cols-2 2xl:grid-cols-3">

            {resumes.map((resume) => (
              <ResumeCard
                key={resume.id}
                resume={resume}
                busyAction={busyByResumeId[resume.id] ?? null}
                onRename={openRenameDialog}
                onDelete={openDeleteDialog}
                onSetDefault={handleSetDefault}
                onDownload={handleDownload}
                onReupload={triggerReupload}
                onRegenerate={handleRegenerate}
                onRetryAvailability={handleRetryAvailability}
              />
            ))}

          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-slate-200 bg-white px-6 py-14 text-center">

            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-emerald-50 text-brand-secondary">
              <FolderOpen size={37} strokeWidth={1.5} />
            </div>

            <h3 className="mt-5 text-xl font-semibold text-brand-dark">
              No resumes uploaded yet
            </h3>

            <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-slate-500">
              Upload your first resume to prepare for
              your next healthcare job application.
            </p>

            <button
              type="button"
              disabled={uploading}
              onClick={() => fileInputRef.current?.click()}
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-brand-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-secondary disabled:opacity-50"
            >
              <UploadCloud size={18} />
              Upload First Resume
            </button>

          </div>
        )}

      </section>

      {/* Resume Tips */}

      <section className="rounded-2xl border border-slate-200 bg-white p-6">

        <div className="flex items-center gap-3">

          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-brand-secondary">
            <ShieldCheck size={23} />
          </div>

          <h2 className="font-semibold text-brand-dark">
            Resume Best Practices
          </h2>

        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">

          {[
            "Keep your contact information updated.",
            "Highlight relevant healthcare qualifications.",
            "Include professional registrations and certifications.",
            "Avoid including unnecessary sensitive personal information.",
            "Tailor your resume to the role you are applying for.",
            "Set your most recent resume as the default.",
          ].map((tip) => (
            <div
              key={tip}
              className="flex items-start gap-3 text-sm leading-6 text-slate-600"
            >
              <CheckCircle2
                size={17}
                className="mt-1 shrink-0 text-brand-secondary"
              />

              {tip}
            </div>
          ))}

        </div>

      </section>

      {/* Hidden Re-upload Input */}
      <input
        ref={reuploadInputRef}
        type="file"
        accept=".pdf,application/pdf"
        className="hidden"
        onChange={(event) => {
          void handleReuploadFileSelected(event.target.files?.[0]);
          event.target.value = "";
        }}
      />

      {/* Responsive PDF Preview Modal */}
      <AppModal
        open={Boolean(previewState)}
        onClose={closePreviewModal}
        title={previewState?.resume.name ?? "Resume Preview"}
        subtitle={previewState?.resume.fileName}
        icon={<FileText size={19} />}
        maxWidthClass="max-w-4xl"
      >
        {previewState && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs text-slate-500">
                PDF · {formatFileSize(previewState.resume.fileSize)}
              </span>
              <div className="flex flex-wrap items-center gap-2">
                <a
                  href={previewState.blobUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <ExternalLink size={14} />
                  Open in Tab
                </a>
                <a
                  href={previewState.blobUrl}
                  download={
                    previewState.resume.fileName ||
                    `${previewState.resume.name}.pdf`
                  }
                  className="inline-flex items-center gap-1.5 rounded-xl bg-brand-primary px-3.5 py-2 text-xs font-semibold text-white hover:bg-brand-secondary"
                >
                  <Download size={14} />
                  Download PDF
                </a>
              </div>
            </div>

            <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-100">
              <iframe
                src={previewState.blobUrl}
                title={`Preview of ${previewState.resume.name}`}
                className="h-[65vh] w-full sm:h-[72vh]"
              />
            </div>
          </div>
        )}
      </AppModal>

      {/* Rename Modal */}
      <AppModal
        open={dialogMode === "RENAME" && Boolean(selectedResume)}
        onClose={closeDialog}
        title="Rename Resume"
        subtitle={selectedResume?.fileName}
        icon={<FileText size={19} />}
        maxWidthClass="max-w-md"
      >
        <form id="rename-resume-form" onSubmit={handleRename}>
          <label
            htmlFor="new-resume-name"
            className="text-sm font-semibold text-brand-dark"
          >
            Resume Name
          </label>
          <input
            id="new-resume-name"
            value={newName}
            required
            maxLength={100}
            onChange={(event) => setNewName(event.target.value)}
            className="mt-2 w-full rounded-xl border border-brand-border px-4 py-3 text-sm outline-none focus:border-brand-accent focus:ring-2 focus:ring-brand-soft-sky"
          />
          {dialogError && (
            <p role="alert" className="mt-3 text-xs font-medium text-red-600">
              {dialogError}
            </p>
          )}
          <div className="mt-6 flex justify-end gap-2.5">
            <button
              type="button"
              onClick={closeDialog}
              className="rounded-xl border border-brand-border px-4 py-2.5 text-sm font-semibold text-brand-dark hover:bg-brand-background"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={processingDialog}
              className="rounded-xl bg-brand-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-indigo disabled:opacity-60"
            >
              {processingDialog ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </form>
      </AppModal>

      {/* Delete Confirmation */}
      <ConfirmDialog
        open={dialogMode === "DELETE" && Boolean(selectedResume)}
        title="Delete Resume?"
        description={
          selectedResume
            ? selectedResume.isDefault
              ? `Are you sure you want to delete "${selectedResume.name}"? This is your default resume — another available resume will become default.`
              : `Are you sure you want to delete "${selectedResume.name}"? This action cannot be undone.`
            : ""
        }
        confirmLabel="Delete Resume"
        destructive
        loading={processingDialog}
        onConfirm={() => void handleDelete()}
        onCancel={closeDialog}
      />

    </div>
  );
}
