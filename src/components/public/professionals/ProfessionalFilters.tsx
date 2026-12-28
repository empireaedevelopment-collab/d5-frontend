
"use client";

import {
  SlidersHorizontal,
  RotateCcw,
  ShieldCheck,
  X,
} from "lucide-react";
import SearchableSelect from "@/components/ui/searchable-select";

import {
  professionalExperienceOptions,
  professionalAvailabilityOptions,
  professionalRatingOptions,
} from "@/constants/professionalFilters";

import type {
  ProfessionalFilterValues,
} from "@/types/professionalFilters";

interface FilterOption {
  label: string;
  value: string;
}

interface FilterSelectProps {
  label: string;
  value: string;
  options: FilterOption[];
  onChange: (value: string) => void;
}

function FilterSelect({
  label,
  value,
  options,
  onChange,
}: FilterSelectProps) {
  return (
    <SearchableSelect
      label={label}
      value={value}
      options={options}
      onChange={onChange}
      clearable={Boolean(value)}
    />
  );
}

interface ProfessionalFiltersProps {
  filters: ProfessionalFilterValues;
  specialties: string[];
  qualifications: string[];
  onChange: (filters: ProfessionalFilterValues) => void;
  onReset: () => void;
}

export default function ProfessionalFilters({
  filters,
  specialties,
  qualifications,
  onChange,
  onReset,
}: ProfessionalFiltersProps) {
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

          Clear All

        </button>

      </div>

      {(filters.specialty ||
        filters.qualification ||
        filters.minExperience ||
        filters.availability ||
        filters.minRating ||
        filters.verifiedOnly) && (
        <div className="mt-4 flex flex-wrap gap-1.5">
          {filters.specialty && (
            <button
              type="button"
              onClick={() => onChange({ ...filters, specialty: "" })}
              className="inline-flex items-center gap-1 rounded-full border border-brand-soft-sky bg-brand-ice-blue px-2.5 py-1 text-xs font-semibold text-brand-primary"
            >
              {filters.specialty}
              <X size={12} />
            </button>
          )}
          {filters.qualification && (
            <button
              type="button"
              onClick={() => onChange({ ...filters, qualification: "" })}
              className="inline-flex items-center gap-1 rounded-full border border-brand-soft-sky bg-brand-ice-blue px-2.5 py-1 text-xs font-semibold text-brand-primary"
            >
              {filters.qualification}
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
        </div>
      )}

      {/* Filter Options */}

      <div className="mt-6 space-y-6">

        <FilterSelect
          label="Healthcare Specialty"
          value={filters.specialty}
          options={[
            {
              label: "All Specialties",
              value: "",
            },
            ...specialties.map((specialty) => ({
              label: specialty,
              value: specialty,
            })),
          ]}
          onChange={(value) =>
            onChange({
              ...filters,
              specialty: value,
            })
          }
        />

        <FilterSelect
          label="Qualification"
          value={filters.qualification}
          options={[
            {
              label: "All Qualifications",
              value: "",
            },
            ...qualifications.map((qualification) => ({
              label: qualification,
              value: qualification,
            })),
          ]}
          onChange={(value) =>
            onChange({
              ...filters,
              qualification: value,
            })
          }
        />

        <FilterSelect
          label="Experience"
          value={filters.minExperience}
          options={professionalExperienceOptions}
          onChange={(value) =>
            onChange({
              ...filters,
              minExperience: value,
            })
          }
        />

        <FilterSelect
          label="Availability"
          value={filters.availability}
          options={professionalAvailabilityOptions}
          onChange={(value) =>
            onChange({
              ...filters,
              availability: value,
            })
          }
        />

        <FilterSelect
          label="Minimum Rating"
          value={filters.minRating}
          options={professionalRatingOptions}
          onChange={(value) =>
            onChange({
              ...filters,
              minRating: value,
            })
          }
        />

      </div>

      {/* Verification Filter */}

      <div className="mt-6 border-t border-slate-100 pt-6">

        <div className="mb-4 flex items-center gap-2">

          <ShieldCheck
            size={19}
            className="text-brand-secondary"
          />

          <h3 className="text-sm font-semibold text-brand-dark">
            Credential Verification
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
              Verified Professionals Only
            </span>

            <span className="mt-1 block text-xs leading-5 text-slate-500">
              Show profiles marked as verified.
            </span>

          </div>

        </label>

      </div>

    </aside>
  );
}
