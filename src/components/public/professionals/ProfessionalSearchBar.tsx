
"use client";

import {
  UsersRound,
  Search,
  MapPin,
  ArrowRight,
} from "lucide-react";

import type {
  ProfessionalFilterValues,
} from "@/types/professionalFilters";

interface ProfessionalSearchBarProps {
  filters: ProfessionalFilterValues;
  onChange: (filters: ProfessionalFilterValues) => void;
  onSearch: () => void;
}

export default function ProfessionalSearchBar({
  filters,
  onChange,
  onSearch,
}: ProfessionalSearchBarProps) {
  return (
    <section className="relative overflow-hidden bg-brand-primary py-5 lg:py-6">

      {/* Decorative Background */}

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 -top-32 h-72 w-72 rounded-full border border-white/10"
      />

      <div className="relative mx-auto max-w-7xl px-5 sm:px-8">

        {/* Heading */}

        <div className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[11px] font-semibold text-brand-pale-blue">

          <UsersRound size={14} />

          HEALTHCARE TALENT NETWORK

        </div>

        <h1 className="mt-2.5 text-2xl font-bold tracking-tight text-white sm:text-3xl">

          Discover Healthcare Professionals

        </h1>

        <p className="mt-1.5 max-w-2xl text-xs leading-5 text-brand-pale-blue sm:text-sm">

          Explore qualified healthcare professionals,
          discover experienced talent and connect with
          candidates across healthcare specialties.

        </p>

        {/* Search Form */}

        <form
          onSubmit={(event) => {
            event.preventDefault();
            onSearch();
          }}
          className="mt-4 grid gap-2 rounded-2xl bg-white p-2 shadow-lg lg:grid-cols-[1.5fr_1fr_auto]"
        >

          <div className="flex items-center gap-2.5 rounded-xl border border-slate-200 px-3.5">

            <Search
              size={18}
              className="shrink-0 text-slate-400"
            />

            <input
              type="search"
              aria-label="Search professionals"
              placeholder="Name, designation or skills"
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

          <div className="flex items-center gap-2.5 rounded-xl border border-slate-200 px-3.5">

            <MapPin
              size={18}
              className="shrink-0 text-slate-400"
            />

            <input
              type="search"
              aria-label="Professional location"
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

          <button
            type="submit"
            className="flex items-center justify-center gap-2 rounded-xl bg-brand-primary px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-secondary"
          >

            Find Professionals

            <ArrowRight size={16} />

          </button>

        </form>

      </div>

    </section>
  );
}
