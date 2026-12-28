"use client";

import { useCallback, useEffect, useState } from "react";
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Gift,
  Loader2,
  Share2,
  Users,
} from "lucide-react";
import {
  referralService,
  type MemberReferralDashboard,
} from "@/services/referralService";
import { notify } from "@/lib/notify";

function formatLabel(value: string) {
  return value.replaceAll("_", " ");
}

export default function MemberReferralsView() {
  const [data, setData] = useState<MemberReferralDashboard | null>(null);
  const [loading, setLoading] = useState(true);
  const [redeemingId, setRedeemingId] = useState<string | null>(null);
  const [copiedType, setCopiedType] = useState<"code" | "link" | null>(null);
  const [feedback, setFeedback] = useState("");
  const [error, setError] = useState("");

  const loadData = useCallback(async () => {
    setError("");
    try {
      const res = await referralService.getMyDashboard();
      setData(res.data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to load referral dashboard."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const id = window.setTimeout(() => void loadData(), 0);
    return () => window.clearTimeout(id);
  }, [loadData]);

  async function copyText(text: string, type: "code" | "link") {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedType(type);
      notify.info(
        type === "code" ? "Referral code copied" : "Referral link copied",
        "Share it with colleagues to earn referral rewards."
      );
      window.setTimeout(() => setCopiedType(null), 1800);
    } catch {
      setFeedback(text);
    }
  }

  function handleWhatsAppShare() {
    if (!data) return;
    const text = `Join Dfivee Connect for healthcare jobs & hiring! Use my referral code ${data.code} or sign up here: ${data.referralLink}`;
    window.open(
      `https://wa.me/?text=${encodeURIComponent(text)}`,
      "_blank",
      "noopener,noreferrer"
    );
  }

  async function handleRedeem(rewardId: string) {
    setRedeemingId(rewardId);
    setError("");
    setFeedback("");
    const idempotencyKey =
      typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
        ? `redeem-${crypto.randomUUID()}`
        : undefined;
    try {
      await referralService.redeemReward(rewardId, idempotencyKey);
      setFeedback("Reward redeemed successfully.");
      notify.success(
        "Reward redeemed",
        "Your referral reward has been applied to your account."
      );
      await loadData();
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Unable to redeem reward.";
      setError(msg);
      notify.error("Redemption failed", msg);
    } finally {
      setRedeemingId(null);
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center rounded-2xl border border-slate-200 bg-white py-16 text-sm text-slate-500">
        <Loader2 size={18} className="mr-2 animate-spin text-[#06B59A]" />
        Loading your referral dashboard...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight text-[#0C0671]">
            Refer &amp; Earn
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Invite healthcare professionals and employers to Dfivee Connect and
            earn membership rewards when they subscribe.
          </p>
        </div>
        {data && !data.isProgramActive && (
          <span className="rounded-full bg-amber-50 px-3.5 py-1.5 text-xs font-semibold text-amber-800 border border-amber-200">
            Programme rules are currently being finalized by Admin
          </span>
        )}
      </div>

      {feedback && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
          <CheckCircle2 size={18} />
          <span>{feedback}</span>
        </div>
      )}

      {error && (
        <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      {data && (
        <>
          {/* Share Card */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <div className="grid gap-6 lg:grid-cols-2 lg:items-center">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#06B59A]">
                  Your Unique Referral Code
                </p>
                <div className="mt-2 flex flex-wrap items-center gap-3">
                  <span className="rounded-xl border border-[#484DA0]/25 bg-[#EEEDF8] px-4 py-2.5 font-mono text-xl font-bold tracking-widest text-[#0C0671]">
                    {data.code}
                  </span>
                  <button
                    type="button"
                    onClick={() => void copyText(data.code, "code")}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    {copiedType === "code" ? (
                      <Check size={14} className="text-[#06B59A]" />
                    ) : (
                      <Copy size={14} />
                    )}
                    {copiedType === "code" ? "Code Copied" : "Copy Code"}
                  </button>
                </div>
              </div>

              <div className="space-y-2">
                <p className="text-xs font-semibold text-slate-600">
                  Share Referral Link
                </p>
                <div className="flex flex-wrap gap-2">
                  <input
                    readOnly
                    value={data.referralLink}
                    className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-[#F6F7FB] px-3 py-2 text-xs text-slate-700"
                  />
                  <button
                    type="button"
                    onClick={() => void copyText(data.referralLink, "link")}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#0C0671] px-4 py-2 text-xs font-semibold text-white hover:bg-[#484DA0]"
                  >
                    {copiedType === "link" ? (
                      <Check size={14} />
                    ) : (
                      <Copy size={14} />
                    )}
                    {copiedType === "link" ? "Copied" : "Copy Link"}
                  </button>
                  <button
                    type="button"
                    onClick={handleWhatsAppShare}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#06B59A] px-4 py-2 text-xs font-semibold text-white hover:opacity-90"
                  >
                    <Share2 size={14} />
                    WhatsApp
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Stats */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                label: "Total Referrals",
                value: data.stats.totalReferrals,
                icon: Users,
              },
              {
                label: "Successful Referrals",
                value: data.stats.successfulReferrals,
                icon: CheckCircle2,
              },
              {
                label: "Pending Referrals",
                value: data.stats.pendingReferrals,
                icon: Clock,
              },
              {
                label: "Approved Rewards",
                value: data.stats.approvedRewardsCount,
                icon: Gift,
              },
            ].map((stat) => {
              const Icon = stat.icon;
              return (
                <div
                  key={stat.label}
                  className="rounded-2xl border border-slate-200 bg-white p-5"
                >
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-medium text-slate-500">
                      {stat.label}
                    </p>
                    <Icon size={18} className="text-[#06B59A]" />
                  </div>
                  <p className="mt-2 text-2xl font-bold text-[#0C0671]">
                    {stat.value}
                  </p>
                </div>
              );
            })}
          </div>

          {/* Rewards & Redemption */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
            <h2 className="text-lg font-semibold text-[#0C0671]">
              Your Rewards &amp; Redemption
            </h2>
            {data.rewards.length === 0 ? (
              <p className="text-sm text-slate-500">
                No rewards earned yet. Rewards appear once your referred user
                completes an eligible paid membership (and organization
                verification for employers).
              </p>
            ) : (
              <div className="space-y-3">
                {data.rewards.map((rw) => (
                  <div
                    key={rw.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 p-4"
                  >
                    <div>
                      <p className="text-sm font-semibold text-[#0C0671]">
                        {formatLabel(rw.rewardType)} — {rw.rewardValue}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-500">
                        Status: <span className="font-semibold">{rw.status}</span>
                        {rw.expiresAt
                          ? ` · Expires ${new Date(rw.expiresAt).toLocaleDateString("en-IN")}`
                          : ""}
                      </p>
                    </div>
                    {rw.status === "APPROVED" && rw.remainingValue > 0 && (
                      <button
                        type="button"
                        disabled={redeemingId === rw.id}
                        onClick={() => void handleRedeem(rw.id)}
                        className="rounded-xl bg-[#06B59A] px-4 py-2 text-xs font-semibold text-white hover:opacity-90 disabled:opacity-50"
                      >
                        {redeemingId === rw.id ? "Redeeming..." : "Redeem Reward"}
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Referral History */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
            <h2 className="text-lg font-semibold text-[#0C0671]">
              Referral History
            </h2>
            {data.referrals.length === 0 ? (
              <p className="text-sm text-slate-500">
                You haven&apos;t referred anyone yet. Share your link above to get
                started.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 text-xs text-slate-500">
                      <th className="py-2.5 pr-4">Referred User</th>
                      <th className="py-2.5 pr-4">Role</th>
                      <th className="py-2.5 pr-4">Purchase</th>
                      <th className="py-2.5 pr-4">Status</th>
                      <th className="py-2.5">Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.referrals.map((ref) => (
                      <tr key={ref.id} className="border-b border-slate-100">
                        <td className="py-3 pr-4 font-medium text-[#0C0671]">
                          {ref.referredUser.fullName}
                        </td>
                        <td className="py-3 pr-4 text-xs text-slate-600">
                          {formatLabel(ref.referredUser.role)}
                        </td>
                        <td className="py-3 pr-4 text-xs text-slate-600">
                          {formatLabel(ref.purchaseStatus)}
                        </td>
                        <td className="py-3 pr-4">
                          <span className="rounded-full bg-[#EEEDF8] px-2.5 py-1 text-[11px] font-semibold text-[#0C0671]">
                            {ref.status}
                          </span>
                        </td>
                        <td className="py-3 text-xs text-slate-500">
                          {new Date(ref.createdAt).toLocaleDateString("en-IN")}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}

