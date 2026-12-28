"use client";

import {
  SlidersHorizontal,
  RotateCcw,
  ShieldCheck,
  BriefcaseBusiness,
  X,
} from "lucide-react";
import SearchableSelect from "@/components/ui/searchable-select";

import type {
  EmployerFilterValues,
} from "@/types/employerFilters";

interface EmployerFiltersProps {
  filters: EmployerFilterValues;
  organizationTypes: string[];
  onChange: (filters: EmployerFilterValues) => void;
  onReset: () => void;
}

export default function EmployerFilters({
  filters,
  organizationTypes,
  onChange,
  onReset,
}: EmployerFiltersProps) {
  return (
    <aside className="rounded-2xl border border-slate-200 bg-white p-5">

      {/* Filter Header */}

      <div className="flex items-center justify-between gap-3">

        <div className="flex items-center gap-2">

          <SlidersHorizontal
            size={19}
            className="text-brand-primary"
          />

          <h2 className="font-bold text-brand-dark">
            Filters
          </h2>

        </div>

        <button
          type="button"
          onClick={onReset}
          className="flex items-center gap-1 text-xs font-semibold text-brand-secondary hover:underline"
        >

          <RotateCcw size={13} />

          Reset

        </button>

      </div>

      {/* Active Filter Chips */}

      {(filters.organizationType || filters.verifiedOnly || filters.hiringOnly) && (
        <div className="mt-4 flex flex-wrap gap-1.5">
          {filters.organizationType && (
            <button
              type="button"
              onClick={() => onChange({ ...filters, organizationType: "" })}
              className="inline-flex items-center gap-1 rounded-full border border-brand-soft-sky bg-brand-ice-blue px-2.5 py-1 text-xs font-semibold text-brand-primary hover:bg-brand-pale-blue"
            >
              {filters.organizationType}
              <X size={12} />
            </button>
          )}
          {filters.verifiedOnly && (
            <button
              type="button"
              onClick={() => onChange({ ...filters, verifiedOnly: false })}
              className="inline-flex items-center gap-1 rounded-full border border-brand-secondary/30 bg-brand-mint px-2.5 py-1 text-xs font-semibold text-brand-dark-teal"
            >
              Verified
              <X size={12} />
            </button>
          )}
          {filters.hiringOnly && (
            <button
              type="button"
              onClick={() => onChange({ ...filters, hiringOnly: false })}
              className="inline-flex items-center gap-1 rounded-full border border-brand-soft-sky bg-brand-ice-blue px-2.5 py-1 text-xs font-semibold text-brand-deep-sky"
            >
              Hiring
              <X size={12} />
            </button>
          )}
        </div>
      )}

      {/* Organisation Type */}

      <div className="mt-6">
        <SearchableSelect
          label="Organisation Type"
          value={filters.organizationType}
          placeholder="All Organisations"
          searchPlaceholder="Search organization type..."
          options={[
            { label: "All Organisations", value: "" },
            ...organizationTypes.map((type) => ({
              label: type,
              value: type,
            })),
          ]}
          onChange={(value) =>
            onChange({
              ...filters,
              organizationType: value,
            })
          }
        />
      </div>

      {/* Verified Employers */}

      <div className="mt-6 border-t border-slate-100 pt-6">

        <div className="mb-4 flex items-center gap-2">

          <ShieldCheck
            size={18}
            className="text-brand-secondary"
          />

          <h3 className="text-sm font-semibold text-brand-dark">

            Verification

          </h3>

        </div>

        <label className="flex cursor-pointer items-start gap-3">

          <input
            type="checkbox"
            checked={filters.verifiedOnly}
            onChange={(event) =>
              onChange({
                ...filters,
                verifiedOnly: event.target.checked,
              })
            }
            className="mt-1 h-4 w-4 accent-brand-primary"
          />

          <div>

            <span className="block text-sm font-medium text-brand-dark">

              Verified Employers Only

            </span>

            <span className="mt-1 block text-xs leading-5 text-slate-500">

              Show verified healthcare organisations.

            </span>

          </div>

        </label>

      </div>

      {/* Currently Hiring */}

      <div className="mt-6 border-t border-slate-100 pt-6">

        <div className="mb-4 flex items-center gap-2">

          <BriefcaseBusiness
            size={18}
            className="text-brand-secondary"
          />

          <h3 className="text-sm font-semibold text-brand-dark">

            Recruitment Status

          </h3>

        </div>

        <label className="flex cursor-pointer items-start gap-3">

          <input
            type="checkbox"
            checked={filters.hiringOnly}
            onChange={(event) =>
              onChange({
                ...filters,
                hiringOnly: event.target.checked,
              })
            }
            className="mt-1 h-4 w-4 accent-brand-primary"
          />

          <div>

            <span className="block text-sm font-medium text-brand-dark">

              Currently Hiring

            </span>

            <span className="mt-1 block text-xs leading-5 text-slate-500">

              Show employers with available job openings.

            </span>

          </div>

        </label>

      </div>

    </aside>
  );
}