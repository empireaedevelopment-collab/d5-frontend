"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  Eye,
  LayoutTemplate,
  Loader2,
} from "lucide-react";

import AppModal from "@/components/ui/modal";
import { ApiError } from "@/lib/api";
import { notify } from "@/lib/notify";
import { cvService } from "@/services/cvService";
import {
  CV_TEMPLATE_OPTIONS,
  type CvData,
  type CvTemplateKey,
} from "@/types/cv";
import CvA4Preview from "./CvA4Preview";

const SAMPLE_PREVIEW_DATA: CvData = {
  contact: {
    fullName: "Dr. Ananya Sharma",
    email: "ananya.sharma@example.com",
    phone: "+91 98765 43210",
    city: "Kochi",
    state: "Kerala",
    country: "India",
    linkedinUrl: "",
  },
  headline: "Resident Medical Officer — Critical Care",
  professionalSummary:
    "Dedicated medical graduate with hands-on ICU and emergency ward experience. Skilled in patient triage, clinical documentation, and multidisciplinary care coordination.",
  workExperience: [
    {
      organization: "City Medical Centre",
      designation: "Junior Resident",
      startDate: "2024-01",
      endDate: null,
      currentlyWorking: true,
      responsibilities:
        "Managed inpatient ward rounds and emergency triage assessments.\nCoordinated diagnostic workups and daily clinical progress notes.",
    },
  ],
  education: [
    {
      degree: "MBBS",
      institution: "Government Medical College",
      specialization: "General Medicine",
      graduationYear: 2023,
    },
  ],
  skills: [
    { name: "Clinical Assessment" },
    { name: "Emergency Triage" },
    { name: "ICU Monitoring" },
    { name: "Patient Counseling" },
  ],
  certifications: [
    {
      name: "BLS & ACLS",
      issuer: "AHA",
      year: 2024,
      licenseNumber: "REG-2024-1042",
    },
  ],
  languages: [
    { language: "English", proficiency: "Fluent" },
    { language: "Malayalam", proficiency: "Native" },
  ],
};

export default function CvTemplatesView() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const existingCvId = searchParams.get("cvId");

  const [selected, setSelected] = useState<CvTemplateKey>("ATS_CLASSIC");
  const [modalTemplate, setModalTemplate] = useState<CvTemplateKey | null>(null);
  const [applying, setApplying] = useState(false);

  async function handleUseTemplate(key: CvTemplateKey) {
    if (existingCvId) {
      setApplying(true);
      try {
        await cvService.updateCv(existingCvId, { templateKey: key });
        notify.success("Template updated without losing CV content.");
        router.push(`/job-seeker/cvs/${existingCvId}`);
      } catch (err) {
        notify.error(
          err instanceof ApiError ? err.message : "Failed to update template."
        );
      } finally {
        setApplying(false);
      }
      return;
    }

    router.push(`/job-seeker/cvs/new?template=${key}`);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link
            href={
              existingCvId
                ? `/job-seeker/cvs/${existingCvId}`
                : "/job-seeker/cvs"
            }
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-[#0C0671]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            {existingCvId ? "Back to CV Editor" : "Back to My CVs"}
          </Link>
          <h1 className="mt-2 text-2xl font-bold text-[#0C0671]">
            ATS-Friendly CV Templates
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Single-column, text-based layouts with standard headings — zero tables, graphics, or progress bars.
          </p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-5">
          {CV_TEMPLATE_OPTIONS.map((tpl) => {
            const active = selected === tpl.key;
            return (
              <div
                key={tpl.key}
                onClick={() => setSelected(tpl.key)}
                className={`cursor-pointer rounded-2xl border bg-white p-5 transition ${
                  active
                    ? "border-[#0C0671] ring-2 ring-[#50C4FA]/40"
                    : "border-slate-200 hover:border-[#50C4FA]"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="inline-block rounded-full bg-[#EAF7FD] px-2.5 py-0.5 text-[11px] font-semibold text-[#0C0671]">
                      {tpl.badge}
                    </span>
                    <h2 className="mt-2 text-base font-bold text-[#0C0671]">
                      {tpl.name}
                    </h2>
                  </div>
                  {active ? (
                    <CheckCircle2 className="h-5 w-5 text-[#06B59A]" />
                  ) : (
                    <LayoutTemplate className="h-5 w-5 text-slate-400" />
                  )}
                </div>

                <p className="mt-1.5 text-xs text-slate-600">
                  {tpl.description}
                </p>
                <p className="mt-2 text-xs font-medium text-slate-700">
                  Career level: {tpl.bestFor}
                </p>

                <div className="mt-3 flex flex-wrap gap-1.5">
                  {tpl.sectionOrder.map((sec, idx) => (
                    <span
                      key={sec}
                      className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] text-slate-700"
                    >
                      {idx + 1}. {sec}
                    </span>
                  ))}
                </div>

                <div className="mt-4 flex gap-2">
                  <button
                    type="button"
                    disabled={applying}
                    onClick={(e) => {
                      e.stopPropagation();
                      void handleUseTemplate(tpl.key);
                    }}
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#0C0671] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#16108E] disabled:opacity-50"
                  >
                    {applying && active ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : null}
                    {existingCvId ? "Apply Template" : "Use This Template"}
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setModalTemplate(tpl.key);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    Full View
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        <div className="lg:col-span-7">
          <div className="rounded-2xl border border-slate-200 bg-[#F6F7FB] p-4 sm:p-6">
            <div className="mb-3 flex items-center justify-between">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Realistic A4 Preview (
                {CV_TEMPLATE_OPTIONS.find((t) => t.key === selected)?.name})
              </p>
              <button
                type="button"
                onClick={() => setModalTemplate(selected)}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-[#0C0671] hover:bg-slate-50"
              >
                <Eye className="h-3.5 w-3.5" />
                Enlarge
              </button>
            </div>
            <CvA4Preview
              cvData={SAMPLE_PREVIEW_DATA}
              templateKey={selected}
            />
          </div>
        </div>
      </div>

      <AppModal
        open={Boolean(modalTemplate)}
        onClose={() => setModalTemplate(null)}
        title={
          modalTemplate
            ? `${CV_TEMPLATE_OPTIONS.find((t) => t.key === modalTemplate)?.name} — Full Preview`
            : "Template Preview"
        }
      >
        {modalTemplate ? (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs text-slate-600">
                {CV_TEMPLATE_OPTIONS.find((t) => t.key === modalTemplate)?.bestFor}
              </p>
              <button
                type="button"
                disabled={applying}
                onClick={() => void handleUseTemplate(modalTemplate)}
                className="rounded-xl bg-[#0C0671] px-4 py-2 text-xs font-semibold text-white hover:bg-[#16108E]"
              >
                {existingCvId ? "Apply This Template" : "Start with This Template"}
              </button>
            </div>
            <div className="max-h-[72vh] overflow-y-auto rounded-xl bg-[#F6F7FB] p-3 sm:p-5">
              <CvA4Preview
                cvData={SAMPLE_PREVIEW_DATA}
                templateKey={modalTemplate}
              />
            </div>
          </div>
        ) : null}
      </AppModal>
    </div>
  );
}
