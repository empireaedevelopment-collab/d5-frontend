"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import { ArrowRight, Clock, CornerDownLeft, Search, SearchX, X } from "lucide-react";
import type { DashboardNavGroup } from "@/types/dashboard";

interface GlobalSearchModalProps {
  open: boolean;
  onClose: () => void;
  navigation: DashboardNavGroup[];
  roleKey: string;
}

const RECENT_KEY_PREFIX = "d5_recent_search_";

export default function GlobalSearchModal({
  open,
  onClose,
  navigation,
  roleKey,
}: GlobalSearchModalProps) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [recent, setRecent] = useState<string[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const itemRefs = useRef<Array<HTMLButtonElement | null>>([]);

  useEffect(() => {
    if (!open) return;
    const timer = window.setTimeout(() => {
      setActiveIndex(0);
      try {
        const raw = window.localStorage.getItem(`${RECENT_KEY_PREFIX}${roleKey}`);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) setRecent(parsed.slice(0, 5));
        }
      } catch {
        // ignore storage errors
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, [open, roleKey]);

  const allRoutes = useMemo(
    () =>
      navigation.flatMap((group) =>
        group.items.map((item) => ({
          ...item,
          group: group.title,
        }))
      ),
    [navigation]
  );

  const filteredRoutes = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return allRoutes.slice(0, 8);
    return allRoutes.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.group.toLowerCase().includes(q) ||
        item.href.toLowerCase().includes(q)
    );
  }, [allRoutes, query]);

  const groupedRoutes = useMemo(() => {
    const map = new Map<string, typeof filteredRoutes>();
    filteredRoutes.forEach((item) => {
      const existing = map.get(item.group) || [];
      existing.push(item);
      map.set(item.group, existing);
    });
    return Array.from(map.entries());
  }, [filteredRoutes]);

  function navigateTo(href: string, label: string) {
    try {
      const next = [label, ...recent.filter((r) => r !== label)].slice(0, 5);
      setRecent(next);
      window.localStorage.setItem(
        `${RECENT_KEY_PREFIX}${roleKey}`,
        JSON.stringify(next)
      );
    } catch {
      // ignore
    }
    onClose();
    setQuery("");
    router.push(href);
  }

  useEffect(() => {
    if (!open) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
        return;
      }
      if (filteredRoutes.length === 0) return;

      if (e.key === "ArrowDown") {
        e.preventDefault();
        setActiveIndex((prev) => {
          const next = (prev + 1) % filteredRoutes.length;
          itemRefs.current[next]?.scrollIntoView({ block: "nearest" });
          return next;
        });
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setActiveIndex((prev) => {
          const next =
            (prev - 1 + filteredRoutes.length) % filteredRoutes.length;
          itemRefs.current[next]?.scrollIntoView({ block: "nearest" });
          return next;
        });
      } else if (e.key === "Enter") {
        const selected = filteredRoutes[activeIndex];
        if (selected) {
          e.preventDefault();
          navigateTo(selected.href, selected.label);
        }
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, filteredRoutes, activeIndex, onClose]);

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [open]);

  if (!open || typeof document === "undefined") return null;

  let flatCursor = 0;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Global dashboard search"
      className="fixed inset-0 z-[100] flex items-start justify-center bg-slate-950/55 p-4 pt-16 backdrop-blur-xs sm:pt-24"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-xl overflow-hidden rounded-2xl border border-brand-border bg-white shadow-2xl shadow-brand-primary/15">
        {/* Search Input Bar */}
        <div className="flex items-center gap-3 border-b border-brand-border bg-white px-4 py-3.5">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand-ice-blue text-brand-deep-sky">
            <Search size={17} />
          </div>
          <input
            autoFocus
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIndex(0);
            }}
            placeholder="Search pages, modules, or actions..."
            className="w-full bg-transparent text-sm font-medium text-brand-dark outline-none placeholder:font-normal placeholder:text-slate-400 focus-visible:!outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setActiveIndex(0);
              }}
              className="shrink-0 rounded-md border border-brand-border bg-brand-background px-2 py-1 text-[11px] font-semibold text-brand-muted transition-colors hover:text-brand-primary"
            >
              Clear
            </button>
          )}
          <button
            type="button"
            aria-label="Close search"
            onClick={onClose}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-brand-muted transition-colors hover:bg-brand-ice-blue hover:text-brand-primary"
          >
            <X size={16} />
          </button>
        </div>

        {/* Results Container */}
        <div
          data-lenis-prevent
          className="thin-scrollbar max-h-[58vh] space-y-4 overflow-y-auto p-3"
        >
          {!query.trim() && recent.length > 0 && (
            <div className="px-1">
              <p className="px-2 text-[11px] font-bold uppercase tracking-wider text-brand-muted">
                Recent
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5 px-1">
                {recent.map((term) => (
                  <button
                    key={term}
                    type="button"
                    onClick={() => {
                      setQuery(term);
                      setActiveIndex(0);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-full border border-brand-soft-sky bg-brand-ice-blue px-3 py-1 text-xs font-semibold text-brand-primary transition-colors hover:bg-brand-pale-blue"
                  >
                    <Clock size={11} className="text-brand-deep-sky" />
                    {term}
                  </button>
                ))}
              </div>
            </div>
          )}

          {filteredRoutes.length === 0 ? (
            <div className="flex flex-col items-center justify-center px-4 py-10 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-ice-blue text-brand-deep-sky">
                <SearchX size={22} />
              </div>
              <p className="mt-3 text-sm font-semibold text-brand-dark">
                No matching pages found
              </p>
              <p className="mt-1 text-xs text-brand-muted">
                Try searching for another module, or clear your filter.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {groupedRoutes.map(([groupTitle, items]) => (
                <div key={groupTitle}>
                  <p className="px-3 text-[11px] font-bold uppercase tracking-wider text-brand-deep-sky">
                    {groupTitle}
                  </p>
                  <div className="mt-1.5 space-y-1">
                    {items.map((item) => {
                      const Icon = item.icon;
                      const currentIdx = flatCursor++;
                      const isActive = currentIdx === activeIndex;

                      return (
                        <button
                          key={item.href}
                          ref={(el) => {
                            itemRefs.current[currentIdx] = el;
                          }}
                          type="button"
                          onMouseEnter={() => setActiveIndex(currentIdx)}
                          onClick={() => navigateTo(item.href, item.label)}
                          className={`flex min-h-[46px] w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm transition-colors ${
                            isActive
                              ? "bg-brand-lavender text-brand-primary"
                              : "text-brand-dark hover:bg-brand-ice-blue/70"
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <span
                              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-colors ${
                                isActive
                                  ? "bg-brand-primary text-white"
                                  : "bg-brand-ice-blue text-brand-deep-sky"
                              }`}
                            >
                              <Icon size={16} />
                            </span>
                            <div>
                              <p className="font-semibold text-brand-primary">
                                {item.label}
                              </p>
                              <p className="text-[11px] text-brand-muted">
                                {item.group}
                              </p>
                            </div>
                          </div>

                          <span
                            className={`flex h-7 w-7 items-center justify-center rounded-lg transition-colors ${
                              isActive
                                ? "bg-white text-brand-primary shadow-2xs"
                                : "text-slate-400"
                            }`}
                          >
                            {isActive ? (
                              <CornerDownLeft size={14} />
                            ) : (
                              <ArrowRight size={14} />
                            )}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Keyboard Shortcut Footer */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-brand-border bg-brand-background/70 px-4 py-2.5 text-[11px] text-brand-muted">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1">
              <kbd className="rounded border border-brand-border bg-white px-1.5 py-0.5 font-semibold text-brand-dark">
                ↑↓
              </kbd>
              Navigate
            </span>
            <span className="inline-flex items-center gap-1">
              <kbd className="rounded border border-brand-border bg-white px-1.5 py-0.5 font-semibold text-brand-dark">
                ↵
              </kbd>
              Open
            </span>
            <span className="inline-flex items-center gap-1">
              <kbd className="rounded border border-brand-border bg-white px-1.5 py-0.5 font-semibold text-brand-dark">
                Esc
              </kbd>
              Close
            </span>
          </div>
          <span className="font-medium text-brand-deep-sky">
            {filteredRoutes.length} {filteredRoutes.length === 1 ? "result" : "results"}
          </span>
        </div>
      </div>
    </div>,
    document.body
  );
}
