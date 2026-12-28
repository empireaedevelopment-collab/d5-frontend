"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Check, ChevronDown, Search, X } from "lucide-react";

export interface SelectOption {
  label: string;
  value: string;
}

interface SearchableSelectProps {
  label?: string;
  value: string;
  options: SelectOption[];
  placeholder?: string;
  searchPlaceholder?: string;
  onChange: (value: string) => void;
  searchable?: boolean;
  clearable?: boolean;
  className?: string;
}

export default function SearchableSelect({
  label,
  value,
  options,
  placeholder = "Select option...",
  searchPlaceholder = "Search options...",
  onChange,
  searchable = true,
  clearable = true,
  className = "",
}: SearchableSelectProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const onMouseDown = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onMouseDown);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onMouseDown);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const selectedOption = options.find((opt) => opt.value === value);

  const filteredOptions = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return options;
    return options.filter((opt) => opt.label.toLowerCase().includes(q));
  }, [options, query]);

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      {label && (
        <span className="mb-2 block text-sm font-semibold text-brand-dark">
          {label}
        </span>
      )}

      <div className="relative flex items-center">
        <button
          type="button"
          aria-expanded={open}
          onClick={() => {
            setOpen((prev) => !prev);
            setQuery("");
          }}
          className={`flex min-h-[44px] w-full items-center justify-between gap-2 rounded-xl border bg-white px-3.5 py-2.5 text-left text-sm transition-all ${
            open
              ? "border-brand-accent ring-2 ring-brand-soft-sky"
              : "border-brand-border hover:border-brand-soft-sky"
          }`}
        >
          <span
            className={`truncate ${
              selectedOption && selectedOption.value
                ? "font-semibold text-brand-primary"
                : "text-brand-muted"
            }`}
          >
            {selectedOption ? selectedOption.label : placeholder}
          </span>

          <span className="flex shrink-0 items-center gap-1">
            {clearable && value && (
              <span
                role="button"
                tabIndex={0}
                aria-label="Clear selection"
                onClick={(e) => {
                  e.stopPropagation();
                  onChange("");
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    e.stopPropagation();
                    onChange("");
                  }
                }}
                className="flex h-5 w-5 items-center justify-center rounded-full text-slate-400 hover:bg-brand-ice-blue hover:text-brand-primary"
              >
                <X size={13} />
              </span>
            )}
            <ChevronDown
              size={16}
              className={`text-slate-400 transition-transform duration-200 ${
                open ? "rotate-180 text-brand-primary" : ""
              }`}
            />
          </span>
        </button>
      </div>

      {open && (
        <div className="absolute left-0 right-0 top-[calc(100%+6px)] z-40 overflow-hidden rounded-xl border border-brand-border bg-white shadow-xl shadow-brand-primary/10">
          {searchable && options.length > 5 && (
            <div className="flex items-center gap-2 border-b border-brand-border bg-brand-background/60 px-3 py-2">
              <Search size={14} className="shrink-0 text-brand-accent" />
              <input
                autoFocus
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={searchPlaceholder}
                className="w-full bg-transparent text-xs text-brand-dark outline-none placeholder:text-slate-400"
              />
            </div>
          )}

          <div
            data-lenis-prevent
            className="thin-scrollbar max-h-60 overflow-y-auto p-1.5"
          >
            {filteredOptions.length === 0 ? (
              <p className="px-3 py-4 text-center text-xs text-brand-muted">
                No matching options
              </p>
            ) : (
              filteredOptions.map((opt) => {
                const isSelected = opt.value === value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => {
                      onChange(opt.value);
                      setOpen(false);
                    }}
                    className={`flex min-h-[38px] w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-sm transition-colors ${
                      isSelected
                        ? "bg-brand-ice-blue font-semibold text-brand-primary"
                        : "text-brand-dark hover:bg-brand-background"
                    }`}
                  >
                    <span className="truncate">{opt.label}</span>
                    {isSelected && (
                      <Check size={15} className="shrink-0 text-brand-secondary" />
                    )}
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}

