"use client";

import { useEffect, useState } from "react";
import {
  CreditCard,
  CheckCircle2,
  Award,
  Receipt,
  Loader2,
  ShieldCheck,
  Clock,
} from "lucide-react";
import {
  billingService,
  type MembershipPlanDto,
  type PaymentDto,
  type PlanEntitlementsDto,
  type SubscriptionDto,
} from "@/services/billingService";
import { derivePlanFeatures } from "@/constants/subscriptionPlans";
import { notify } from "@/lib/notify";
import {
  formatCurrencyAmount,
  getStoredCurrency,
  setStoredCurrency,
  type SupportedCurrencyDto,
} from "@/lib/currency";

function formatDuration(months: number) {
  return months === 1 ? "1 month" : `${months} months`;
}

function generateIdempotencyKey(prefix: string) {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${String(performance.now()).replace(".", "")}`;
}

export default function MembershipBillingView() {
  const [plans, setPlans] = useState<MembershipPlanDto[]>([]);
  const [currentSub, setCurrentSub] = useState<SubscriptionDto | null>(null);
  const [scheduledRenewal, setScheduledRenewal] =
    useState<SubscriptionDto | null>(null);
  const [entitlements, setEntitlements] =
    useState<PlanEntitlementsDto | null>(null);
  const [payments, setPayments] = useState<PaymentDto[]>([]);
  const [currencies, setCurrencies] = useState<SupportedCurrencyDto[]>([]);
  const [selectedCurrency, setSelectedCurrency] = useState<string>(
    () => getStoredCurrency() || "INR"
  );
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState<string | null>(null);

  async function loadAll(currencyOverride?: string) {
    try {
      const prefData = await billingService.getCurrencyPreference();
      setCurrencies(prefData.currencies);
      const stored = getStoredCurrency();
      const targetCurrency =
        currencyOverride ||
        (stored && prefData.currencies.some((c) => c.code === stored)
          ? stored
          : prefData.activeCurrency.code) ||
        "INR";
      setSelectedCurrency(targetCurrency);
      setStoredCurrency(targetCurrency);

      const [plansData, subData, paymentData] = await Promise.all([
        billingService.listPlans(targetCurrency),
        billingService.getMySubscription(),
        billingService.listPayments(),
      ]);
      setPlans(plansData.filter((p) => [1, 2, 3].includes(Number(p.durationMonths))));
      setCurrentSub(subData.currentSubscription);
      setScheduledRenewal(subData.scheduledRenewal ?? null);
      setEntitlements(subData.entitlements);
      setPayments(paymentData);
    } catch (err) {
      notify.error(
        "Unable to load billing",
        err instanceof Error ? err.message : "Unable to load billing details."
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleCurrencyChange(nextCode: string) {
    setSelectedCurrency(nextCode);
    setStoredCurrency(nextCode);
    try {
      await billingService.updateCurrencyPreference(nextCode);
      await loadAll(nextCode);
    } catch (err) {
      notify.error(
        "Currency update failed",
        err instanceof Error ? err.message : "Unable to update preferred currency."
      );
    }
  }

  useEffect(() => {
    const id = window.setTimeout(() => void loadAll(), 0);
    return () => window.clearTimeout(id);
  }, []);

  async function handleActivateFree(plan: MembershipPlanDto) {
    setProcessingId(plan.id);
    try {
      await billingService.activateFreePlan(plan.id);
      notify.success("Free membership activated successfully.");
      await loadAll();
    } catch (err) {
      notify.error(
        "Activation failed",
        err instanceof Error ? err.message : "Unable to activate free membership."
      );
    } finally {
      setProcessingId(null);
    }
  }

  async function handleCheckout(
    plan: MembershipPlanDto,
    mode: "NEW" | "RENEW"
  ) {
    setProcessingId(plan.id);
    const idempotencyKey = generateIdempotencyKey("chk");

    try {
      await billingService.testCheckout({
        planId: plan.id,
        currency: selectedCurrency,
        mode,
        idempotencyKey,
      });
      const successMsg =
        mode === "RENEW"
          ? `Renewal scheduled for ${plan.name} (${formatDuration(plan.durationMonths)}) in ${selectedCurrency} via development test payment.`
          : `Activated ${plan.name} (${formatDuration(plan.durationMonths)}) in ${selectedCurrency} via development test payment.`;
      notify.success("Membership updated", successMsg);
      await loadAll(selectedCurrency);
    } catch (err) {
      notify.error(
        "Membership payment failed",
        err instanceof Error ? err.message : "Unable to process membership"
      );
    } finally {
      setProcessingId(null);
    }
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-36 animate-pulse rounded-2xl bg-white" />
        <div className="grid gap-5 md:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-80 animate-pulse rounded-2xl bg-white" />
          ))}
        </div>
      </div>
    );
  }

  const hasActive = Boolean(entitlements?.hasActivePlan && currentSub);

  return (
    <div className="space-y-7">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight text-brand-dark">
            Membership & Billing
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Manage your purchased membership snapshot, allowances, and billing
            history.
          </p>
        </div>

        {currencies.length > 0 && (
          <div className="flex items-center gap-2">
            <label
              htmlFor="billing-currency-select"
              className="text-xs font-semibold text-slate-600"
            >
              Currency:
            </label>
            <select
              id="billing-currency-select"
              value={selectedCurrency}
              onChange={(e) => void handleCurrencyChange(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-brand-dark outline-none focus:border-brand-accent"
            >
              {currencies.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.code} ({c.symbol})
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* Current Plan Summary */}
      <section className="rounded-2xl border border-brand-border bg-brand-lavender p-6 text-brand-dark">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-brand-dark-teal">
              Current Subscription
            </p>
            <h2 className="mt-2 text-2xl font-semibold text-brand-primary">
              {hasActive && entitlements?.planName
                ? entitlements.planName
                : "No Active Paid Plan"}
            </h2>
            {hasActive && currentSub ? (
              <div className="mt-2 space-y-1 text-sm text-brand-dark">
                <p>
                  Purchased {formatDuration(currentSub.durationMonthsSnapshot)}{" "}
                  at{" "}
                  {formatCurrencyAmount(
                    currentSub.priceSnapshot,
                    currentSub.currency
                  )}{" "}
                  · Valid until{" "}
                  {new Date(currentSub.endsAt).toLocaleDateString("en-IN")}
                </p>
                {currentSub.plan.audience === "JOB_SEEKER" && entitlements && (
                  <p className="text-xs text-brand-muted">
                    Applications:{" "}
                    {entitlements.isUnlimitedApplications
                      ? `Unlimited (${entitlements.applicationsUsed} used)`
                      : `${entitlements.applicationsRemaining} remaining of ${entitlements.applicationLimit}`}
                  </p>
                )}
                {currentSub.plan.audience === "EMPLOYER" && entitlements && (
                  <p className="text-xs text-brand-muted">
                    Job Postings:{" "}
                    {entitlements.isUnlimitedJobPosts
                      ? `Unlimited (${entitlements.jobPostsUsed} used, ${entitlements.jobPostsReserved} reserved)`
                      : `${entitlements.jobPostsRemaining} remaining of ${entitlements.jobPostLimit} (${entitlements.jobPostsUsed} used, ${entitlements.jobPostsReserved} reserved)`}
                  </p>
                )}
              </div>
            ) : (
              <p className="mt-2 text-sm text-brand-muted">
                You do not have an active paid membership. Profile updates, job
                browsing, saved jobs, and credential uploads remain available.
              </p>
            )}
          </div>

          <div className="flex flex-col items-end gap-2">
            <div className="flex items-center gap-2 rounded-xl bg-white/15 px-4 py-2.5 text-xs font-medium">
              <ShieldCheck size={16} />
              Development Test Checkout Only
            </div>
            {entitlements?.isTestSubscription && (
              <span className="rounded-lg bg-amber-300/20 px-3 py-1 text-[11px] font-semibold text-amber-100">
                Isolated Test Subscription
              </span>
            )}
          </div>
        </div>

        {scheduledRenewal && (
          <div className="mt-5 flex items-center gap-2.5 rounded-xl border border-white/20 bg-white/10 px-4 py-3 text-xs text-emerald-50">
            <Clock size={15} />
            <span>
              Scheduled renewal queued: <strong>{scheduledRenewal.planNameSnapshot}</strong>{" "}
              ({formatDuration(scheduledRenewal.durationMonthsSnapshot)}) from{" "}
              {new Date(scheduledRenewal.startsAt).toLocaleDateString("en-IN")} to{" "}
              {new Date(scheduledRenewal.endsAt).toLocaleDateString("en-IN")}.
            </span>
          </div>
        )}
      </section>

      {/* Plans */}
      <section className="grid gap-5 md:grid-cols-3">
        {plans.map((plan) => {
          const isFreePlan = Number(plan.price) === 0;
          const isCurrent =
            hasActive && currentSub?.planId === plan.id;
          const hasAnotherActive =
            hasActive && currentSub?.planId !== plan.id;
          const alreadyRenewed = Boolean(isCurrent && scheduledRenewal);
          const disabled = isFreePlan
            ? processingId === plan.id || hasActive
            : processingId === plan.id ||
              alreadyRenewed ||
              hasAnotherActive;

          const buttonLabel = isFreePlan
            ? isCurrent
              ? "Current Plan Active"
              : hasAnotherActive
                ? "Active Plan Exists"
                : "Activate Free Plan"
            : alreadyRenewed
              ? "Renewal Scheduled"
              : isCurrent
                ? "Renew Plan (Test Payment)"
                : hasAnotherActive
                  ? "Upgrade Deferred Until Expiry"
                  : "Activate (Test Payment)";

          return (
            <div
              key={plan.id}
              className={`flex flex-col rounded-2xl border p-6 ${
                plan.isPopular
                  ? "border-emerald-400 bg-white shadow-md"
                  : "border-slate-200 bg-white"
              }`}
            >
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-bold text-brand-dark">
                  {plan.name}
                </h3>
                {plan.isPopular && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-semibold text-emerald-800">
                    <Award size={13} />
                    Popular
                  </span>
                )}
              </div>

              <p className="mt-2 text-xs leading-5 text-slate-500">
                {plan.description}
              </p>

              <p className="mt-5 text-3xl font-bold text-brand-dark">
                {isFreePlan ? (
                  "Free"
                ) : plan.isAvailableInRequestedCurrency === false ||
                  plan.displayPrice === null ? (
                  <span className="text-base font-semibold text-slate-500">
                    Unavailable in {selectedCurrency}
                  </span>
                ) : (
                  formatCurrencyAmount(
                    plan.displayPrice ?? plan.price,
                    selectedCurrency,
                    currencies.find((c) => c.code === selectedCurrency)
                      ?.decimalPlaces ?? 2
                  )
                )}
                <span className="ml-1 text-xs font-normal text-slate-500">
                  / {formatDuration(plan.durationMonths)}
                </span>
              </p>

              <ul className="mt-6 flex-1 space-y-2.5 text-xs text-slate-600">
                {derivePlanFeatures(plan).map((feat) => (
                  <li key={feat} className="flex items-start gap-2">
                    <CheckCircle2
                      size={15}
                      className="mt-0.5 shrink-0 text-brand-secondary"
                    />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>

              <button
                type="button"
                disabled={
                  disabled ||
                  (!isFreePlan &&
                    (plan.isAvailableInRequestedCurrency === false ||
                      plan.displayPrice === null))
                }
                onClick={() =>
                  isFreePlan
                    ? void handleActivateFree(plan)
                    : void handleCheckout(plan, isCurrent ? "RENEW" : "NEW")
                }
                className={`mt-6 flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold transition ${
                  disabled && processingId !== plan.id
                    ? "cursor-not-allowed bg-slate-100 text-slate-500"
                    : "bg-brand-primary text-white hover:bg-brand-indigo disabled:opacity-50"
                }`}
              >
                {processingId === plan.id && (
                  <Loader2 size={16} className="animate-spin" />
                )}
                {buttonLabel}
              </button>
            </div>
          );
        })}
      </section>

      {/* Billing History */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6">
        <div className="flex items-center gap-2">
          <Receipt size={20} className="text-brand-secondary" />
          <h2 className="text-lg font-semibold text-brand-dark">
            Billing & Invoice History
          </h2>
        </div>

        {payments.length === 0 ? (
          <div className="mt-6 rounded-xl border border-dashed border-slate-200 py-10 text-center">
            <CreditCard size={32} className="mx-auto text-slate-300" />
            <p className="mt-3 text-sm text-slate-500">
              No payment records yet.
            </p>
          </div>
        ) : (
          <div className="mt-5 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 text-xs uppercase text-slate-400">
                  <th className="py-3 pr-4">Invoice</th>
                  <th className="py-3 pr-4">Plan</th>
                  <th className="py-3 pr-4">Amount</th>
                  <th className="py-3 pr-4">Status</th>
                  <th className="py-3">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {payments.map((p) => (
                  <tr key={p.id}>
                    <td className="py-3 pr-4 font-medium text-brand-dark">
                      {p.invoiceNumber}
                      {p.isTestPayment && (
                        <span className="ml-2 rounded bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-700">
                          TEST
                        </span>
                      )}
                    </td>
                    <td className="py-3 pr-4 text-slate-600">
                      {p.planName} ({p.billingCycle})
                    </td>
                    <td className="py-3 pr-4 font-semibold text-brand-dark">
                      {formatCurrencyAmount(p.amount, p.currency)}
                      <span className="ml-1.5 text-[11px] font-normal text-slate-400">
                        {p.currency}
                      </span>
                    </td>
                    <td className="py-3 pr-4">
                      <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                        {p.status}
                      </span>
                    </td>
                    <td className="py-3 text-slate-500">
                      {new Date(p.createdAt).toLocaleDateString("en-IN")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
