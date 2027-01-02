import { apiDownloadBlob, apiRequest } from "@/lib/api";
import type {
  AiGenerateCvPayload,
  AtsReport,
  GeneratedCv,
  ImportProfileCvPayload,
  ListCvsResponse,
  SaveToResumesPayload,
  UpdateCvPayload,
} from "@/types/cv";
import type { Resume } from "@/types/resume";

export const cvService = {
  listMyCvs() {
    return apiRequest<ListCvsResponse>("/job-seeker/cvs", {
      method: "GET",
    });
  },

  importProfileAndCreateDraft(payload: ImportProfileCvPayload = {}) {
    return apiRequest<GeneratedCv>("/job-seeker/cvs/import-profile", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  getCvById(cvId: string) {
    return apiRequest<GeneratedCv>(
      `/job-seeker/cvs/${encodeURIComponent(cvId)}`,
      {
        method: "GET",
      }
    );
  },

  updateCv(cvId: string, payload: UpdateCvPayload) {
    return apiRequest<GeneratedCv>(
      `/job-seeker/cvs/${encodeURIComponent(cvId)}`,
      {
        method: "PATCH",
        body: JSON.stringify(payload),
      }
    );
  },

  duplicateCv(cvId: string) {
    return apiRequest<GeneratedCv>(
      `/job-seeker/cvs/${encodeURIComponent(cvId)}/duplicate`,
      {
        method: "POST",
      }
    );
  },

  deleteCv(cvId: string) {
    return apiRequest<null>(
      `/job-seeker/cvs/${encodeURIComponent(cvId)}`,
      {
        method: "DELETE",
      }
    );
  },

  generateAiContent(cvId: string, payload: AiGenerateCvPayload) {
    return apiRequest<GeneratedCv>(
      `/job-seeker/cvs/${encodeURIComponent(cvId)}/ai-generate`,
      {
        method: "POST",
        body: JSON.stringify(payload),
        timeoutMs: 30_000,
      }
    );
  },

  runAtsCheck(cvId: string) {
    return apiRequest<AtsReport>(
      `/job-seeker/cvs/${encodeURIComponent(cvId)}/ats-check`,
      {
        method: "POST",
      }
    );
  },

  downloadPdf(cvId: string) {
    return apiDownloadBlob(
      `/job-seeker/cvs/${encodeURIComponent(cvId)}/export/pdf`,
      "Unable to export PDF."
    );
  },

  downloadDocx(cvId: string) {
    return apiDownloadBlob(
      `/job-seeker/cvs/${encodeURIComponent(cvId)}/export/docx`,
      "Unable to export DOCX."
    );
  },

  saveToResumes(cvId: string, payload: SaveToResumesPayload) {
    return apiRequest<Resume>(
      `/job-seeker/cvs/${encodeURIComponent(cvId)}/save-to-resumes`,
      {
        method: "POST",
        body: JSON.stringify(payload),
      }
    );
  },
};
