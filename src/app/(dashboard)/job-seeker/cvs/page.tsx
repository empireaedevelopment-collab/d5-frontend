import type { Metadata } from "next";
import MyCvsView from "@/components/dashboard/job-seeker/cvs/MyCvsView";

export const metadata: Metadata = {
  title: "My CVs | D5 Connect",
  description: "Manage your ATS-friendly CVs and AI usage.",
  robots: { index: false, follow: false },
};

export default function MyCvsPage() {
  return <MyCvsView />;
}
