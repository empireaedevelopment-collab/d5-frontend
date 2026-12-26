"use client";

import { useRef, useState, type ReactNode } from "react";
import { ChevronLeft, ChevronRight, Play, X } from "lucide-react";
import SafeImage from "@/components/common/SafeImage";
import type { NewsMediaItem, NewsMediaType } from "@/types/news";

interface NewsMediaViewerProps {
  title: string;
  mediaType?: NewsMediaType | string | null;
  coverImage?: string | null;
  mediaItems?: NewsMediaItem[] | null;
  videoUrl?: string | null;
  videoThumbnailUrl?: string | null;
  videoDurationSeconds?: number | null;
  variant?: "card" | "detail";
  fallback?: ReactNode;
  className?: string;
  onVideoModalChange?: (open: boolean) => void;
}

function formatDuration(seconds?: number | null): string | null {
  if (!seconds || seconds <= 0) return null;
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

export default function NewsMediaViewer({
  title,
  mediaType = "IMAGE",
  coverImage,
  mediaItems,
  videoUrl,
  videoThumbnailUrl,
  videoDurationSeconds,
  variant = "card",
  fallback,
  className = "",
}: NewsMediaViewerProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [videoOpen, setVideoOpen] = useState(false);
  const touchStartX = useRef<number | null>(null);

  const normalizedType = (mediaType || "IMAGE").toUpperCase();
  const slides =
    normalizedType === "CAROUSEL" && Array.isArray(mediaItems) && mediaItems.length > 0
      ? [...mediaItems].sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
      : [];

  const durationLabel = formatDuration(videoDurationSeconds);
  const poster = videoThumbnailUrl || coverImage || undefined;

  if (normalizedType === "VIDEO" && videoUrl) {
    if (variant === "detail") {
      return (
        <div className={`relative overflow-hidden bg-slate-950 ${className}`}>
          <video
            src={videoUrl}
            poster={poster}
            controls
            playsInline
            preload="metadata"
            className="h-full w-full object-contain"
          />
          {durationLabel && (
            <span className="pointer-events-none absolute right-4 top-4 rounded-md bg-slate-900/80 px-2.5 py-1 text-xs font-semibold text-white">
              {durationLabel}
            </span>
          )}
        </div>
      );
    }

    return (
      <>
        <div className={`relative h-full w-full overflow-hidden ${className}`}>
          {poster ? (
            <SafeImage
              src={poster}
              alt={title}
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              className="object-cover transition-transform duration-500 group-hover:scale-105"
              fallback={fallback}
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-slate-900 text-white/80">
              {fallback}
            </div>
          )}

          <button
            type="button"
            aria-label={`Watch video: ${title}`}
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              setVideoOpen(true);
            }}
            className="absolute inset-0 flex items-center justify-center bg-slate-950/25 transition-colors hover:bg-slate-950/35"
          >
            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-white/95 text-[#0C0671] shadow-lg transition-transform hover:scale-105">
              <Play size={24} className="ml-0.5 fill-current" />
            </span>
          </button>

          {durationLabel && (
            <span className="pointer-events-none absolute bottom-3 right-3 rounded-md bg-slate-900/85 px-2 py-0.5 text-[11px] font-semibold text-white">
              {durationLabel}
            </span>
          )}
        </div>

        {videoOpen && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4"
            onClick={(e) => {
              e.stopPropagation();
              setVideoOpen(false);
            }}
          >
            <div
              className="relative w-full max-w-3xl overflow-hidden rounded-2xl bg-slate-950 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between border-b border-slate-800 px-4 py-3 text-white">
                <p className="truncate text-sm font-semibold">{title}</p>
                <button
                  type="button"
                  aria-label="Close video player"
                  onClick={() => setVideoOpen(false)}
                  className="rounded-lg p-1.5 text-slate-300 hover:bg-slate-800 hover:text-white"
                >
                  <X size={18} />
                </button>
              </div>
              <div className="aspect-video w-full bg-black">
                <video
                  src={videoUrl}
                  poster={poster}
                  controls
                  playsInline
                  preload="metadata"
                  className="h-full w-full"
                />
              </div>
            </div>
          </div>
        )}
      </>
    );
  }

  if (normalizedType === "CAROUSEL" && slides.length > 0) {
    const safeIndex = activeIndex >= slides.length ? 0 : activeIndex;
    const current = slides[safeIndex];

    const prev = (e?: React.MouseEvent) => {
      e?.preventDefault();
      e?.stopPropagation();
      setActiveIndex((i) => (i - 1 + slides.length) % slides.length);
    };
    const next = (e?: React.MouseEvent) => {
      e?.preventDefault();
      e?.stopPropagation();
      setActiveIndex((i) => (i + 1) % slides.length);
    };

    return (
      <div
        className={`relative h-full w-full select-none overflow-hidden ${className}`}
        onTouchStart={(e) => {
          touchStartX.current = e.touches[0]?.clientX ?? null;
        }}
        onTouchEnd={(e) => {
          if (touchStartX.current === null) return;
          const delta = (e.changedTouches[0]?.clientX ?? 0) - touchStartX.current;
          touchStartX.current = null;
          if (Math.abs(delta) > 40) {
            if (delta > 0) {
              setActiveIndex((i) => (i - 1 + slides.length) % slides.length);
            } else {
              setActiveIndex((i) => (i + 1) % slides.length);
            }
          }
        }}
      >
        <SafeImage
          src={current.url}
          alt={current.caption || `${title} (${safeIndex + 1}/${slides.length})`}
          fill
          sizes={
            variant === "detail"
              ? "(max-width: 1024px) 100vw, 900px"
              : "(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          }
          className="object-cover"
          fallback={fallback}
        />

        {slides.length > 1 && (
          <>
            <button
              type="button"
              aria-label="Previous image"
              onClick={prev}
              className="absolute left-2.5 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-[#0C0671] shadow transition hover:bg-white"
            >
              <ChevronLeft size={18} />
            </button>
            <button
              type="button"
              aria-label="Next image"
              onClick={next}
              className="absolute right-2.5 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-[#0C0671] shadow transition hover:bg-white"
            >
              <ChevronRight size={18} />
            </button>
            <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 items-center gap-1.5 rounded-full bg-slate-900/55 px-2.5 py-1">
              {slides.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  aria-label={`Go to slide ${idx + 1}`}
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setActiveIndex(idx);
                  }}
                  className={`h-2 rounded-full transition-all ${
                    idx === safeIndex
                      ? "w-4 bg-[#06B59A]"
                      : "w-2 bg-white/70 hover:bg-white"
                  }`}
                />
              ))}
            </div>
          </>
        )}

        {variant === "detail" && current.caption && (
          <div className="absolute bottom-10 left-4 right-4 rounded-lg bg-slate-900/70 px-3 py-1.5 text-center text-xs text-white">
            {current.caption}
          </div>
        )}
      </div>
    );
  }

  // Default single-image view
  if (coverImage) {
    return (
      <div className={`relative h-full w-full overflow-hidden ${className}`}>
        <SafeImage
          src={coverImage}
          alt={title}
          fill
          sizes={
            variant === "detail"
              ? "(max-width: 1024px) 100vw, 900px"
              : "(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          }
          className="object-cover transition-transform duration-500 group-hover:scale-105"
          fallback={fallback}
        />
      </div>
    );
  }

  return <>{fallback ?? null}</>;
}

