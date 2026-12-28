import {
  UserRoundPlus,
  ShieldCheck,
  CreditCard,
  BriefcaseBusiness,
  Building2,
  BadgeCheck,
  ClipboardList,
  type LucideIcon,
} from "lucide-react";

export interface WorkflowStep {
  id: number;
  title: string;
  description: string;
  icon: LucideIcon;
}

export const jobSeekerSteps: WorkflowStep[] = [
  {
    id: 1,
    title: "Register",
    description:
      "Create your Dfivee Connect job seeker account in minutes using your healthcare email.",
    icon: UserRoundPlus,
  },
  {
    id: 2,
    title: "Complete Profile and Verification",
    description:
      "Add your qualifications, clinical experience, resume, and submit credentials for verification.",
    icon: ShieldCheck,
  },
  {
    id: 3,
    title: "Activate Membership",
    description:
      "Choose a 1, 2, or 3-month membership plan to unlock application quotas and featured visibility.",
    icon: CreditCard,
  },
  {
    id: 4,
    title: "Find and Apply for Jobs",
    description:
      "Browse verified hospital and clinic vacancies, apply directly, and track interviews.",
    icon: BriefcaseBusiness,
  },
];

export const employerSteps: WorkflowStep[] = [
  {
    id: 1,
    title: "Register Organization",
    description:
      "Set up your hospital, clinic, or healthcare institution profile with organization details.",
    icon: Building2,
  },
  {
    id: 2,
    title: "Get Verified",
    description:
      "Submit official registration documents so candidates can trust your verified employer badge.",
    icon: BadgeCheck,
  },
  {
    id: 3,
    title: "Activate Membership",
    description:
      "Select an employer membership plan to enable job postings, talent search, and messaging.",
    icon: CreditCard,
  },
  {
    id: 4,
    title: "Post Jobs and Recruit",
    description:
      "Publish healthcare vacancies, review verified applicants, schedule interviews, and hire.",
    icon: ClipboardList,
  },
];
