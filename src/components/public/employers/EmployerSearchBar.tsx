"use client";

import {
  Building2,
  Search,
  MapPin,
  ArrowRight,
} from "lucide-react";

import type {
  EmployerFilterValues,
} from "@/types/employerFilters";

interface EmployerSearchBarProps {
  filters: EmployerFilterValues;
  onChange: (filters: EmployerFilterValues) => void;
  onSearch: () => void;
}

export default function EmployerSearchBar({
  filters,
  onChange,
  onSearch,
}: EmployerSearchBarProps) {
  return (
    <section className="relative overflow-hidden bg-brand-primary py-5 lg:py-6">

      {/* Decorative Background */}

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 -top-32 h-72 w-72 rounded-full border border-white/10"
      />

      <div className="relative mx-auto max-w-7xl px-5 sm:px-8">

        {/* Section Heading */}

        <div className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[11px] font-semibold text-brand-pale-blue">

          <Building2 size={14} />

          DISCOVER HEALTHCARE ORGANISATIONS

        </div>

        <h1 className="mt-2.5 text-2xl font-bold tracking-tight text-white sm:text-3xl">

          Explore Healthcare Employers

        </h1>

        <p className="mt-1.5 max-w-2xl text-xs leading-5 text-brand-pale-blue sm:text-sm">

          Discover hospitals, clinics and healthcare
          organisations. Explore their profiles and
          find career opportunities that match your
          professional goals.

        </p>

        {/* Search Form */}

        <form
          onSubmit={(event) => {
            event.preventDefault();
            onSearch();
          }}
          className="mt-4 grid gap-2 rounded-2xl bg-white p-2 shadow-lg lg:grid-cols-[1.4fr_1fr_auto]"
        >

          {/* Employer Name */}

          <div className="flex items-center gap-2.5 rounded-xl border border-slate-200 px-3.5">

            <Search
              size={18}
              className="shrink-0 text-slate-400"
            />

            <input
              type="search"
              aria-label="Search employers"
              placeholder="Hospital or organisation name"
              value={filters.search}
              onChange={(event) =>
                onChange({
                  ...filters,
                  search: event.target.value,
                })
              }
              className="min-w-0 flex-1 bg-transparent py-2.5 text-sm text-brand-dark outline-none"
            />

          </div>

          {/* Location */}

          <div className="flex items-center gap-2.5 rounded-xl border border-slate-200 px-3.5">

            <MapPin
              size={18}
              className="shrink-0 text-slate-400"
            />

            <input
              type="search"
              aria-label="Employer location"
              placeholder="City or location"
              value={filters.location}
              onChange={(event) =>
                onChange({
                  ...filters,
                  location: event.target.value,
                })
              }
              className="min-w-0 flex-1 bg-transparent py-2.5 text-sm text-brand-dark outline-none"
            />

          </div>

          {/* Search Button */}

          <button
            type="submit"
            className="flex items-center justify-center gap-2 rounded-xl bg-brand-primary px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-secondary"
          >

            Find Employers

            <ArrowRight size={16} />

          </button>

        </form>

      </div>

    </section>
  );
}