"use client";

import { AlertCircle, Download, FileText, Loader2 } from "lucide-react";
import AppModal from "@/components/ui/modal";

interface PrivateDocumentPreviewModalProps {
  title: string;
  subtitle: string;
  previewUrl: string | null;
  mimeType: string;
  loading: boolean;
  error: string;
  downloading?: boolean;
  onDownload: () => void;
  onClose: () => void;
}

export function PrivateDocumentPreviewModal({
  title,
  subtitle,
  previewUrl,
  mimeType,
  loading,
  error,
  downloading = false,
  onDownload,
  onClose,
}: PrivateDocumentPreviewModalProps) {
  return (
    <AppModal
      open={true}
      onClose={onClose}
      title={title}
      subtitle={subtitle}
      icon={<FileText size={19} />}
      maxWidthClass="max-w-4xl"
      ariaLabel={`Preview ${title}`}
      headerActions={
        <button
          type="button"
          disabled={loading || downloading}
          onClick={onDownload}
          className="inline-flex items-center gap-1.5 rounded-xl border border-brand-soft-sky bg-brand-ice-blue px-3 py-1.5 text-xs font-semibold text-brand-primary transition-colors hover:bg-brand-pale-blue disabled:opacity-50"
        >
          <Download size={14} />
          Download
        </button>
      }
    >
      <div className="rounded-xl bg-brand-background p-3 sm:p-4">
        {loading ? (
          <div className="flex h-64 flex-col items-center justify-center gap-2 text-sm text-brand-muted">
            <Loader2 size={24} className="animate-spin text-brand-secondary" />
            <span>Loading secure document...</span>
          </div>
        ) : error ? (
          <div className="mx-auto max-w-lg rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
            <div className="flex items-start gap-2.5">
              <AlertCircle size={18} className="mt-0.5 shrink-0" />
              <div>
                <p className="font-semibold">Document Unavailable</p>
                <p className="mt-1">{error}</p>
              </div>
            </div>
          </div>
        ) : previewUrl && mimeType.startsWith("image/") ? (
          <div className="flex justify-center">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={previewUrl}
              alt={title}
              className="max-h-[68vh] w-auto rounded-lg border border-brand-border bg-white object-contain"
            />
          </div>
        ) : previewUrl && mimeType === "application/pdf" ? (
          <iframe
            src={previewUrl}
            title={title}
            className="h-[68vh] w-full rounded-lg border border-brand-border bg-white"
          />
        ) : previewUrl ? (
          <div className="rounded-xl border border-brand-border bg-white p-6 text-center text-sm text-brand-muted">
            Inline preview is unavailable for this file type ({mimeType || "unknown"}). Use Download above to inspect it.
          </div>
        ) : null}
      </div>
    </AppModal>
  );
}
