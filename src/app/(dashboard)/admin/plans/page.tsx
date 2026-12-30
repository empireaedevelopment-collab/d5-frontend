"use client";

import { useEffect, useState, type FormEvent } from "react";
import {
  CreditCard,
  Plus,
  Pencil,
  X,
  Globe,
  Coins,
} from "lucide-react";
import { adminService } from "@/services/adminService";
import { derivePlanFeatures } from "@/constants/subscriptionPlans";
import { notify } from "@/lib/notify";
import type { SupportedCurrencyDto } from "@/lib/currency";

const inputClass =
  "mt-1 w-full rounded-xl border border-brand-border bg-white px-3 py-2 text-sm outline-none transition-colors focus:border-brand-accent focus:ring-2 focus:ring-brand-soft-sky";

interface PlanFormState {
  name: string;
  audience: "JOB_SEEKER" | "EMPLOYER";
  description: string;
  price: string;
  durationMonths: string;
  applicationLimit: string;
  isUnlimitedApplications: boolean;
  jobPostLimit: string;
  isUnlimitedJobPosts: boolean;
  talentSearchAccess: boolean;
  viewApplicantsAccess: boolean;
  chatAccess: boolean;
  newsPostAccess: boolean;
  portfolioAccess: boolean;
  featuredProfileAccess: boolean;
  featuredJobAccess: boolean;
  isPopular: boolean;
  featuresText: string;
}

const emptyForm: PlanFormState = {
  name: "",
  audience: "EMPLOYER",
  description: "",
  price: "0",
  durationMonths: "1",
  applicationLimit: "0",
  isUnlimitedApplications: false,
  jobPostLimit: "0",
  isUnlimitedJobPosts: false,
  talentSearchAccess: false,
  viewApplicantsAccess: true,
  chatAccess: false,
  newsPostAccess: false,
  portfolioAccess: false,
  featuredProfileAccess: false,
  featuredJobAccess: false,
  isPopular: false,
  featuresText: "",
};

