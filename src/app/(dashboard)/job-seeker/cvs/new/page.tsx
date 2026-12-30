import { Suspense } from "react";
import type { Metadata } from "next";
import CreateCvView from "@/components/dashboard/job-seeker/cvs/CreateCvView";

export const metadata: Metadata = {
  title: "Create CV | D5 Connect",
  description: "Create a general or job-specific ATS-friendly CV from your profile.",
  robots: { index: false, follow: false },
};

export default function CreateCvPage() {
  return (
    <Suspense fallback={<div className="h-64 animate-pulse rounded-2xl bg-white" />}>
      <CreateCvView />
    </Suspense>
  );
}
