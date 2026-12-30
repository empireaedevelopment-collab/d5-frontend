"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  CalendarClock,
  Video,
  MapPin,
  Phone,
  CheckCircle2,
  XCircle,
  Clock3,
  ExternalLink,
  Loader2,
  UserCheck,
  RefreshCw,
  X,
} from "lucide-react";
import {
  jobSeekerInterviewService,
  type JobSeekerInterviewItem,
} from "@/services/jobSeekerInterviewService";
import MiniInterviewCalendar from "@/components/dashboard/common/MiniInterviewCalendar";
import { notify } from "@/lib/notify";

const RESPONSE_BADGE: Record<string, string> = {
  PENDING: "bg-amber-50 text-amber-700 border-amber-200",
  ACCEPTED: "bg-emerald-50 text-emerald-700 border-emerald-200",
  DECLINED: "bg-red-50 text-red-700 border-red-200",
  RESCHEDULE_REQUESTED: "bg-sky-50 text-brand-deep-sky border-brand-soft-sky",
};

const STATUS_BADGE: Record<string, string> = {
  SCHEDULED: "bg-brand-ice-blue text-brand-primary",
  RESCHEDULED: "bg-amber-50 text-amber-700",
  COMPLETED: "bg-emerald-50 text-emerald-700",
  CANCELLED: "bg-slate-100 text-slate-500",
};

