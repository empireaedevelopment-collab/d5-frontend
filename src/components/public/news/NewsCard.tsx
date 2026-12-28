"use client";

import Link from "next/link";
import { useState } from "react";
import NewsMediaViewer from "@/components/public/news/NewsMediaViewer";

import {
  ArrowRight,
  CalendarDays,
  Clock3,
  BrainCircuit,
  GraduationCap,
  UsersRound,
  Newspaper,
  BookOpen,
  Eye,
  Pin,
  Play,
  Share2,
  Check,
} from "lucide-react";

import type { NewsArticle } from "@/types/news";

interface NewsCardProps {
  article: NewsArticle;
}

const categoryStyles: Record<
  string,
  { label: string; icon: typeof Newspaper; color: string }
> = {
  "Healthcare Policy": {
    label: "Healthcare Policy",
    icon: Newspaper,
    color: "bg-brand-mint text-brand-dark-teal",
  },
  "Medical Research": {
    label: "Medical Research",
    icon: BrainCircuit,
    color: "bg-cyan-50 text-cyan-700",
  },
  "Hospital News": {
    label: "Hospital News",
    icon: UsersRound,
    color: "bg-violet-50 text-violet-700",
  },
  "Career Tips": {
    label: "Career Tips",
    icon: GraduationCap,
    color: "bg-blue-50 text-blue-700",
  },
  "General Healthcare News": {
    label: "General Healthcare News",
    icon: BookOpen,
    color: "bg-orange-50 text-orange-700",
  },
  INDUSTRY_UPDATES: {
    label: "Industry Updates",
    icon: Newspaper,
    color: "bg-brand-mint text-brand-dark-teal",
  },
  MEDICAL_INNOVATION: {
    label: "Medical Innovation",
    icon: BrainCircuit,
    color: "bg-cyan-50 text-cyan-700",
  },
  CAREER_GUIDANCE: {
    label: "Career Guidance",
    icon: GraduationCap,
    color: "bg-blue-50 text-blue-700",
  },
  RECRUITMENT_TRENDS: {
    label: "Recruitment Trends",
    icon: UsersRound,
    color: "bg-violet-50 text-violet-700",
  },
  HEALTHCARE_EDUCATION: {
    label: "Healthcare Education",
    icon: BookOpen,
    color: "bg-orange-50 text-orange-700",
  },
};

export default function NewsCard({
  article,
}: NewsCardProps) {
  const category = categoryStyles[article.category] ?? {
    label:
      typeof article.category === "string"
        ? article.category.replaceAll("_", " ")
        : "Healthcare News",
    color: "bg-brand-mint text-brand-dark-teal",
    icon: Clock3,
  };

  const Icon = category.icon;
  const [copied, setCopied] = useState(false);
  const isVideo = (article.mediaType || "").toUpperCase() === "VIDEO" && Boolean(article.videoUrl);

  async function handleShare(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    const url = `${window.location.origin}/news/${article.slug}`;
    try {
      if (navigator.share) {
        await navigator.share({ title: article.title, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore cancel
    }
  }

  const parsedDate = article.publishedAt
    ? new Date(article.publishedAt)
    : null;
  const formattedDate =
    parsedDate && !Number.isNaN(parsedDate.getTime())
      ? new Intl.DateTimeFormat("en-IN", {
          day: "numeric",
          month: "short",
          year: "numeric",
          timeZone: "UTC",
        }).format(parsedDate)
      : "Recently published";

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white transition-all duration-300 hover:-translate-y-1 hover:border-brand-accent hover:shadow-xl hover:shadow-brand-primary/5">

      {/* Article Cover / Carousel / Video */}

      <div
        className={`relative flex h-52 items-center justify-center overflow-hidden ${category.color}`}
      >
        <NewsMediaViewer
          title={article.title}
          mediaType={article.mediaType}
          coverImage={article.coverImage}
          mediaItems={article.mediaItems}
          videoUrl={article.videoUrl}
          videoThumbnailUrl={article.videoThumbnailUrl}
          videoDurationSeconds={article.videoDurationSeconds}
          variant="card"
          fallback={<Icon size={72} strokeWidth={1.2} />}
        />

        {/* Category */}

        <span className="pointer-events-none absolute left-4 top-4 rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-brand-dark shadow-sm">
          {category.label}
        </span>

        {article.isPinned && (
          <span className="pointer-events-none absolute right-4 top-4 inline-flex items-center gap-1 rounded-lg bg-amber-100 px-2.5 py-1 text-[11px] font-semibold text-amber-900 shadow-sm">
            <Pin size={12} />
            Pinned
          </span>
        )}
      </div>

      {/* Article Content */}

      <div className="flex flex-1 flex-col p-6">

        {/* Date and Reading Time */}

        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-500">

          <div className="flex items-center gap-1.5">

            <CalendarDays size={15} />

            {formattedDate}

          </div>

          <div className="flex items-center gap-1.5">

            <Clock3 size={15} />

            {article.readingTime} min read

          </div>

          {typeof article.viewCount === "number" && (
            <div className="flex items-center gap-1">
              <Eye size={14} />
              {article.viewCount} views
            </div>
          )}

        </div>

        {/* Article Title */}

        <h3 className="mt-4">

          <Link
            href={`/news/${article.slug}`}
            className="line-clamp-2 text-xl font-bold leading-snug text-brand-dark transition-colors hover:text-brand-primary"
          >

            {article.title}

          </Link>

        </h3>

        {/* Article Summary */}

        <p className="mt-3 line-clamp-3 text-sm leading-7 text-slate-500">

          {article.excerpt}

        </p>

        {/* Author */}

        <div className="mt-5 flex items-center gap-2.5">

          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-ice-blue text-brand-deep-sky">

            <Newspaper size={16} />

          </div>

          <div className="min-w-0">
            <p className="truncate text-xs font-medium text-slate-600">
              {article.author}
            </p>
            {article.authorDesignation && (
              <p className="truncate text-[11px] text-slate-400">
                {article.authorDesignation}
              </p>
            )}
          </div>

        </div>

        {/* Read Article / Watch Video + Share */}

        <div className="mt-auto pt-6">
          <div className="flex items-center justify-between border-t border-slate-100 pt-4">
            <Link
              href={`/news/${article.slug}`}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-primary transition-colors hover:text-brand-secondary"
            >
              {isVideo ? (
                <>
                  <Play size={15} />
                  Watch Video
                </>
              ) : (
                <>
                  Read More
                  <ArrowRight
                    size={17}
                    className="transition-transform duration-300 group-hover:translate-x-1"
                  />
                </>
              )}
            </Link>

            <button
              type="button"
              onClick={handleShare}
              className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium text-slate-500 transition-colors hover:bg-slate-100 hover:text-brand-dark"
            >
              {copied ? <Check size={14} className="text-brand-secondary" /> : <Share2 size={14} />}
              {copied ? "Copied" : "Share"}
            </button>
          </div>
        </div>

      </div>

    </article>
  );
}