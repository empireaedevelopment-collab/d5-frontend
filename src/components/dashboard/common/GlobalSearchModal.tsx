"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Clock, Search, X } from "lucide-react";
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

  useEffect(() => {
    if (!open) return;
    const timer = window.setTimeout(() => {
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

  useEffect(() => {
    if (!open) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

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

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Global dashboard search"
      className="fixed inset-0 z-50 flex items-start justify-center bg-slate-950/50 p-4 pt-16 backdrop-blur-xs sm:pt-24"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-xl overflow-hidden rounded-2xl border border-brand-border bg-white shadow-2xl">
        <div className="flex items-center gap-3 border-b border-brand-border px-4 py-3">
          <Search size={18} className="shrink-0 text-[#50C4FA]" />
          <input
            autoFocus
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search pages, modules, or actions..."
            className="w-full bg-transparent text-sm text-brand-dark outline-none placeholder:text-slate-400 focus-visible:!outline-none"
          />
          <button
            type="button"
            aria-label="Close search"
            onClick={onClose}
            className="rounded-lg p-1.5 text-brand-muted hover:bg-brand-background hover:text-brand-primary"
          >
            <X size={16} />
          </button>
        </div>

        <div className="max-h-[60vh] overflow-y-auto p-3 space-y-4">
          {!query.trim() && recent.length > 0 && (
            <div>
              <p className="px-2 text-[11px] font-semibold uppercase tracking-wider text-brand-muted">
                Recent
              </p>
              <div className="mt-1.5 flex flex-wrap gap-1.5 px-2">
                {recent.map((term) => (
                  <button
                    key={term}
                    type="button"
                    onClick={() => setQuery(term)}
                    className="inline-flex items-center gap-1 rounded-full border border-brand-soft-sky bg-brand-ice-blue px-3 py-1 text-xs font-medium text-brand-primary hover:bg-brand-pale-blue"
                  >
                    <Clock size={11} />
                    {term}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div>
            <p className="px-2 text-[11px] font-semibold uppercase tracking-wider text-brand-muted">
              {query.trim() ? "Matching Pages" : "Quick Navigation"}
            </p>
            {filteredRoutes.length === 0 ? (
              <p className="px-2 py-6 text-center text-xs text-brand-muted">
                No matching dashboard pages found for &quot;{query}&quot;.
              </p>
            ) : (
              <div className="mt-1 space-y-1">
                {filteredRoutes.map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.href}
                      type="button"
                      onClick={() => navigateTo(item.href, item.label)}
                      className="flex min-h-[44px] w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm transition-colors hover:bg-brand-lavender"
                    >
                      <div className="flex items-center gap-3">
                        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-ice-blue text-brand-deep-sky">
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
                      <ArrowRight size={15} className="text-brand-muted" />
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