export default function JobSeekerInterviewsPage() {
  const [interviews, setInterviews] = useState<JobSeekerInterviewItem[]>([]);
  const [scope, setScope] = useState<"UPCOMING" | "HISTORY" | "ALL">("UPCOMING");
  const [loading, setLoading] = useState(true);
  const [submittingId, setSubmittingId] = useState<string | null>(null);

  // Reschedule / Decline modal state
  const [modalItem, setModalItem] = useState<JobSeekerInterviewItem | null>(null);
  const [modalAction, setModalAction] = useState<
    "DECLINED" | "RESCHEDULE_REQUESTED"
  >("RESCHEDULE_REQUESTED");
  const [preferredDateTime, setPreferredDateTime] = useState("");
  const [responseNote, setResponseNote] = useState("");

  const loadInterviews = useCallback(async () => {
    try {
      setLoading(true);
      const res = await jobSeekerInterviewService.listInterviews({
        scope,
        limit: 50,
      });
      setInterviews(res.items);
    } catch (err) {
      notify.error(
        err instanceof Error ? err.message : "Unable to load interviews."
      );
    } finally {
      setLoading(false);
    }
  }, [scope]);

  useEffect(() => {
    const id = window.setTimeout(() => void loadInterviews(), 0);
    return () => window.clearTimeout(id);
  }, [loadInterviews]);

  const calendarItems = useMemo(
    () =>
      interviews
        .filter((i) => i.status === "SCHEDULED" || i.status === "RESCHEDULED")
        .map((i) => ({
          id: i.id,
          title: `${i.roundName} · ${i.jobTitle}`,
          subtitle: i.employerName,
          scheduledAt: i.scheduledAt,
          href: i.meetingLink || "/job-seeker/applications",
        })),
    [interviews]
  );

  async function handleAccept(item: JobSeekerInterviewItem) {
    setSubmittingId(item.id);
    try {
      await jobSeekerInterviewService.respondToInterview(item.id, {
        response: "ACCEPTED",
      });
      notify.success("Interview attendance confirmed.");
      await loadInterviews();
    } catch (err) {
      notify.error(
        err instanceof Error ? err.message : "Unable to confirm interview."
      );
    } finally {
      setSubmittingId(null);
    }
  }

  async function handleModalSubmit() {
    if (!modalItem) return;
    if (modalAction === "RESCHEDULE_REQUESTED" && !preferredDateTime) {
      notify.error("Please select a preferred future date and time.");
      return;
    }
    setSubmittingId(modalItem.id);
    try {
      await jobSeekerInterviewService.respondToInterview(modalItem.id, {
        response: modalAction,
        note: responseNote.trim() || undefined,
        requestedRescheduleAt:
          modalAction === "RESCHEDULE_REQUESTED"
            ? new Date(preferredDateTime).toISOString()
            : undefined,
      });
      notify.success(
        modalAction === "RESCHEDULE_REQUESTED"
          ? "Reschedule request sent to employer."
          : "Interview declined."
      );
      setModalItem(null);
      setPreferredDateTime("");
      setResponseNote("");
      await loadInterviews();
    } catch (err) {
      notify.error(
        err instanceof Error ? err.message : "Unable to submit response."
      );
    } finally {
      setSubmittingId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-brand-dark sm:text-3xl">
          My Interviews
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Review interview rounds, confirm attendance, request reschedules, or
          join online meetings.
        </p>
      </div>

      {/* Scope Tabs */}
      <div className="flex flex-wrap items-center gap-2">
        {(
          [
            { key: "UPCOMING", label: "Upcoming" },
            { key: "HISTORY", label: "Past & Completed" },
            { key: "ALL", label: "All Interviews" },
          ] as const
        ).map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setScope(tab.key)}
            className={`rounded-xl px-4 py-2 text-xs font-semibold transition ${
              scope === tab.key
                ? "bg-brand-primary text-white"
                : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        {/* Interview List */}
        <div className="space-y-4">
          {loading ? (
            <div className="flex items-center justify-center rounded-2xl border border-slate-200 bg-white py-20 text-sm text-slate-500">
              <Loader2
                size={20}
                className="mr-2 animate-spin text-brand-secondary"
              />
              Loading your interviews...
            </div>
          ) : interviews.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-200 bg-white px-6 py-16 text-center">
              <CalendarClock size={38} className="mx-auto text-slate-300" />
              <h2 className="mt-3 text-base font-semibold text-brand-dark">
                No interviews in this view
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Scheduled interviews from employers will appear here.
              </p>
              <Link
                href="/job-seeker/applications"
                className="mt-4 inline-flex items-center rounded-xl bg-brand-primary px-4 py-2 text-xs font-semibold text-white"
              >
                View My Applications
              </Link>
            </div>
          ) : (
            interviews.map((item) => {
              const isActive =
                item.status === "SCHEDULED" || item.status === "RESCHEDULED";
              return (
                <article
                  key={item.id}
                  className="rounded-2xl border border-slate-200 bg-white p-5 transition hover:border-brand-soft-sky"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-full bg-brand-lavender px-2.5 py-0.5 text-[11px] font-semibold text-brand-primary">
                          Round {item.roundNumber}
                          {item.roundName && item.roundName !== `Round ${item.roundNumber}`
                            ? ` · ${item.roundName}`
                            : ""}
                        </span>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                            STATUS_BADGE[item.status] || "bg-slate-100 text-slate-600"
                          }`}
                        >
                          {item.status}
                        </span>
                        <span
                          className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                            RESPONSE_BADGE[item.candidateResponse] ||
                            "bg-slate-50 text-slate-600 border-slate-200"
                          }`}
                        >
                          Your Response: {item.candidateResponse.replace(/_/g, " ")}
                        </span>
                      </div>

                      <h2 className="mt-2 text-base font-bold text-brand-dark">
                        {item.jobTitle}
                      </h2>
                      <p className="text-xs text-slate-600">
                        {item.employerName} · {item.jobSpecialty}
                      </p>
                    </div>

                    {isActive &&
                      item.mode === "ONLINE" &&
                      item.meetingLink && (
                        <a
                          href={item.meetingLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-xl bg-brand-secondary px-4 py-2 text-xs font-semibold text-white hover:opacity-90"
                        >
                          Join Meeting
                          <ExternalLink size={13} />
                        </a>
                      )}
                  </div>

                  <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-slate-600">
                    <span className="inline-flex items-center gap-1.5">
                      <CalendarClock size={14} className="text-brand-primary" />
                      {new Date(item.scheduledAt).toLocaleString("en-IN")}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Clock3 size={14} className="text-slate-400" />
                      {item.durationMinutes} mins
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      {item.mode === "ONLINE" ? (
                        <Video size={14} className="text-brand-secondary" />
                      ) : item.mode === "TELEPHONE" ? (
                        <Phone size={14} className="text-brand-primary" />
                      ) : (
                        <MapPin size={14} className="text-brand-primary" />
                      )}
                      {item.mode === "ONLINE"
                        ? "Online Video"
                        : item.mode === "TELEPHONE"
                          ? `Telephone${item.contactPhone ? ` (${item.contactPhone})` : ""}`
                          : `In-Person${item.location ? `: ${item.location}` : ""}`}
                    </span>
                    {item.interviewerName && (
                      <span className="inline-flex items-center gap-1.5">
                        <UserCheck size={14} className="text-slate-400" />
                        {item.interviewerName}
                        {item.interviewerRole ? ` (${item.interviewerRole})` : ""}
                      </span>
                    )}
                  </div>

                  {item.instructions && (
                    <p className="mt-3 rounded-xl bg-slate-50 p-3 text-xs leading-5 text-slate-600">
                      <strong className="text-brand-dark">Instructions:</strong>{" "}
                      {item.instructions}
                    </p>
                  )}

                  {item.cancelReason && (
                    <p className="mt-2 rounded-xl bg-red-50 p-3 text-xs text-red-700">
                      <strong>Cancellation Reason:</strong> {item.cancelReason}
                    </p>
                  )}

                  {isActive && (
                    <div className="mt-4 flex flex-wrap gap-2 border-t border-slate-100 pt-3">
                      {item.candidateResponse !== "ACCEPTED" && (
                        <button
                          type="button"
                          disabled={submittingId === item.id}
                          onClick={() => void handleAccept(item)}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-brand-primary px-3.5 py-2 text-xs font-semibold text-white hover:bg-brand-indigo disabled:opacity-50"
                        >
                          <CheckCircle2 size={14} />
                          Accept
                        </button>
                      )}
                      <button
                        type="button"
                        disabled={submittingId === item.id}
                        onClick={() => {
                          setModalItem(item);
                          setModalAction("RESCHEDULE_REQUESTED");
                          setPreferredDateTime("");
                          setResponseNote("");
                        }}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-brand-dark hover:bg-slate-50"
                      >
                        <RefreshCw size={14} />
                        Request Reschedule
                      </button>
                      {item.candidateResponse !== "DECLINED" && (
                        <button
                          type="button"
                          disabled={submittingId === item.id}
                          onClick={() => {
                            setModalItem(item);
                            setModalAction("DECLINED");
                            setPreferredDateTime("");
                            setResponseNote("");
                          }}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2 text-xs font-semibold text-red-700 hover:bg-red-100"
                        >
                          <XCircle size={14} />
                          Decline
                        </button>
                      )}
                    </div>
                  )}
                </article>
              );
            })
          )}
        </div>

        {/* Calendar Sidebar */}
        <aside className="h-fit">
          <MiniInterviewCalendar
            interviews={calendarItems}
            viewAllHref="/job-seeker/applications"
          />
        </aside>
      </div>

      {/* Reschedule / Decline Modal */}
      {modalItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-brand-dark">
                {modalAction === "RESCHEDULE_REQUESTED"
                  ? "Request Interview Reschedule"
                  : "Decline Interview"}
              </h3>
              <button
                type="button"
                aria-label="Close modal"
                onClick={() => setModalItem(null)}
                className="rounded-lg p-1 text-slate-500 hover:bg-slate-100"
              >
                <X size={18} />
              </button>
            </div>
            <div className="mt-4 space-y-4">
              {modalAction === "RESCHEDULE_REQUESTED" && (
                <div>
                  <label className="text-xs font-medium text-slate-600">
                    Preferred New Date & Time *
                  </label>
                  <input
                    type="datetime-local"
                    value={preferredDateTime}
                    onChange={(e) => setPreferredDateTime(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
              )}
              <div>
                <label className="text-xs font-medium text-slate-600">
                  Note for Employer (optional)
                </label>
                <textarea
                  rows={3}
                  value={responseNote}
                  onChange={(e) => setResponseNote(e.target.value)}
                  placeholder="Share availability or reason..."
                  className="mt-1 w-full rounded-xl border border-slate-200 p-3 text-sm"
                />
              </div>
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setModalItem(null)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={submittingId === modalItem.id}
                onClick={() => void handleModalSubmit()}
                className="rounded-xl bg-brand-primary px-5 py-2 text-xs font-semibold text-white hover:bg-brand-indigo disabled:opacity-50"
              >
                {submittingId === modalItem.id ? "Submitting..." : "Submit"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
