
import { apiDownloadBlob, apiRequest } from "@/lib/api";

import type {
  Resume,
  UpdateResumePayload,
} from "@/types/resume";

export const resumeService = {
  // Get all resumes

  getResumes() {
    return apiRequest<Resume[]>("/job-seeker/resumes");
  },

  // Get resume details

  getResumeDetails(resumeId: string) {
    return apiRequest<Resume>(
      `/job-seeker/resumes/${encodeURIComponent(resumeId)}`
    );
  },

  // Upload resume

  uploadResume(file: File, name: string) {
    const formData = new FormData();

    formData.append("resume", file);
    formData.append("name", name);

    return apiRequest<Resume>(
      "/job-seeker/resumes",
      {
        method: "POST",
        body: formData,
      }
    );
  },

  // Update resume information

  updateResume(
    resumeId: string,
    payload: UpdateResumePayload
  ) {
    return apiRequest<Resume>(
      `/job-seeker/resumes/${encodeURIComponent(resumeId)}`,
      {
        method: "PATCH",
        body: JSON.stringify(payload),
      }
    );
  },

  // Set default resume

  setDefaultResume(resumeId: string) {
    return apiRequest<Resume>(
      `/job-seeker/resumes/${encodeURIComponent(resumeId)}/default`,
      {
        method: "PATCH",
      }
    );
  },

  // Delete resume

  deleteResume(resumeId: string) {
    return apiRequest<null>(
      `/job-seeker/resumes/${encodeURIComponent(resumeId)}`,
      {
        method: "DELETE",
      }
    );
  },

  // Download or preview resume

  async downloadResume(resumeId: string, preview = false) {
    const query = preview ? "?preview=true" : "";
    return apiDownloadBlob(
      `/job-seeker/resumes/${encodeURIComponent(resumeId)}/download${query}`,
      "Unable to access resume file."
    );
  },

  // Re-upload file for an existing resume (preserves ID and applications)

  reuploadResume(resumeId: string, file: File) {
    const formData = new FormData();
    formData.append("resume", file);

    return apiRequest<Resume>(
      `/job-seeker/resumes/${encodeURIComponent(resumeId)}/reupload`,
      {
        method: "POST",
        body: formData,
      }
    );
  },

  // Regenerate PDF file from matching saved CV

  regenerateResume(resumeId: string) {
    return apiRequest<Resume>(
      `/job-seeker/resumes/${encodeURIComponent(resumeId)}/regenerate`,
      {
        method: "POST",
      }
    );
  },
};
