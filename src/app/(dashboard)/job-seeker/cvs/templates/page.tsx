import { Suspense } from "react";
import type { Metadata } from "next";
import CvTemplatesView from "@/components/dashboard/job-seeker/cvs/CvTemplatesView";

export const metadata: Metadata = {
  title: "CV Templates | D5 Connect",
  description: "Choose an ATS-friendly single-column CV template.",
  robots: { index: false, follow: false },
};

export default function CvTemplatesPage() {
  return (
    <Suspense fallback={<div className="h-64 animate-pulse rounded-2xl bg-white" />}>
      <CvTemplatesView />
    </Suspense>
  );
}