export default function AdminPlansPage() {
  const [plans, setPlans] = useState<Array<Record<string, unknown>>>([]);
  const [currencies, setCurrencies] = useState<SupportedCurrencyDto[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<PlanFormState>(emptyForm);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  // Add/update currency form
  const [currCode, setCurrCode] = useState("");
  const [currName, setCurrName] = useState("");
  const [currSymbol, setCurrSymbol] = useState("");
  const [currDecimals, setCurrDecimals] = useState("2");
  const [currCountries, setCurrCountries] = useState("");
  const [savingCurrency, setSavingCurrency] = useState(false);

  // Per-plan multi-currency pricing modal
  const [pricingPlan, setPricingPlan] = useState<Record<string, unknown> | null>(null);
  const [priceDrafts, setPriceDrafts] = useState<
    Record<string, { price: string; isActive: boolean }>
  >({});
  const [savingPrices, setSavingPrices] = useState(false);

  async function loadPlans() {
    try {
      const [plansData, currData] = await Promise.all([
        adminService.listPlans(),
        adminService.listCurrencies(),
      ]);
      setPlans(plansData);
      setCurrencies(currData);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load plans.");
    }
  }

  async function handleAddCurrency(e: FormEvent) {
    e.preventDefault();
    setSavingCurrency(true);
    try {
      await adminService.upsertCurrency({
        code: currCode.trim().toUpperCase(),
        name: currName.trim(),
        symbol: currSymbol.trim(),
        decimalPlaces: Number(currDecimals) || 2,
        countryCodes: currCountries
          .split(",")
          .map((c) => c.trim().toUpperCase())
          .filter(Boolean),
        isActive: true,
      });
      setCurrCode("");
      setCurrName("");
      setCurrSymbol("");
      setCurrCountries("");
      await loadPlans();
      notify.success("Currency saved", "Supported currency updated.");
    } catch (err) {
      notify.error(
        "Currency save failed",
        err instanceof Error ? err.message : "Unable to save currency."
      );
    } finally {
      setSavingCurrency(false);
    }
  }

  async function handleToggleCurrency(c: SupportedCurrencyDto) {
    try {
      await adminService.updateCurrency(c.code, { isActive: !c.isActive });
      await loadPlans();
      notify.success(
        "Currency updated",
        `${c.code} is now ${!c.isActive ? "active" : "inactive"}.`
      );
    } catch (err) {
      notify.error(
        "Update failed",
        err instanceof Error ? err.message : "Unable to update currency."
      );
    }
  }

  function openPricingModal(p: Record<string, unknown>) {
    const existing = Array.isArray(p.planPrices)
      ? (p.planPrices as Array<{
          currencyCode: string;
          price: number;
          isActive: boolean;
        }>)
      : [];
    const nextDrafts: Record<string, { price: string; isActive: boolean }> = {};
    for (const c of currencies.filter((item) => item.isActive)) {
      const match = existing.find((e) => e.currencyCode === c.code);
      nextDrafts[c.code] = {
        price: match ? String(match.price) : "",
        isActive: match ? match.isActive : true,
      };
    }
    setPriceDrafts(nextDrafts);
    setPricingPlan(p);
  }

  async function handleSavePlanPrices() {
    if (!pricingPlan) return;
    const entries = Object.entries(priceDrafts)
      .filter(([, val]) => val.price.trim() !== "")
      .map(([currencyCode, val]) => ({
        currencyCode,
        price: Number(val.price),
        isActive: val.isActive,
      }));
    if (entries.length === 0) {
      notify.error("No prices entered", "Enter at least one currency price.");
      return;
    }
    setSavingPrices(true);
    try {
      await adminService.updatePlanPrices(String(pricingPlan.id), entries);
      setPricingPlan(null);
      await loadPlans();
      notify.success(
        "Multi-currency prices saved",
        "Fixed currency prices updated for this plan."
      );
    } catch (err) {
      notify.error(
        "Save failed",
        err instanceof Error ? err.message : "Unable to save currency prices."
      );
    } finally {
      setSavingPrices(false);
    }
  }

  useEffect(() => {
    const id = window.setTimeout(() => void loadPlans(), 0);
    return () => window.clearTimeout(id);
  }, []);

  function startEdit(p: Record<string, unknown>) {
    setEditingId(String(p.id));
    setMessage("");
    setError("");
    const feats = Array.isArray(p.features)
      ? (p.features as string[]).join("\n")
      : "";
    setForm({
      name: String(p.name || ""),
      audience:
        String(p.audience) === "JOB_SEEKER" ? "JOB_SEEKER" : "EMPLOYER",
      description: String(p.description || ""),
      price: String(Number(p.price ?? p.monthlyPrice ?? 0)),
      durationMonths: String(Number(p.durationMonths ?? 1)),
      applicationLimit: String(Number(p.applicationLimit ?? 0)),
      isUnlimitedApplications: Boolean(p.isUnlimitedApplications),
      jobPostLimit: String(Number(p.jobPostLimit ?? 0)),
      isUnlimitedJobPosts: Boolean(p.isUnlimitedJobPosts),
      talentSearchAccess: Boolean(p.talentSearchAccess),
      viewApplicantsAccess: Boolean(p.viewApplicantsAccess ?? true),
      chatAccess: Boolean(p.chatAccess),
      newsPostAccess: Boolean(p.newsPostAccess),
      portfolioAccess: Boolean(p.portfolioAccess),
      featuredProfileAccess: Boolean(p.featuredProfileAccess),
      featuredJobAccess: Boolean(p.featuredJobAccess),
      isPopular: Boolean(p.isPopular),
      featuresText: feats,
    });
  }

  function resetForm() {
    setEditingId(null);
    setForm(emptyForm);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setMessage("");
    setSaving(true);
    const payload = {
      name: form.name.trim(),
      audience: form.audience,
      description: form.description.trim(),
      price: Number(form.price) || 0,
      durationMonths: Math.max(1, Number(form.durationMonths) || 1),
      applicationLimit: form.isUnlimitedApplications
        ? 0
        : Math.max(0, Number(form.applicationLimit) || 0),
      isUnlimitedApplications: form.isUnlimitedApplications,
      jobPostLimit: form.isUnlimitedJobPosts
        ? 0
        : Math.max(0, Number(form.jobPostLimit) || 0),
      isUnlimitedJobPosts: form.isUnlimitedJobPosts,
      talentSearchAccess: form.talentSearchAccess,
      viewApplicantsAccess: form.viewApplicantsAccess,
      chatAccess: form.chatAccess,
      newsPostAccess: form.newsPostAccess,
      portfolioAccess: form.portfolioAccess,
      featuredProfileAccess: form.featuredProfileAccess,
      featuredJobAccess: form.featuredJobAccess,
      isPopular: form.isPopular,
      features: form.featuresText
        .split("\n")
        .map((f) => f.trim())
        .filter(Boolean),
    };

    try {
      if (editingId) {
        await adminService.updatePlan(editingId, payload);
        notify.success(
          "Membership plan updated",
          "Existing active subscriptions retain their purchased snapshot."
        );
      } else {
        await adminService.createPlan({ ...payload, isActive: true });
        notify.success("Membership plan created", "The new plan is now available.");
      }
      resetForm();
      await loadPlans();
    } catch (err) {
      notify.error(
        "Unable to save plan",
        err instanceof Error ? err.message : "Please try again."
      );
    } finally {
      setSaving(false);
    }
  }

  async function toggleActive(id: string, currentActive: boolean) {
    try {
      await adminService.updatePlan(id, { isActive: !currentActive });
      await loadPlans();
      notify.success(
        !currentActive ? "Membership plan activated" : "Membership plan deactivated",
        !currentActive
          ? "The plan is now active for new purchases."
          : "Existing subscriptions remain unaffected."
      );
    } catch (err) {
      notify.error(
        "Unable to update plan",
        err instanceof Error ? err.message : "Please try again."
      );
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight text-brand-dark">
          Membership Plans
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Configure prices, durations (1, 2, or 3 months), quotas, and capabilities.
          Confirm 2-month and 3-month pricing &amp; quotas before activating plans publicly.
          Edits apply to new purchases only without altering active subscriber snapshots.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6"
      >
        <div className="flex items-center justify-between gap-4">
          <h2 className="flex items-center gap-2 text-lg font-semibold text-brand-dark">
            {editingId ? (
              <>
                <Pencil size={18} className="text-brand-secondary" />
                Edit Membership Plan
              </>
            ) : (
              <>
                <Plus size={18} className="text-brand-secondary" />
                Create Membership Plan
              </>
            )}
          </h2>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50"
            >
              <X size={14} />
              Cancel Edit
            </button>
          )}
        </div>

        <div className="grid gap-4 md:grid-cols-4">
          <div>
            <label className="text-xs font-medium text-slate-600">
              Plan Name *
            </label>
            <input
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <label className="text-xs font-medium text-slate-600">
              Audience *
            </label>
            <select
              disabled={Boolean(editingId)}
              value={form.audience}
              onChange={(e) => {
                const nextAudience = e.target.value as "JOB_SEEKER" | "EMPLOYER";
                setForm({
                  ...form,
                  audience: nextAudience,
                  ...(nextAudience === "JOB_SEEKER"
                    ? {
                        jobPostLimit: "0",
                        isUnlimitedJobPosts: false,
                        talentSearchAccess: false,
                        viewApplicantsAccess: false,
                        featuredJobAccess: false,
                      }
                    : {
                        applicationLimit: "0",
                        isUnlimitedApplications: false,
                        portfolioAccess: false,
                        featuredProfileAccess: false,
                      }),
                });
              }}
              className={inputClass}
            >
              <option value="EMPLOYER">Employer</option>
              <option value="JOB_SEEKER">Job Seeker</option>
            </select>
          </div>
          <div>
            <label className="text-xs font-medium text-slate-600">
              Price (INR) *
            </label>
            <input
              type="number"
              min={0}
              required
              value={form.price}
              onChange={(e) => setForm({ ...form, price: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <label className="text-xs font-medium text-slate-600">
              Duration (Months) *
            </label>
            <select
              required
              value={["1", "2", "3"].includes(form.durationMonths) ? form.durationMonths : "1"}
              onChange={(e) =>
                setForm({ ...form, durationMonths: e.target.value })
              }
              className={inputClass}
            >
              <option value="1">1 Month</option>
              <option value="2">2 Months</option>
              <option value="3">3 Months</option>
            </select>
          </div>

          {form.audience === "JOB_SEEKER" ? (
            <div>
              <label className="text-xs font-medium text-slate-600">
                Application Limit
              </label>
              <input
                type="number"
                min={0}
                disabled={form.isUnlimitedApplications}
                value={form.applicationLimit}
                onChange={(e) =>
                  setForm({ ...form, applicationLimit: e.target.value })
                }
                className={inputClass}
              />
              <label className="mt-2 flex items-center gap-2 text-xs text-slate-600">
                <input
                  type="checkbox"
                  checked={form.isUnlimitedApplications}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      isUnlimitedApplications: e.target.checked,
                    })
                  }
                  className="h-4 w-4 accent-brand-primary"
                />
                Unlimited applications
              </label>
            </div>
          ) : (
            <div>
              <label className="text-xs font-medium text-slate-600">
                Job Post Limit
              </label>
              <input
                type="number"
                min={0}
                disabled={form.isUnlimitedJobPosts}
                value={form.jobPostLimit}
                onChange={(e) =>
                  setForm({ ...form, jobPostLimit: e.target.value })
                }
                className={inputClass}
              />
              <label className="mt-2 flex items-center gap-2 text-xs text-slate-600">
                <input
                  type="checkbox"
                  checked={form.isUnlimitedJobPosts}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      isUnlimitedJobPosts: e.target.checked,
                    })
                  }
                  className="h-4 w-4 accent-brand-primary"
                />
                Unlimited job posts
              </label>
            </div>
          )}

          <div className="rounded-xl border border-brand-border bg-brand-background/60 p-3.5 md:col-span-3">
            <p className="mb-2.5 text-[11px] font-bold uppercase tracking-wider text-brand-deep-sky">
              {form.audience === "EMPLOYER"
                ? "Employer Capabilities"
                : "Job Seeker Capabilities"}
            </p>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
              {(form.audience === "EMPLOYER"
                ? ([
                    ["talentSearchAccess", "Talent Search"],
                    ["viewApplicantsAccess", "View Applicants"],
                    ["featuredJobAccess", "Featured Jobs"],
                    ["chatAccess", "Chat Access"],
                    ["newsPostAccess", "News Posting"],
                    ["isPopular", "Mark Popular"],
                  ] as const)
                : ([
                    ["portfolioAccess", "Portfolio Listing"],
                    ["featuredProfileAccess", "Featured Profile"],
                    ["chatAccess", "Chat Access"],
                    ["newsPostAccess", "News Posting"],
                    ["isPopular", "Mark Popular"],
                  ] as const)
              ).map(([key, label]) => (
                <label
                  key={key}
                  className="flex cursor-pointer items-center gap-2 text-xs font-medium text-brand-dark"
                >
                  <input
                    type="checkbox"
                    checked={form[key]}
                    onChange={(e) =>
                      setForm({ ...form, [key]: e.target.checked })
                    }
                    className="h-4 w-4 accent-brand-primary"
                  />
                  {label}
                </label>
              ))}
            </div>
          </div>

          <div className="md:col-span-4">
            <label className="text-xs font-medium text-slate-600">
              Description *
            </label>
            <input
              required
              value={form.description}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
              className={inputClass}
            />
          </div>
          <div className="md:col-span-4">
            <label className="text-xs font-medium text-slate-600">
              Features (one per line)
            </label>
            <textarea
              rows={3}
              value={form.featuresText}
              onChange={(e) =>
                setForm({ ...form, featuresText: e.target.value })
              }
              className={inputClass}
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="rounded-xl bg-brand-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-secondary disabled:opacity-60"
        >
          {saving ? "Saving..." : editingId ? "Save Changes" : "Create Plan"}
        </button>
      </form>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {plans.map((p) => {
          const id = String(p.id);
          const active = Boolean(p.isActive);
          const duration = Number(p.durationMonths ?? 1);
          const price = Number(p.price ?? p.monthlyPrice ?? 0);
          return (
            <div
              key={id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[11px] font-semibold text-brand-secondary">
                      {String(p.audience)} · {String(p.code)}
                    </span>
                    <h3 className="mt-1 font-semibold text-brand-dark">
                      <CreditCard size={15} className="mr-1.5 inline" />
                      {String(p.name)}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => void toggleActive(id, active)}
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      active
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-slate-100 text-slate-500"
                    }`}
                  >
                    {active ? "Active" : "Inactive"}
                  </button>
                </div>

                <p className="mt-2 text-xs text-slate-500">
                  {String(p.description)}
                </p>

                <p className="mt-3 text-xl font-bold text-brand-dark">
                  ₹{price.toLocaleString("en-IN")}{" "}
                  <span className="text-xs font-normal text-slate-500">
                    / {duration === 1 ? "1 month" : `${duration} months`}
                  </span>
                </p>

                <div className="mt-3 space-y-1 text-xs text-slate-600">
                  {String(p.audience) === "JOB_SEEKER" ? (
                    <p>
                      Applications:{" "}
                      {p.isUnlimitedApplications
                        ? "Unlimited"
                        : String(p.applicationLimit ?? 0)}
                    </p>
                  ) : (
                    <p>
                      Job Posts:{" "}
                      {p.isUnlimitedJobPosts
                        ? "Unlimited"
                        : String(p.jobPostLimit ?? 0)}
                    </p>
                  )}
                  <p className="text-[11px] text-slate-500">
                    {[
                      String(p.audience) === "EMPLOYER" &&
                        Boolean(p.viewApplicantsAccess ?? true) &&
                        "View Applicants",
                      Boolean(p.chatAccess) && "Chat",
                      Boolean(p.newsPostAccess) && "News",
                      Boolean(p.portfolioAccess) && "Portfolio",
                      Boolean(p.featuredProfileAccess) && "Featured Profile",
                      Boolean(p.talentSearchAccess) && "Talent Search",
                      Boolean(p.featuredJobAccess) && "Featured Jobs",
                    ]
                      .filter(Boolean)
                      .join(" · ") || "Basic access only"}
                  </p>
                  <ul className="mt-2 space-y-1 border-t border-slate-100 pt-2 text-[11px] text-slate-500">
                    {derivePlanFeatures({
                      audience:
                        String(p.audience) === "JOB_SEEKER"
                          ? "JOB_SEEKER"
                          : "EMPLOYER",
                      durationMonths: duration,
                      applicationLimit: Number(p.applicationLimit ?? 0),
                      isUnlimitedApplications: Boolean(
                        p.isUnlimitedApplications
                      ),
                      jobPostLimit: Number(p.jobPostLimit ?? 0),
                      isUnlimitedJobPosts: Boolean(p.isUnlimitedJobPosts),
                      talentSearchAccess: Boolean(p.talentSearchAccess),
                      viewApplicantsAccess: Boolean(
                        p.viewApplicantsAccess ?? true
                      ),
                      chatAccess: Boolean(p.chatAccess),
                      newsPostAccess: Boolean(p.newsPostAccess),
                      portfolioAccess: Boolean(p.portfolioAccess),
                      featuredProfileAccess: Boolean(p.featuredProfileAccess),
                      featuredJobAccess: Boolean(p.featuredJobAccess),
                      features: p.features,
                    })
                      .slice(0, 5)
                      .map((feat) => (
                        <li key={feat} className="truncate">
                          • {feat}
                        </li>
                      ))}
                  </ul>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
                <span className="text-[11px] text-slate-400">
                  {String(p.subscriptionsCount ?? 0)} subscription(s)
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => openPricingModal(p)}
                    className="inline-flex items-center gap-1 rounded-lg border border-brand-soft-sky bg-brand-ice-blue px-3 py-1.5 text-xs font-medium text-brand-primary hover:bg-brand-pale-blue"
                  >
                    <Coins size={13} />
                    Prices (
                    {Array.isArray(p.planPrices) ? p.planPrices.length : 1})
                  </button>
                  <button
                    type="button"
                    onClick={() => startEdit(p)}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-brand-primary hover:bg-emerald-50"
                  >
                    <Pencil size={13} />
                    Edit
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Supported Currencies Management */}
      <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6">
        <div className="flex items-center gap-2">
          <Globe size={18} className="text-brand-secondary" />
          <h2 className="text-base font-semibold text-brand-dark">
            Supported Currencies ({currencies.length})
          </h2>
        </div>

        <div className="flex flex-wrap gap-2.5">
          {currencies.map((c) => (
            <div
              key={c.code}
              className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
            >
              <span className="font-bold text-brand-dark">
                {c.code} ({c.symbol})
              </span>
              <span className="text-slate-500">
                {c.decimalPlaces} dec · {c.countryCodes.join(", ") || "Manual"}
              </span>
              <button
                type="button"
                disabled={c.isDefault}
                onClick={() => void handleToggleCurrency(c)}
                className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                  c.isActive
                    ? "bg-emerald-50 text-emerald-700"
                    : "bg-slate-200 text-slate-600"
                } disabled:opacity-70`}
              >
                {c.isDefault ? "Default" : c.isActive ? "Active" : "Inactive"}
              </button>
            </div>
          ))}
        </div>

        <form
          onSubmit={handleAddCurrency}
          className="grid gap-3 border-t border-slate-100 pt-4 sm:grid-cols-6"
        >
          <input
            required
            maxLength={3}
            value={currCode}
            onChange={(e) => setCurrCode(e.target.value.toUpperCase())}
            placeholder="Code (e.g. KWD)"
            className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
          />
          <input
            required
            value={currName}
            onChange={(e) => setCurrName(e.target.value)}
            placeholder="Currency Name"
            className="rounded-xl border border-slate-200 px-3 py-2 text-xs sm:col-span-2"
          />
          <input
            required
            value={currSymbol}
            onChange={(e) => setCurrSymbol(e.target.value)}
            placeholder="Symbol (e.g. KD)"
            className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
          />
          <select
            value={currDecimals}
            onChange={(e) => setCurrDecimals(e.target.value)}
            className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
          >
            <option value="0">0 decimals</option>
            <option value="2">2 decimals</option>
            <option value="3">3 decimals</option>
          </select>
          <div className="flex gap-2">
            <input
              value={currCountries}
              onChange={(e) => setCurrCountries(e.target.value)}
              placeholder="Countries (KW)"
              className="min-w-0 flex-1 rounded-xl border border-slate-200 px-3 py-2 text-xs"
            />
            <button
              type="submit"
              disabled={savingCurrency}
              className="rounded-xl bg-brand-primary px-3 py-2 text-xs font-semibold text-white hover:bg-brand-indigo disabled:opacity-50"
            >
              Add
            </button>
          </div>
        </form>
      </section>

      {/* Multi-Currency Plan Prices Modal */}
      {pricingPlan && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-brand-dark">
                Fixed Currency Prices — {String(pricingPlan.name)}
              </h3>
              <button
                type="button"
                aria-label="Close"
                onClick={() => setPricingPlan(null)}
                className="rounded-lg p-1 text-slate-500 hover:bg-slate-100"
              >
                <X size={18} />
              </button>
            </div>
            <p className="mt-2 text-xs text-slate-500">
              Leave a currency blank if this plan should not be purchasable in
              that currency. Updating INR keeps legacy plan pricing synced.
            </p>
            <div className="mt-4 space-y-3">
              {currencies
                .filter((c) => c.isActive)
                .map((c) => {
                  const draft = priceDrafts[c.code] || {
                    price: "",
                    isActive: true,
                  };
                  return (
                    <div
                      key={c.code}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 p-3 text-xs"
                    >
                      <div>
                        <p className="font-bold text-brand-dark">
                          {c.code} ({c.symbol})
                        </p>
                        <p className="text-slate-500">
                          {c.name} · max {c.decimalPlaces} decimals
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        <input
                          type="number"
                          step={
                            c.decimalPlaces === 0
                              ? "1"
                              : c.decimalPlaces === 3
                                ? "0.001"
                                : "0.01"
                          }
                          min="0"
                          value={draft.price}
                          onChange={(e) =>
                            setPriceDrafts((prev) => ({
                              ...prev,
                              [c.code]: {
                                ...draft,
                                price: e.target.value,
                              },
                            }))
                          }
                          placeholder="Not set"
                          className="w-28 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs"
                        />
                        <label className="flex items-center gap-1.5 text-slate-600">
                          <input
                            type="checkbox"
                            checked={draft.isActive}
                            onChange={(e) =>
                              setPriceDrafts((prev) => ({
                                ...prev,
                                [c.code]: {
                                  ...draft,
                                  isActive: e.target.checked,
                                },
                              }))
                            }
                          />
                          Active
                        </label>
                      </div>
                    </div>
                  );
                })}
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setPricingPlan(null)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={savingPrices}
                onClick={() => void handleSavePlanPrices()}
                className="rounded-xl bg-brand-primary px-5 py-2 text-xs font-semibold text-white hover:bg-brand-indigo disabled:opacity-50"
              >
                {savingPrices ? "Saving..." : "Save Prices"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
