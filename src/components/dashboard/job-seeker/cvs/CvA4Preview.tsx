"use client";

import type { CvData, CvTemplateKey } from "@/types/cv";

interface CvA4PreviewProps {
  cvData: CvData;
  templateKey: CvTemplateKey;
  targetRole?: string | null;
  zoomPercent?: number;
  thumbnail?: boolean;
}

function formatLocation(cvData: CvData): string {
  return [cvData.contact.city, cvData.contact.state, cvData.contact.country]
    .map((v) => v?.trim())
    .filter(Boolean)
    .join(", ");
}

function renderSummary(cvData: CvData) {
  if (!cvData.professionalSummary?.trim()) return null;
  return (
    <section key="summary" className="mb-4">
      <h2 className="border-b border-slate-300 pb-1 text-[11px] font-bold uppercase tracking-wider text-slate-900">
        Professional Summary
      </h2>
      <p className="mt-2 whitespace-pre-line text-[11.5px] leading-relaxed text-slate-800">
        {cvData.professionalSummary}
      </p>
    </section>
  );
}

function renderExperience(cvData: CvData) {
  if (!cvData.workExperience || cvData.workExperience.length === 0) return null;
  return (
    <section key="experience" className="mb-4">
      <h2 className="border-b border-slate-300 pb-1 text-[11px] font-bold uppercase tracking-wider text-slate-900">
        Work Experience
      </h2>
      <div className="mt-2 space-y-3">
        {cvData.workExperience.map((exp, idx) => (
          <div key={exp.id || `${exp.organization}-${idx}`}>
            <div className="flex flex-wrap items-baseline justify-between gap-x-2">
              <p className="text-[12px] font-bold text-slate-900">
                {exp.designation || "Role"} — {exp.organization || "Organization"}
              </p>
              <p className="text-[11px] text-slate-600">
                {exp.startDate || "Start"} –{" "}
                {exp.currentlyWorking ? "Present" : exp.endDate || "Present"}
              </p>
            </div>
            {exp.responsibilities?.trim() ? (
              <ul className="mt-1 list-disc space-y-0.5 pl-4 text-[11px] leading-relaxed text-slate-800">
                {exp.responsibilities
                  .split("\n")
                  .map((line) => line.replace(/^[•\-\*]\s*/, "").trim())
                  .filter(Boolean)
                  .map((bullet, bIdx) => (
                    <li key={bIdx}>{bullet}</li>
                  ))}
              </ul>
            ) : null}
          </div>
        ))}
      </div>
    </section>
  );
}

function renderEducation(cvData: CvData) {
  if (!cvData.education || cvData.education.length === 0) return null;
  return (
    <section key="education" className="mb-4">
      <h2 className="border-b border-slate-300 pb-1 text-[11px] font-bold uppercase tracking-wider text-slate-900">
        Education
      </h2>
      <div className="mt-2 space-y-2">
        {cvData.education.map((edu, idx) => (
          <div
            key={edu.id || `${edu.institution}-${idx}`}
            className="flex flex-wrap items-baseline justify-between gap-x-2"
          >
            <div>
              <p className="text-[11.5px] font-bold text-slate-900">
                {edu.degree}
                {edu.specialization ? ` (${edu.specialization})` : ""}
              </p>
              <p className="text-[11px] text-slate-700">{edu.institution}</p>
            </div>
            {edu.graduationYear ? (
              <p className="text-[11px] text-slate-600">{edu.graduationYear}</p>
            ) : null}
          </div>
        ))}
      </div>
    </section>
  );
}

function renderSkills(cvData: CvData) {
  if (!cvData.skills || cvData.skills.length === 0) return null;
  return (
    <section key="skills" className="mb-4">
      <h2 className="border-b border-slate-300 pb-1 text-[11px] font-bold uppercase tracking-wider text-slate-900">
        Skills
      </h2>
      <p className="mt-2 text-[11px] leading-relaxed text-slate-800">
        {cvData.skills.map((s) => s.name).filter(Boolean).join(" • ")}
      </p>
    </section>
  );
}

