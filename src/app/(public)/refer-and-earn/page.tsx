import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Gift,
  ShieldCheck,
  Share2,
  UserPlus,
} from "lucide-react";

const steps = [
  {
    icon: UserPlus,
    title: "1. Share Your Referral Link",
    description:
      "Sign in to your Job Seeker or Employer dashboard to copy your unique referral code or share directly via WhatsApp.",
  },
  {
    icon: Share2,
    title: "2. Friend Registers & Subscribes",
    description:
      "Your referred healthcare professional or organization registers using your link and purchases an eligible 1, 2, or 3-month membership.",
  },
  {
    icon: Gift,
    title: "3. Earn Verified Rewards",
    description:
      "Once payment (and organization verification for employers) is confirmed, your configured reward is approved and ready to redeem.",
  },
];

const faqs = [
  {
    q: "Who can participate in the Dfivee Connect Refer & Earn programme?",
    a: "All registered Job Seekers and Employers with active accounts can refer other healthcare professionals or organizations.",
  },
  {
    q: "Does registration alone qualify for a reward?",
    a: "No. A referral only qualifies after the referred user completes an eligible paid membership purchase (and organization verification for referred employers).",
  },
  {
    q: "What types of rewards are supported?",
    a: "Depending on active programme rules, rewards may include membership discounts, platform credits, extra job applications, extra job postings, or membership extensions.",
  },
  {
    q: "What happens if a referred membership payment is refunded?",
    a: "If a qualifying payment is refunded or reversed, any pending or unredeemed referral reward is automatically reversed under programme rules.",
  },
];

export default function ReferAndEarnPage() {
  return (
    <div className="bg-[#F6F7FB]">
      {/* Hero */}
      <section className="bg-[#0C0671] py-7 text-white lg:py-8">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-[11px] font-semibold text-[#50C4FA]">
            <Gift size={13} />
            Dfivee Connect Referral Programme
          </span>
          <h1 className="mt-3 max-w-3xl text-2xl font-bold tracking-tight sm:text-3xl lg:text-4xl">
            Refer Healthcare Talent &amp; Employers. Earn Platform Rewards.
          </h1>
          <p className="mt-2 max-w-2xl text-xs leading-5 text-slate-200 sm:text-sm">
            Invite clinicians, nurses, allied health professionals, and
            healthcare organizations to Dfivee Connect and unlock membership
            benefits when they join an eligible plan.
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <Link
              href="/login"
              className="inline-flex items-center gap-2 rounded-xl bg-[#06B59A] px-6 py-3 text-sm font-semibold text-white transition hover:opacity-90"
            >
              Sign In to Refer
              <ArrowRight size={16} />
            </Link>
            <Link
              href="/register"
              className="inline-flex items-center gap-2 rounded-xl border border-white/25 px-6 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
            >
              Create Account
            </Link>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="mx-auto max-w-6xl px-5 py-14 sm:px-8">
        <h2 className="text-2xl font-bold text-[#0C0671]">How It Works</h2>
        <div className="mt-6 grid gap-6 md:grid-cols-3">
          {steps.map((step) => {
            const Icon = step.icon;
            return (
              <div
                key={step.title}
                className="rounded-2xl border border-slate-200 bg-white p-6"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#EEEDF8] text-[#0C0671]">
                  <Icon size={22} />
                </div>
                <h3 className="mt-4 text-lg font-semibold text-[#0C0671]">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-6 text-slate-600">
                  {step.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Eligibility & Benefits */}
      <section className="mx-auto max-w-6xl px-5 pb-14 sm:px-8">
        <div className="grid gap-6 md:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <h2 className="flex items-center gap-2 text-xl font-bold text-[#0C0671]">
              <ShieldCheck size={20} className="text-[#06B59A]" />
              Reward Eligibility
            </h2>
            <ul className="mt-4 space-y-3 text-sm text-slate-600">
              <li className="flex items-start gap-2">
                <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-[#06B59A]" />
                <span>
                  Referred user must register using your valid referral code or link.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-[#06B59A]" />
                <span>
                  Referred user must complete a confirmed paid membership purchase (test payments and free signups do not qualify).
                </span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-[#06B59A]" />
                <span>
                  Referred Employers must complete both organization verification and an eligible membership purchase.
                </span>
              </li>
            </ul>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <h2 className="flex items-center gap-2 text-xl font-bold text-[#0C0671]">
              <Gift size={20} className="text-[#06B59A]" />
              Programme Benefits
            </h2>
            <ul className="mt-4 space-y-3 text-sm text-slate-600">
              <li className="flex items-start gap-2">
                <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-[#06B59A]" />
                <span>Supports Job Seeker &amp; Employer cross-referrals.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-[#06B59A]" />
                <span>Real-time tracking of pending, eligible, and approved rewards.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-[#06B59A]" />
                <span>Transparent reward redemption history inside your dashboard.</span>
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* FAQs */}
      <section className="mx-auto max-w-6xl px-5 pb-14 sm:px-8">
        <h2 className="text-2xl font-bold text-[#0C0671]">
          Frequently Asked Questions
        </h2>
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {faqs.map((item) => (
            <div
              key={item.q}
              className="rounded-2xl border border-slate-200 bg-white p-5"
            >
              <h3 className="text-sm font-semibold text-[#0C0671]">{item.q}</h3>
              <p className="mt-2 text-sm leading-6 text-slate-600">{item.a}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Terms */}
      <section className="mx-auto max-w-6xl px-5 pb-16 sm:px-8">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 text-xs leading-6 text-slate-500">
          <h2 className="text-sm font-semibold text-[#0C0671]">
            Terms &amp; Conditions
          </h2>
          <p className="mt-2">
            Self-referrals, duplicate accounts, and automated or fraudulent
            registrations are strictly prohibited and will result in reward
            forfeiture. Dfivee Connect reserves the right to review, approve,
            reject, or reverse rewards in the event of payment refunds,
            chargebacks, or policy violations. Cashback and cash withdrawals are
            not enabled under the standard referral programme.
          </p>
        </div>
      </section>
    </div>
  );
}

