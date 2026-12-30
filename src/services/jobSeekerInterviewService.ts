import { apiRequest } from "@/lib/api";

export interface JobSeekerInterviewItem {
  id: string;
  applicationId: string;
  applicationStatus: string;
  jobId: string;
  jobTitle: string;
  jobSpecialty: string;
  employerName: string;
  employerLogo: string;
  mode: "ONLINE" | "IN_PERSON" | "TELEPHONE";
  scheduledAt: string;
  durationMinutes: number;
  roundNumber: number;
  roundName: string;
  interviewerName: string;
  interviewerRole: string;
  location: string;
  meetingLink: string;
  contactPhone: string;
  instructions: string;
  status: "SCHEDULED" | "RESCHEDULED" | "COMPLETED" | "CANCELLED";
  cancelReason: string;
  candidateResponse: "PENDING" | "ACCEPTED" | "DECLINED" | "RESCHEDULE_REQUESTED";
  candidateResponseNote: string;
  requestedRescheduleAt: string | null;
}

export const jobSeekerInterviewService = {
  async listInterviews(params: {
    scope?: string;
    status?: string;
    page?: number;
    limit?: number;
  } = {}) {
    const query = new URLSearchParams();
    if (params.scope) query.set("scope", params.scope);
    if (params.status) query.set("status", params.status);
    if (params.page) query.set("page", String(params.page));
    if (params.limit) query.set("limit", String(params.limit));
    const qs = query.toString();
    const res = await apiRequest<{
      items: JobSeekerInterviewItem[];
      total: number;
      page: number;
      limit: number;
      totalPages: number;
    }>(`/job-seeker/interviews${qs ? `?${qs}` : ""}`);
    return res.data;
  },

  async respondToInterview(
    id: string,
    payload: {
      response: "ACCEPTED" | "DECLINED" | "RESCHEDULE_REQUESTED";
      note?: string;
      requestedRescheduleAt?: string;
    }
  ) {
    const res = await apiRequest<{
      id: string;
      candidateResponse: string;
      candidateResponseNote: string;
      requestedRescheduleAt: string | null;
    }>(`/job-seeker/interviews/${encodeURIComponent(id)}/respond`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    });
    return res.data;
  },
};
