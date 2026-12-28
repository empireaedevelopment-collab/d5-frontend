"use client";

import { useState } from "react";
import { Share2, Link2, Check } from "lucide-react";
import { notify } from "@/lib/notify";

interface ShareArticleProps {
  title: string;
}

export default function ShareArticle({ title }: ShareArticleProps) {
  const [copied, setCopied] = useState(false);

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      notify.info("Article link copied", "Share this article with your network.");
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      notify.error("Copy failed", "Please copy the URL from your browser.");
    }
  }

  async function shareArticle() {
    try {
      if (navigator.share) {
        await navigator.share({
          title,
          url: window.location.href,
        });
      } else {
        await copyLink();
      }
    } catch (error) {
      if (error instanceof Error && error.name === "AbortError") {
        return;
      }
      notify.error("Share failed", "Unable to share this article right now.");
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      <button
        type="button"
        onClick={shareArticle}
        className="inline-flex items-center gap-2 rounded-full bg-brand-primary px-5 py-3 text-sm font-semibold text-white hover:bg-brand-secondary"
      >
        <Share2 size={17} />
        Share Article
      </button>

      <button
        type="button"
        onClick={copyLink}
        className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-5 py-3 text-sm font-medium text-slate-600 hover:bg-brand-ice-blue"
      >
        {copied ? <Check size={17} /> : <Link2 size={17} />}
        {copied ? "Copied" : "Copy Link"}
      </button>
    </div>
  );
}
