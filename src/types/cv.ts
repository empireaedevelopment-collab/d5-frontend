export type CvTemplateKey = "ATS_CLASSIC" | "ATS_CLINICAL" | "ATS_FRESHER";

export type AiGenerateSection = "SUMMARY" | "EXPERIENCE" | "ALL";

export interface CvContact {
  fullName: string;
  email: string;
  phone: string;
  city: string;
  state: string;
  country: string;
  linkedinUrl: string;
}

export interface CvExperienceItem {
  id?: string;
  organization: string;
  designation: string;
  startDate: string;
  endDate?: string | null;
  currentlyWorking: boolean;
  responsibilities: string;
}

export interface CvEducationItem {
  id?: string;
  degree: string;
  institution: string;
  specialization?: string | null;
  graduationYear?: number | null;
}

export interface CvSkillItem {
  name: string;
  level?: string | null;
}

export interface CvCertificationItem {
  name: string;
  issuer?: string | null;
  year?: number | null;
  licenseNumber?: string | null;
}

export interface CvLanguageItem {
  language: string;
  proficiency?: string | null;
}

export interface CvData {
  contact: CvContact;
  headline: string;
  professionalSummary: string;
  workExperience: CvExperienceItem[];
  education: CvEducationItem[];
  skills: CvSkillItem[];
  certifications: CvCertificationItem[];
  languages: CvLanguageItem[];
}

export interface CvAiSuggestions {
  missingSkills: string[];
  suggestedKeywords: string[];
  lastSectionGenerated?: string;
}

export interface CvTargetJobSummary {
  id: string;
  title: string;
  specialty: string | null;
  employer: {
    organizationName: string;
  };
}

export interface AtsCheckItem {
  key: string;
  label: string;
  passed: boolean;
  score: number;
  maxScore: number;
  detail: string;
}

export interface AtsIssue {
  severity: "HIGH" | "MEDIUM" | "LOW";
  section: string;
  message: string;
}

export interface AtsReport {
  atsScore: number;
  jobMatchScore: number | null;
  isFresherMode: boolean;
  disclaimer: string;
  checks: AtsCheckItem[];
  issues: AtsIssue[];
  suggestions: string[];
  matchedKeywords: string[];
  missingRequirements: string[];
  checkedAt: string;
  cvVersion: number;
}

export interface SaveToResumesPayload {
  name?: string;
  setAsDefault?: boolean;
}

export interface GeneratedCv {
  id: string;
  profileId: string;
  title: string;
  templateKey: CvTemplateKey;
  targetRole: string | null;
  targetJobId: string | null;
  cvData: CvData;
  aiSuggestions: CvAiSuggestions | null;
  atsScore: number | null;
  jobMatchScore: number | null;
  atsReport: AtsReport | null;
  lastAiModel: string | null;
  lastAiGeneratedAt: string | null;
  aiGenerationLockedAt: string | null;
  version: number;
  createdAt: string;
  updatedAt: string;
  targetJob?: CvTargetJobSummary | null;
}

export interface CvUsageMeta {
  savedCount: number;
  maxSaved: number;
  aiEnabled: boolean;
  dailyUserLimit: number;
  usedToday: number;
  remainingToday: number;
  lastGeneratedAt: string | null;
}

export interface ListCvsResponse {
  cvs: GeneratedCv[];
  meta: CvUsageMeta;
}

export interface ImportProfileCvPayload {
  title?: string;
  templateKey?: CvTemplateKey;
  targetRole?: string | null;
  targetJobId?: string | null;
}

export interface UpdateCvPayload {
  title?: string;
  templateKey?: CvTemplateKey;
  targetRole?: string | null;
  targetJobId?: string | null;
  cvData?: CvData;
  expectedVersion?: number;
}

export interface AiGenerateCvPayload {
  section?: AiGenerateSection;
  targetRole?: string | null;
  targetJobId?: string | null;
  experienceIndex?: number;
}

export const CV_TEMPLATE_OPTIONS: Array<{
  key: CvTemplateKey;
  name: string;
  badge: string;
  description: string;
  bestFor: string;
  sectionOrder: string[];
}> = [
  {
    key: "ATS_CLASSIC",
    name: "ATS Classic",
    badge: "Most Versatile",
    description:
      "Clean single-column chronological layout with standard section headings for universal ATS parsing.",
    bestFor: "All healthcare roles, general applications, and multi-hospital submissions",
    sectionOrder: [
      "Contact Information",
      "Professional Summary",
      "Work Experience",
      "Education",
      "Skills",
      "Certifications & Registrations",
      "Languages",
    ],
  },
  {
    key: "ATS_CLINICAL",
    name: "ATS Clinical",
    badge: "Clinical Focus",
    description:
      "Highlights clinical rotations, medical registrations, and specialized patient-care skills upfront.",
    bestFor: "Doctors, nurses, pharmacists, and allied health specialists",
    sectionOrder: [
      "Contact Information",
      "Professional Summary",
      "Certifications & Registrations",
      "Work Experience",
      "Skills",
      "Education",
      "Languages",
    ],
  },
  {
    key: "ATS_FRESHER",
    name: "ATS Fresher",
    badge: "Graduates & Trainees",
    description:
      "Education-first single-column structure tailored for recent healthcare graduates, interns, and trainees.",
    bestFor: "Freshers, medical interns, trainee nurses, and entry-level roles",
    sectionOrder: [
      "Contact Information",
      "Professional Summary",
      "Education",
      "Skills",
      "Certifications & Registrations",
      "Work Experience",
      "Languages",
    ],
  },
];
