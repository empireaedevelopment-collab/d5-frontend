"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Gift,
  Loader2,
  RotateCcw,
  Save,
  ShieldCheck,
  Users,
} from "lucide-react";
import {
  referralService,
  type AdminReferralOverview,
  type AdminReferralRule,
  type ReferralRewardType,
} from "@/services/referralService";

const REWARD_TYPE_LABELS: Record<ReferralRewardType, string> = {
  MEMBERSHIP_DISCOUNT: "Membership Discount",
  PLATFORM_CREDITS: "Platform Credits / Points",
  EXTRA_JOB_APPLICATIONS: "Additional Job Applications",
  EXTRA_JOB_POSTINGS: "Additional Job Postings",
  MEMBERSHIP_EXTENSION: "Membership Extension (Days)",
};

function formatLabel(value: string) {
  return value.replaceAll("_", " ");
}

export default function AdminReferralsPage() {
  const [data, setData] = useState<AdminReferralOverview | null>(null);
  const [programActive, setProgramActive] = useState(false);
  const [rules, setRules] = useState<AdminReferralRule[]>([]);
  const [loading, setLoading] = useState(true);
  const [savingRules, setSavingRules] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const loadOverview = useCallback(async () => {
    setError("");
    try {
      const res = await referralService.adminGetOverview();
      setData(res.data);
      setProgramActive(res.data.isProgramActive);
      setRules(res.data.rules);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to load referral data."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const id = window.setTimeout(() => void loadOverview(), 0);
    return () => window.clearTimeout(id);
  }, [loadOverview]);

  async function handleSaveRules(e: FormEvent) {
    e.preventDefault();
    setSavingRules(true);
    setError("");
    setMessage("");
    try {
      await referralService.adminUpdateRules({
        isProgramActive: programActive,
        rules: rules.map((r) => ({
          combination: r.combination,
          isEnabled: r.isEnabled,
          eligiblePlanCodes: r.eligiblePlanCodes,
          rewardType: r.rewardType,
          rewardValue: Number(r.rewardValue) || 0,
          approvalMode: r.approvalMode,
          rewardExpiryDays: r.rewardExpiryDays,
          reverseOnRefund: r.reverseOnRefund,
        })),
      });
      setMessage("Referral programme settings saved.");
      await loadOverview();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to save settings.");
    } finally {
      setSavingRules(false);
    }
  }

  function updateRule(index: number, patch: Partial<AdminReferralRule>) {
    setRules((prev) =>
      prev.map((item, idx) => (idx === index ? { ...item, ...patch } : item))
    );
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center rounded-2xl border border-slate-200 bg-white py-16 text-sm text-slate-500">
        <Loader2 size={18} className="mr-2 animate-spin text-[#06B59A]" />
        Loading Refer &amp; Earn management...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight text-[#0C0671]">
          Refer &amp; Earn Management
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Configure referral combinations, reward rules, approval workflows, and
          audit referral transactions. Cashback/withdrawals remain disabled.
        </p>
      </div>

      {message && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
          <CheckCircle2 size={18} />
          <span>{message}</span>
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
          {/* Overview Stats */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {[
              { label: "Total Referrals", value: data.stats.totalReferrals, icon: Users },
              { label: "Eligible", value: data.stats.eligibleCount, icon: ShieldCheck },
              { label: "Rewarded", value: data.stats.rewardedCount, icon: CheckCircle2 },
              { label: "Pending Rewards", value: data.stats.pendingRewardsCount, icon: Gift },
              { label: "Approved Rewards", value: data.stats.approvedRewardsCount, icon: Gift },
            ].map((stat) => {
              const Icon = stat.icon;
              return (
                <div
                  key={stat.label}
                  className="rounded-2xl border border-slate-200 bg-white p-5"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-slate-500">
                      {stat.label}
                    </span>
                    <Icon size={16} className="text-[#06B59A]" />
                  </div>
                  <p className="mt-2 text-2xl font-bold text-[#0C0671]">
                    {stat.value}
                  </p>
                </div>
              );
            })}
          </div>

          {/* Programme Settings */}
          <form
            onSubmit={handleSaveRules}
            className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
              <div>
                <h2 className="text-lg font-semibold text-[#0C0671]">
                  Referral Programme Settings
                </h2>
                <p className="text-xs text-slate-500">
                  Keep unapproved reward rules disabled until commercial values
                  are confirmed.
                </p>
              </div>
              <label className="inline-flex items-center gap-2 text-sm font-semibold text-[#0C0671]">
                <input
                  type="checkbox"
                  checked={programActive}
                  onChange={(e) => setProgramActive(e.target.checked)}
                  className="h-4 w-4 accent-[#06B59A]"
                />
                Programme Active
              </label>
            </div>

            <div className="space-y-3">
              {rules.map((rule, idx) => (
                <div
                  key={rule.combination}
                  className="grid gap-3 rounded-xl border border-slate-200 bg-[#F6F7FB] p-4 md:grid-cols-6 md:items-end"
                >
                  <div className="md:col-span-2">
                    <label className="flex items-center gap-2 text-xs font-semibold text-[#0C0671]">
                      <input
                        type="checkbox"
                        checked={rule.isEnabled}
                        onChange={(e) =>
                          updateRule(idx, { isEnabled: e.target.checked })
                        }
                        className="h-4 w-4 accent-[#06B59A]"
                      />
                      {formatLabel(rule.combination)}
                    </label>
                    <input
                      placeholder="Eligible plan codes (comma-sep, optional)"
                      value={(rule.eligiblePlanCodes ?? []).join(", ")}
                      onChange={(e) => {
                        const arr = e.target.value
                          .split(",")
                          .map((s) => s.trim())
                          .filter(Boolean);
                        updateRule(idx, {
                          eligiblePlanCodes: arr.length ? arr : null,
                        });
                      }}
                      className="mt-2 w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs"
                    />
                  </div>

                  <div>
                    <label className="text-[11px] font-medium text-slate-600">
                      Reward Type
                    </label>
                    <select
                      value={rule.rewardType}
                      onChange={(e) =>
                        updateRule(idx, {
                          rewardType: e.target.value as ReferralRewardType,
                        })
                      }
                      className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs"
                    >
                      {Object.entries(REWARD_TYPE_LABELS).map(([k, label]) => (
                        <option key={k} value={k}>
                          {label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="text-[11px] font-medium text-slate-600">
                      Reward Value
                    </label>
                    <input
                      type="number"
                      min={0}
                      step="0.01"
                      value={rule.rewardValue}
                      onChange={(e) =>
                        updateRule(idx, {
                          rewardValue: Number(e.target.value) || 0,
                        })
                      }
                      className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs"
                    />
                  </div>

                  <div>
                    <label className="text-[11px] font-medium text-slate-600">
                      Approval Mode
                    </label>
                    <select
                      value={rule.approvalMode}
                      onChange={(e) =>
                        updateRule(idx, {
                          approvalMode: e.target.value as "AUTO" | "MANUAL",
                        })
                      }
                      className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs"
                    >
                      <option value="MANUAL">Manual</option>
                      <option value="AUTO">Automatic</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-medium text-slate-600">
                      Expiry (Days)
                    </label>
                    <input
                      type="number"
                      min={1}
                      placeholder="No expiry"
                      value={rule.rewardExpiryDays ?? ""}
                      onChange={(e) =>
                        updateRule(idx, {
                          rewardExpiryDays: e.target.value
                            ? Number(e.target.value)
                            : null,
                        })
                      }
                      className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs"
                    />
                    <label className="flex items-center gap-1.5 pt-1 text-[11px] text-slate-600">
                      <input
                        type="checkbox"
                        checked={rule.reverseOnRefund}
                        onChange={(e) =>
                          updateRule(idx, { reverseOnRefund: e.target.checked })
                        }
                        className="h-3.5 w-3.5 accent-[#06B59A]"
                      />
                      Reverse on refund
                    </label>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={savingRules}
                className="inline-flex items-center gap-2 rounded-xl bg-[#0C0671] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#484DA0] disabled:opacity-50"
              >
                <Save size={14} />
                {savingRules ? "Saving..." : "Save Programme Settings"}
              </button>
            </div>
          </form>

          {/* All Referrals */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
            <h2 className="text-lg font-semibold text-[#0C0671]">
              All Referrals ({data.referrals.length})
            </h2>
            {data.referrals.length === 0 ? (
              <p className="text-sm text-slate-500">No referrals recorded yet.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-500">
                      <th className="py-2.5 pr-3">Referrer</th>
                      <th className="py-2.5 pr-3">Referred User</th>
                      <th className="py-2.5 pr-3">Combination</th>
                      <th className="py-2.5 pr-3">Purchase</th>
                      <th className="py-2.5 pr-3">Status</th>
                      <th className="py-2.5 pr-3">Reward</th>
                      <th className="py-2.5">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.referrals.map((ref) => (
                      <tr key={ref.id} className="border-b border-slate-100">
                        <td className="py-3 pr-3">
                          <p className="font-semibold text-[#0C0671]">
                            {ref.referrerUser.fullName}
                          </p>
                          <p className="text-[11px] text-slate-500">
                            {ref.referrerUser.email}
                          </p>
                        </td>
                        <td className="py-3 pr-3">
                          <p className="font-semibold text-[#0C0671]">
                            {ref.referredUser.fullName}
                          </p>
                          <p className="text-[11px] text-slate-500">
                            {ref.referredUser.email}
                          </p>
                        </td>
                        <td className="py-3 pr-3">{formatLabel(ref.combination)}</td>
                        <td className="py-3 pr-3">{formatLabel(ref.purchaseStatus)}</td>
                        <td className="py-3 pr-3">
                          <span className="rounded-full bg-[#EEEDF8] px-2 py-0.5 font-semibold text-[#0C0671]">
                            {ref.status}
                          </span>
                        </td>
                        <td className="py-3 pr-3">
                          {ref.reward ? (
                            <span>
                              {formatLabel(ref.reward.rewardType)} (
                              {ref.reward.rewardValue}) · {ref.reward.status}
                            </span>
                          ) : (
                            "—"
                          )}
                        </td>
                        <td className="py-3">
                          <div className="flex flex-wrap gap-1.5">
                            {ref.reward?.status === "PENDING" && (
                              <>
                                <button
                                  type="button"
                                  onClick={() =>
                                    void referralService
                                      .adminApproveReward(ref.reward!.id)
                                      .then(() => {
                                        setMessage("Reward approved.");
                                        return loadOverview();
                                      })
                                      .catch((err) =>
                                        setError(
                                          err instanceof Error
                                            ? err.message
                                            : "Approval failed"
                                        )
                                      )
                                  }
                                  className="rounded-lg bg-[#06B59A] px-2.5 py-1 font-semibold text-white"
                                >
                                  Approve
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    void referralService
                                      .adminRejectReward(
                                        ref.reward!.id,
                                        "Rejected by Admin"
                                      )
                                      .then(() => {
                                        setMessage("Reward rejected.");
                                        return loadOverview();
                                      })
                                      .catch((err) =>
                                        setError(
                                          err instanceof Error
                                            ? err.message
                                            : "Rejection failed"
                                        )
                                      )
                                  }
                                  className="rounded-lg bg-red-600 px-2.5 py-1 font-semibold text-white"
                                >
                                  Reject
                                </button>
                              </>
                            )}
                            {ref.status !== "REVERSED" && (
                              <button
                                type="button"
                                onClick={() =>
                                  void referralService
                                    .adminReverseReferral(
                                      ref.id,
                                      "Manual admin reversal"
                                    )
                                    .then(() => {
                                      setMessage("Referral reversed.");
                                      return loadOverview();
                                    })
                                    .catch((err) =>
                                      setError(
                                        err instanceof Error
                                          ? err.message
                                          : "Reversal failed"
                                      )
                                    )
                                }
                                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 font-semibold text-slate-600 hover:bg-slate-50"
                              >
                                <RotateCcw size={12} />
                                Reverse
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Transaction History */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
            <h2 className="text-lg font-semibold text-[#0C0671]">
              Reward Transaction History
            </h2>
            {data.transactions.length === 0 ? (
              <p className="text-sm text-slate-500">No reward transactions yet.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-500">
                      <th className="py-2 pr-3">User</th>
                      <th className="py-2 pr-3">Type</th>
                      <th className="py-2 pr-3">Reward</th>
                      <th className="py-2 pr-3">Amount</th>
                      <th className="py-2 pr-3">Description</th>
                      <th className="py-2">Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.transactions.map((txn) => (
                      <tr key={txn.id} className="border-b border-slate-100">
                        <td className="py-2.5 pr-3 font-medium text-[#0C0671]">
                          {txn.user.fullName}
                        </td>
                        <td className="py-2.5 pr-3">{txn.type}</td>
                        <td className="py-2.5 pr-3">{formatLabel(txn.rewardType)}</td>
                        <td className="py-2.5 pr-3 font-semibold">{txn.amount}</td>
                        <td className="py-2.5 pr-3 text-slate-600">{txn.description}</td>
                        <td className="py-2.5 text-slate-500">
                          {new Date(txn.createdAt).toLocaleString("en-IN")}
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

