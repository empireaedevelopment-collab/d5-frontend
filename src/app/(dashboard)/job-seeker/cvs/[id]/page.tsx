import type { Metadata } from "next";
import CvEditorView from "@/components/dashboard/job-seeker/cvs/CvEditorView";

export const metadata: Metadata = {
  title: "Edit CV | D5 Connect",
  description: "Edit your ATS-friendly CV with live A4 preview.",
  robots: { index: false, follow: false },
};

export default async function EditCvPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <CvEditorView cvId={id} />;
}
