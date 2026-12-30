"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  CalendarClock,
  Video,
  MapPin,
  Phone,
  CheckCircle2,
  XCircle,
  Loader2,
  RefreshCw,
  Bell,
  Plus,
  UserCheck,
  MessageSquareText,
  X,
} from "lucide-react";
import {
  employerService,
  type EmployerInterviewItem,
} from "@/services/employerService";
import MiniInterviewCalendar from "@/components/dashboard/common/MiniInterviewCalendar";
import { notify } from "@/lib/notify";

const RESPONSE_BADGE: Record<string, string> = {
  PENDING: "bg-amber-50 text-amber-700 border-amber-200",
  ACCEPTED: "bg-emerald-50 text-emerald-700 border-emerald-200",
  DECLINED: "bg-red-50 text-red-700 border-red-200",
  RESCHEDULE_REQUESTED: "bg-sky-50 text-brand-deep-sky border-brand-soft-sky",
};

const OUTCOME_BADGE: Record<string, string> = {
  PROCEED: "bg-emerald-50 text-emerald-700",
  HOLD: "bg-amber-50 text-amber-700",
  REJECT: "bg-red-50 text-red-700",
  SELECT: "bg-brand-ice-blue text-brand-primary",
};

export default function EmployerInterviewsPage() {
  const [interviews, setInterviews] = useState<EmployerInterviewItem[]>([]);
  const [scope, setScope] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);

  // Reschedule modal
  const [rescheduleItem, setRescheduleItem] =
    useState<EmployerInterviewItem | null>(null);
  const [newMode, setNewMode] = useState<"ONLINE" | "IN_PERSON" | "TELEPHONE">(
    "ONLINE"
  );
  const [newDateTime, setNewDateTime] = useState("");
  const [newDuration, setNewDuration] = useState("45");
  const [newLink, setNewLink] = useState("");
  const [newLocation, setNewLocation] = useState("");
  const [newPhone, setNewPhone] = useState("");
  const [newInterviewerName, setNewInterviewerName] = useState("");
  const [newInstructions, setNewInstructions] = useState("");

  // Complete & Feedback modal
  const [completeItem, setCompleteItem] =
    useState<EmployerInterviewItem | null>(null);
  const [outcome, setOutcome] = useState<
    "PROCEED" | "HOLD" | "REJECT" | "SELECT"
  >("PROCEED");
  const [feedback, setFeedback] = useState("");

  // Next Round modal
  const [nextRoundBase, setNextRoundBase] =
    useState<EmployerInterviewItem | null>(null);
  const [nrMode, setNrMode] = useState<"ONLINE" | "IN_PERSON" | "TELEPHONE">(
    "ONLINE"
  );
  const [nrDateTime, setNrDateTime] = useState("");
  const [nrDuration, setNrDuration] = useState("45");
  const [nrRoundName, setNrRoundName] = useState("");
  const [nrInterviewerName, setNrInterviewerName] = useState("");
  const [nrLink, setNrLink] = useState("");
  const [nrLocation, setNrLocation] = useState("");
  const [nrPhone, setNrPhone] = useState("");
  const [nrInstructions, setNrInstructions] = useState("");

  const loadInterviews = useCallback(async () => {
    try {
      setLoading(true);
      const res = await employerService.listInterviews({
        scope: scope === "ALL" ? undefined : scope,
        status: statusFilter || undefined,
      });
      setInterviews(res.items);
    } catch (err) {
      notify.error(
        err instanceof Error ? err.message : "Unable to load interviews."
      );
    } finally {
      setLoading(false);
    }
  }, [scope, statusFilter]);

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
          title: `R${i.roundNumber} · ${i.candidateName}`,
          subtitle: i.jobTitle,
          scheduledAt: i.scheduledAt,
          href: i.meetingLink || "/employer/applications",
        })),
    [interviews]
  );

  async function handleCompleteSubmit() {
    if (!completeItem) return;
    setBusyId(completeItem.id);
    try {
      await employerService.completeInterview(completeItem.id, {
        outcome,
        employerFeedback: feedback.trim() || undefined,
      });
      setCompleteItem(null);
      setFeedback("");
      await loadInterviews();
      notify.success("Interview completed and feedback saved.");
    } catch (err) {
      notify.error(
        err instanceof Error ? err.message : "Unable to complete interview."
      );
    } finally {
      setBusyId(null);
    }
  }

  async function handleCancel(id: string) {
    const reason = window.prompt("Optional cancellation reason:") || undefined;
    setBusyId(id);
    try {
      await employerService.cancelInterview(id, reason);
      await loadInterviews();
      notify.success("Interview cancelled and candidate notified.");
    } catch (err) {
      notify.error(
        err instanceof Error ? err.message : "Unable to cancel interview."
      );
    } finally {
      setBusyId(null);
    }
  }

  async function handleRemind(id: string) {
    setBusyId(id);
    try {
      await employerService.sendInterviewReminder(id);
      await loadInterviews();
      notify.success("Reminder notification sent to candidate.");
    } catch (err) {
      notify.error(
        err instanceof Error ? err.message : "Unable to send reminder."
      );
    } finally {
      setBusyId(null);
    }
  }

  async function handleReschedule() {
    if (!rescheduleItem || !newDateTime) return;
    setBusyId(rescheduleItem.id);
    try {
      await employerService.rescheduleInterview(rescheduleItem.id, {
        mode: newMode,
        scheduledAt: new Date(newDateTime).toISOString(),
        durationMinutes: Number(newDuration) || 45,
        meetingLink: newLink.trim() || undefined,
        location: newLocation.trim() || undefined,
        contactPhone: newPhone.trim() || undefined,
        interviewerName: newInterviewerName.trim() || undefined,
        instructions: newInstructions.trim() || undefined,
      });
      setRescheduleItem(null);
      await loadInterviews();
      notify.success("Interview rescheduled. Candidate notified to reconfirm.");
    } catch (err) {
      notify.error(
        err instanceof Error ? err.message : "Unable to reschedule interview."
      );
    } finally {
      setBusyId(null);
    }
  }

  async function handleScheduleNextRound() {
    if (!nextRoundBase || !nrDateTime) return;
    setBusyId(nextRoundBase.id);
    try {
      await employerService.scheduleInterview({
        applicationId: nextRoundBase.applicationId,
        mode: nrMode,
        scheduledAt: new Date(nrDateTime).toISOString(),
        durationMinutes: Number(nrDuration) || 45,
        roundNumber: nextRoundBase.roundNumber + 1,
        roundName: nrRoundName.trim() || undefined,
        interviewerName: nrInterviewerName.trim() || undefined,
        meetingLink: nrLink.trim() || undefined,
        location: nrLocation.trim() || undefined,
        contactPhone: nrPhone.trim() || undefined,
        instructions: nrInstructions.trim() || undefined,
      });
      setNextRoundBase(null);
      setNrDateTime("");
      setNrRoundName("");
      setNrInterviewerName("");
      setNrLink("");
      setNrLocation("");
      setNrPhone("");
      setNrInstructions("");
      await loadInterviews();
      notify.success(
        `Round ${nextRoundBase.roundNumber + 1} scheduled successfully.`
      );
    } catch (err) {
      notify.error(
        err instanceof Error ? err.message : "Unable to schedule next round."
      );
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-brand-dark sm:text-3xl">
          Interview Management
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Manage multi-round interviews, candidate confirmations, reminders, and
          private evaluation feedback.
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4">
        <div className="flex flex-wrap gap-2">
          {["ALL", "UPCOMING", "HISTORY"].map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setScope(s)}
              className={`rounded-xl px-4 py-2 text-xs font-semibold transition ${scope === s
                ? "bg-brand-primary text-white"
                : "bg-slate-50 text-slate-600 hover:bg-slate-100"
                }`}
            >
              {s === "ALL"
                ? "All Interviews"
                : s === "UPCOMING"
                  ? "Upcoming"
                  : "History"}
            </button>
          ))}
        </div>
        <select
          aria-label="Filter by interview status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-brand-dark"
        >
          <option value="">All Statuses</option>
          <option value="SCHEDULED">Scheduled</option>
          <option value="RESCHEDULED">Rescheduled</option>
          <option value="COMPLETED">Completed</option>
          <option value="CANCELLED">Cancelled</option>
        </select>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        {/* Interview List */}
        <div>
          {loading ? (
            <div className="flex items-center justify-center rounded-2xl border border-slate-200 bg-white py-20 text-sm text-slate-500">
              <Loader2
                size={20}
                className="mr-2 animate-spin text-brand-secondary"
              />
              Loading interviews...
            </div>
          ) : interviews.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-200 bg-white px-6 py-16 text-center">
              <CalendarClock size={36} className="mx-auto text-slate-300" />
              <p className="mt-3 text-sm font-medium text-slate-600">
                No interviews found. Schedule an interview for a shortlisted
                candidate from the Applications page.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {interviews.map((item) => {
                const isActive =
                  item.status === "SCHEDULED" || item.status === "RESCHEDULED";
                return (
                  <div
                    key={item.id}
                    className="rounded-2xl border border-slate-200 bg-white p-5 transition hover:border-brand-soft-sky"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div className="space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="rounded-full bg-brand-lavender px-2.5 py-0.5 text-[11px] font-semibold text-brand-primary">
                            Round {item.roundNumber}
                            {item.roundName &&
                              item.roundName !== `Round ${item.roundNumber}`
                              ? ` · ${item.roundName}`
                              : ""}
                          </span>
                          <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-700">
                            {item.status}
                          </span>
                          <span
                            className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${RESPONSE_BADGE[item.candidateResponse] ||
                              "bg-slate-50 text-slate-600 border-slate-200"
                              }`}
                          >
                            Candidate:{" "}
                            {item.candidateResponse.replace(/_/g, " ")}
                          </span>
                          {item.outcome && (
                            <span
                              className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${OUTCOME_BADGE[item.outcome] ||
                                "bg-slate-100 text-slate-700"
                                }`}
                            >
                              Outcome: {item.outcome}
                            </span>
                          )}
                        </div>

                        <h2 className="text-base font-bold text-brand-dark">
                          {item.candidateName}
                        </h2>
                        <p className="text-xs text-slate-500">
                          {item.jobTitle} · {item.candidateDesignation}
                        </p>

                        <div className="flex flex-wrap items-center gap-4 pt-1 text-xs text-slate-600">
                          <span className="inline-flex items-center gap-1">
                            <CalendarClock
                              size={14}
                              className="text-brand-secondary"
                            />
                            {new Date(item.scheduledAt).toLocaleString("en-IN")}{" "}
                            ({item.durationMinutes} min)
                          </span>
                          <span className="inline-flex items-center gap-1">
                            {item.mode === "ONLINE" ? (
                              <Video size={14} />
                            ) : item.mode === "TELEPHONE" ? (
                              <Phone size={14} />
                            ) : (
                              <MapPin size={14} />
                            )}
                            {item.mode === "ONLINE"
                              ? item.meetingLink || "Online"
                              : item.mode === "TELEPHONE"
                                ? item.contactPhone || "Telephone"
                                : item.location || "In Person"}
                          </span>
                          {item.interviewerName && (
                            <span className="inline-flex items-center gap-1">
                              <UserCheck size={14} />
                              {item.interviewerName}
                              {item.interviewerRole
                                ? ` (${item.interviewerRole})`
                                : ""}
                            </span>
                          )}
                        </div>

                        {item.candidateResponse === "RESCHEDULE_REQUESTED" && (
                          <div className="mt-2 rounded-xl border border-brand-soft-sky bg-brand-ice-blue p-3 text-xs text-brand-dark">
                            <strong>Candidate requested reschedule:</strong>{" "}
                            {item.requestedRescheduleAt
                              ? new Date(
                                item.requestedRescheduleAt
                              ).toLocaleString("en-IN")
                              : "See note"}
                            {item.candidateResponseNote
                              ? ` — "${item.candidateResponseNote}"`
                              : ""}
                          </div>
                        )}

                        {item.employerFeedback && (
                          <div className="mt-2 rounded-xl bg-slate-50 p-3 text-xs text-slate-700">
                            <span className="inline-flex items-center gap-1 font-semibold text-brand-dark">
                              <MessageSquareText size={13} />
                              Private Employer Feedback:
                            </span>{" "}
                            {item.employerFeedback}
                          </div>
                        )}
                      </div>

                      <div className="flex flex-wrap gap-2">
                        {isActive && (
                          <>
                            <button
                              type="button"
                              disabled={busyId === item.id}
                              onClick={() => void handleRemind(item.id)}
                              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                            >
                              <Bell size={13} />
                              Remind
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setRescheduleItem(item);
                                setNewMode(item.mode);
                                setNewDateTime("");
                                setNewDuration(String(item.durationMinutes));
                                setNewLink(item.meetingLink || "");
                                setNewLocation(item.location || "");
                                setNewPhone(item.contactPhone || "");
                                setNewInterviewerName(
                                  item.interviewerName || ""
                                );
                                setNewInstructions(item.instructions || "");
                              }}
                              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                            >
                              <RefreshCw size={13} />
                              Reschedule
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setCompleteItem(item);
                                setOutcome("PROCEED");
                                setFeedback(item.employerFeedback || "");
                              }}
                              className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-100"
                            >
                              <CheckCircle2 size={13} />
                              Complete
                            </button>
                            <button
                              type="button"
                              disabled={busyId === item.id}
                              onClick={() => void handleCancel(item.id)}
                              className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-100"
                            >
                              <XCircle size={13} />
                              Cancel
                            </button>
                          </>
                        )}
                        {item.status === "COMPLETED" &&
                          item.outcome === "PROCEED" && (
                            <button
                              type="button"
                              onClick={() => {
                                setNextRoundBase(item);
                                setNrMode(item.mode);
                                setNrDateTime("");
                                setNrDuration(String(item.durationMinutes));
                                setNrRoundName("");
                                setNrInterviewerName(
                                  item.interviewerName || ""
                                );
                                setNrLink(item.meetingLink || "");
                                setNrLocation(item.location || "");
                                setNrPhone(item.contactPhone || "");
                                setNrInstructions("");
                              }}
                              className="inline-flex items-center gap-1 rounded-lg bg-brand-primary px-3 py-1.5 text-xs font-semibold text-white hover:bg-brand-indigo"
                            >
                              <Plus size={13} />
                              Schedule Round {item.roundNumber + 1}
                            </button>
                          )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Calendar Sidebar */}
        <aside className="h-fit">
          <MiniInterviewCalendar
            interviews={calendarItems}
            viewAllHref="/employer/applications"
          />
        </aside>
      </div>

      {/* Reschedule Modal */}
      {rescheduleItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="max-h-[90dvh] w-full max-w-md overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="text-lg font-semibold text-brand-dark">
                Reschedule — {rescheduleItem.candidateName}
              </h2>
              <button
                type="button"
                aria-label="Close"
                onClick={() => setRescheduleItem(null)}
                className="rounded-lg p-1 text-slate-500 hover:bg-slate-100"
              >
                <X size={18} />
              </button>
            </div>
            <div className="mt-4 space-y-3 text-sm">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-medium text-slate-600">
                    Mode
                  </label>
                  <select
                    value={newMode}
                    onChange={(e) =>
                      setNewMode(
                        e.target.value as "ONLINE" | "IN_PERSON" | "TELEPHONE"
                      )
                    }
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  >
                    <option value="ONLINE">Online</option>
                    <option value="IN_PERSON">In Person</option>
                    <option value="TELEPHONE">Telephone</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-medium text-slate-600">
                    Duration (mins)
                  </label>
                  <input
                    type="number"
                    min={10}
                    max={240}
                    value={newDuration}
                    onChange={(e) => setNewDuration(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="text-xs font-medium text-slate-600">
                  New Date & Time *
                </label>
                <input
                  type="datetime-local"
                  value={newDateTime}
                  onChange={(e) => setNewDateTime(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              {newMode === "ONLINE" ? (
                <div>
                  <label className="text-xs font-medium text-slate-600">
                    External Meeting Link *
                  </label>
                  <input
                    type="url"
                    value={newLink}
                    onChange={(e) => setNewLink(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
              ) : newMode === "IN_PERSON" ? (
                <div>
                  <label className="text-xs font-medium text-slate-600">
                    Location *
                  </label>
                  <input
                    value={newLocation}
                    onChange={(e) => setNewLocation(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
              ) : (
                <div>
                  <label className="text-xs font-medium text-slate-600">
                    Contact Phone *
                  </label>
                  <input
                    type="tel"
                    value={newPhone}
                    onChange={(e) => setNewPhone(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
              )}
              <div>
                <label className="text-xs font-medium text-slate-600">
                  Interviewer Name
                </label>
                <input
                  value={newInterviewerName}
                  onChange={(e) => setNewInterviewerName(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-slate-600">
                  Instructions
                </label>
                <textarea
                  rows={2}
                  value={newInstructions}
                  onChange={(e) => setNewInstructions(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 p-2.5 text-sm"
                />
              </div>
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setRescheduleItem(null)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold"
              >
                Close
              </button>
              <button
                type="button"
                disabled={!newDateTime || busyId === rescheduleItem.id}
                onClick={() => void handleReschedule()}
                className="rounded-xl bg-brand-primary px-4 py-2 text-xs font-semibold text-white disabled:opacity-50"
              >
                Save Reschedule
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Complete & Private Feedback Modal */}
      {completeItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="text-lg font-semibold text-brand-dark">
                Complete Round {completeItem.roundNumber}
              </h2>
              <button
                type="button"
                aria-label="Close"
                onClick={() => setCompleteItem(null)}
                className="rounded-lg p-1 text-slate-500 hover:bg-slate-100"
              >
                <X size={18} />
              </button>
            </div>
            <div className="mt-4 space-y-3">
              <div>
                <label className="text-xs font-medium text-slate-600">
                  Outcome
                </label>
                <select
                  value={outcome}
                  onChange={(e) =>
                    setOutcome(
                      e.target.value as "PROCEED" | "HOLD" | "REJECT" | "SELECT"
                    )
                  }
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                >
                  <option value="PROCEED">Proceed to Next Round</option>
                  <option value="SELECT">Select Candidate</option>
                  <option value="HOLD">Hold / Under Review</option>
                  <option value="REJECT">Reject</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-medium text-slate-600">
                  Private Employer Feedback (never shared with candidate)
                </label>
                <textarea
                  rows={4}
                  value={feedback}
                  onChange={(e) => setFeedback(e.target.value)}
                  placeholder="Clinical knowledge, communication, availability notes..."
                  className="mt-1 w-full rounded-xl border border-slate-200 p-3 text-sm"
                />
              </div>
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setCompleteItem(null)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={busyId === completeItem.id}
                onClick={() => void handleCompleteSubmit()}
                className="rounded-xl bg-brand-primary px-5 py-2 text-xs font-semibold text-white disabled:opacity-50"
              >
                Save & Complete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Schedule Next Round Modal */}
      {nextRoundBase && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="max-h-[90dvh] w-full max-w-md overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="text-lg font-semibold text-brand-dark">
                Schedule Round {nextRoundBase.roundNumber + 1} —{" "}
                {nextRoundBase.candidateName}
              </h2>
              <button
                type="button"
                aria-label="Close"
                onClick={() => setNextRoundBase(null)}
                className="rounded-lg p-1 text-slate-500 hover:bg-slate-100"
              >
                <X size={18} />
              </button>
            </div>
            <div className="mt-4 space-y-3 text-sm">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-medium text-slate-600">
                    Mode
                  </label>
                  <select
                    value={nrMode}
                    onChange={(e) =>
                      setNrMode(
                        e.target.value as "ONLINE" | "IN_PERSON" | "TELEPHONE"
                      )
                    }
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  >
                    <option value="ONLINE">Online</option>
                    <option value="IN_PERSON">In Person</option>
                    <option value="TELEPHONE">Telephone</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-medium text-slate-600">
                    Duration (mins)
                  </label>
                  <input
                    type="number"
                    min={10}
                    max={240}
                    value={nrDuration}
                    onChange={(e) => setNrDuration(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-medium text-slate-600">
                    Round Name
                  </label>
                  <input
                    value={nrRoundName}
                    onChange={(e) => setNrRoundName(e.target.value)}
                    placeholder={`Round ${nextRoundBase.roundNumber + 1}`}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-slate-600">
                    Interviewer
                  </label>
                  <input
                    value={nrInterviewerName}
                    onChange={(e) => setNrInterviewerName(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="text-xs font-medium text-slate-600">
                  Date & Time *
                </label>
                <input
                  type="datetime-local"
                  value={nrDateTime}
                  onChange={(e) => setNrDateTime(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              {nrMode === "ONLINE" ? (
                <div>
                  <label className="text-xs font-medium text-slate-600">
                    External Meeting Link *
                  </label>
                  <input
                    type="url"
                    value={nrLink}
                    onChange={(e) => setNrLink(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
              ) : nrMode === "IN_PERSON" ? (
                <div>
                  <label className="text-xs font-medium text-slate-600">
                    Location *
                  </label>
                  <input
                    value={nrLocation}
                    onChange={(e) => setNrLocation(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
              ) : (
                <div>
                  <label className="text-xs font-medium text-slate-600">
                    Contact Phone *
                  </label>
                  <input
                    type="tel"
                    value={nrPhone}
                    onChange={(e) => setNrPhone(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
              )}
              <div>
                <label className="text-xs font-medium text-slate-600">
                  Instructions
                </label>
                <textarea
                  rows={2}
                  value={nrInstructions}
                  onChange={(e) => setNrInstructions(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 p-2.5 text-sm"
                />
              </div>
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setNextRoundBase(null)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={!nrDateTime || busyId === nextRoundBase.id}
                onClick={() => void handleScheduleNextRound()}
                className="rounded-xl bg-brand-primary px-5 py-2 text-xs font-semibold text-white disabled:opacity-50"
              >
                Schedule Round {nextRoundBase.roundNumber + 1}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