function renderCertifications(cvData: CvData) {
  if (!cvData.certifications || cvData.certifications.length === 0) return null;
  return (
    <section key="certifications" className="mb-4">
      <h2 className="border-b border-slate-300 pb-1 text-[11px] font-bold uppercase tracking-wider text-slate-900">
        Certifications & Registrations
      </h2>
      <ul className="mt-2 list-disc space-y-1 pl-4 text-[11px] text-slate-800">
        {cvData.certifications.map((cert, idx) => (
          <li key={`${cert.name}-${idx}`}>
            <span className="font-semibold text-slate-900">{cert.name}</span>
            {cert.issuer ? ` — ${cert.issuer}` : ""}
            {cert.year ? ` (${cert.year})` : ""}
            {cert.licenseNumber ? ` | Reg/License: ${cert.licenseNumber}` : ""}
          </li>
        ))}
      </ul>
    </section>
  );
}

function renderLanguages(cvData: CvData) {
  if (!cvData.languages || cvData.languages.length === 0) return null;
  return (
    <section key="languages" className="mb-2">
      <h2 className="border-b border-slate-300 pb-1 text-[11px] font-bold uppercase tracking-wider text-slate-900">
        Languages
      </h2>
      <p className="mt-2 text-[11px] text-slate-800">
        {cvData.languages
          .map((l) => (l.proficiency ? `${l.language} (${l.proficiency})` : l.language))
          .join(" • ")}
      </p>
    </section>
  );
}

export default function CvA4Preview({
  cvData,
  templateKey,
  targetRole,
  zoomPercent,
  thumbnail = false,
}: CvA4PreviewProps) {
  const location = formatLocation(cvData);
  const contactItems = [
    cvData.contact.email,
    cvData.contact.phone,
    location,
    cvData.contact.linkedinUrl,
  ]
    .map((v) => v?.trim())
    .filter(Boolean);

  const orderedSections =
    templateKey === "ATS_CLINICAL"
      ? [
          renderSummary(cvData),
          renderCertifications(cvData),
          renderExperience(cvData),
          renderSkills(cvData),
          renderEducation(cvData),
          renderLanguages(cvData),
        ]
      : templateKey === "ATS_FRESHER"
        ? [
            renderSummary(cvData),
            renderEducation(cvData),
            renderSkills(cvData),
            renderCertifications(cvData),
            renderExperience(cvData),
            renderLanguages(cvData),
          ]
        : [
            renderSummary(cvData),
            renderExperience(cvData),
            renderEducation(cvData),
            renderSkills(cvData),
            renderCertifications(cvData),
            renderLanguages(cvData),
          ];

  if (thumbnail) {
    return (
      <div className="relative h-44 w-full overflow-hidden rounded-xl border border-slate-200 bg-white select-none">
        <div
          className="origin-top-left p-8"
          style={{
            width: "760px",
            transform: "scale(0.36)",
            transformOrigin: "top left",
          }}
        >
          <header className="mb-4 border-b border-slate-300 pb-2.5">
            <h1 className="text-xl font-bold tracking-tight text-slate-950">
              {cvData.contact.fullName || "Your Name"}
            </h1>
            {cvData.headline || targetRole ? (
              <p className="mt-0.5 text-xs font-semibold text-slate-700">
                {cvData.headline || targetRole}
              </p>
            ) : null}
            {contactItems.length > 0 ? (
              <p className="mt-1 text-[11px] text-slate-600">
                {contactItems.join("  |  ")}
              </p>
            ) : null}
          </header>
          <div>{orderedSections}</div>
        </div>
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-8 bg-gradient-to-t from-white to-transparent" />
      </div>
    );
  }

  return (
    <div
      className="mx-auto w-full max-w-[794px] origin-top rounded-xl border border-slate-200 bg-white p-6 shadow-sm transition-transform duration-150 sm:p-10"
      style={
        zoomPercent && zoomPercent !== 100
          ? {
              width: "794px",
              transform: `scale(${zoomPercent / 100})`,
              marginBottom:
                zoomPercent > 100 ? `${(zoomPercent - 100) * 6}px` : undefined,
            }
          : undefined
      }
    >
      {/* Single-column ATS-friendly header */}
      <header className="mb-5 border-b border-slate-300 pb-3">
        <h1 className="text-xl font-bold tracking-tight text-slate-950">
          {cvData.contact.fullName || "Your Name"}
        </h1>
        {cvData.headline || targetRole ? (
          <p className="mt-0.5 text-xs font-semibold text-slate-700">
            {cvData.headline || targetRole}
          </p>
        ) : null}
        {contactItems.length > 0 ? (
          <p className="mt-1.5 text-[11px] leading-relaxed text-slate-600">
            {contactItems.join("  |  ")}
          </p>
        ) : null}
      </header>

      {/* Single-column ATS-friendly sections */}
      <div>{orderedSections}</div>
    </div>
  );
}
