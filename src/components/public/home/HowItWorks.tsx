"use client";

import { useState } from "react";
import Link from "next/link";

import {
  UserRound,
  Building2,
  ArrowRight,
  Route,
} from "lucide-react";

import {
  jobSeekerSteps,
  employerSteps,
} from "@/constants/howItWorks";

type UserType = "job-seeker" | "employer";

export default function HowItWorks() {
  const [activeTab, setActiveTab] =
    useState<UserType>("job-seeker");

  const isJobSeeker = activeTab === "job-seeker";

  const steps = isJobSeeker
    ? jobSeekerSteps
    : employerSteps;

  return (
    <section className="bg-white py-10 sm:py-16 lg:py-24">

      <div className="mx-auto max-w-7xl px-4 sm:px-8">

        {/* Section Header */}

        <div className="mx-auto max-w-3xl text-center">

          <div className="inline-flex items-center gap-2 rounded-full bg-brand-ice-blue px-4 py-1.5 text-xs font-semibold text-brand-deep-sky sm:py-2">

            <Route size={16} />

            YOUR JOURNEY STARTS HERE

          </div>

          <h2 className="mt-5 text-[24px] font-semibold tracking-tight text-brand-dark sm:text-[32px]">

            How{" "}

            <span className="text-brand-secondary">
              D5 Connect
            </span>{" "}

            Works

          </h2>

          <p className="mt-4 text-sm leading-7 text-slate-500 sm:text-base">

            Whether you are looking for your next
            healthcare opportunity or searching for
            qualified professionals, getting started
            is simple.

          </p>

        </div>

        {/* Workflow Switcher */}

        <div className="mt-9 flex justify-center">

          <div className="inline-flex w-full max-w-md gap-1.5 rounded-2xl border border-slate-200 bg-slate-100 p-1.5">

            <button
              type="button"
              onClick={() => setActiveTab("job-seeker")}
              aria-pressed={isJobSeeker}
              className={`flex flex-1 items-center justify-center gap-2 rounded-xl px-3 py-3 text-sm font-semibold transition-all duration-300 ${
                isJobSeeker
                  ? "bg-brand-primary text-white shadow-sm"
                  : "text-slate-600 hover:bg-white hover:text-brand-primary"
              }`}
            >

              <UserRound size={18} />

              For Job Seekers

            </button>

            <button
              type="button"
              onClick={() => setActiveTab("employer")}
              aria-pressed={!isJobSeeker}
              className={`flex flex-1 items-center justify-center gap-2 rounded-xl px-3 py-3 text-sm font-semibold transition-all duration-300 ${
                !isJobSeeker
                  ? "bg-brand-primary text-white shadow-sm"
                  : "text-slate-600 hover:bg-white hover:text-brand-primary"
              }`}
            >

              <Building2 size={18} />

              For Employers

            </button>

          </div>

        </div>

        {/* Workflow Cards */}

        <div className="relative mt-10 sm:mt-14">
          {/* Desktop Horizontal Connecting Line */}
          <div
            aria-hidden="true"
            className="absolute left-[12.5%] right-[12.5%] top-10 hidden border-t-2 border-dashed border-brand-soft-sky lg:block"
          />

          {/* Mobile Compact Vertical Timeline */}
          <div className="relative space-y-5 pl-6 lg:hidden">
            <div
              aria-hidden="true"
              className="absolute bottom-6 left-[1.65rem] top-6 w-0.5 bg-gradient-to-b from-brand-accent via-brand-secondary to-brand-primary"
            />
            {steps.map((step) => {
              const Icon = step.icon;
              return (
                <div
                  key={`mobile-${activeTab}-${step.id}`}
                  className="relative flex items-start gap-4 rounded-2xl border border-brand-border bg-white p-4 shadow-2xs transition-all duration-200 hover:border-brand-accent"
                >
                  <div className="relative z-10 -ml-10 flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border-2 border-white bg-brand-ice-blue text-brand-primary shadow-sm">
                    <Icon size={21} strokeWidth={1.8} />
                    <span className="absolute -right-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-brand-primary text-[10px] font-bold text-white">
                      {step.id}
                    </span>
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-brand-deep-sky">
                      Step 0{step.id}
                    </p>
                    <h3 className="mt-1 text-base font-bold text-brand-dark">
                      {step.title}
                    </h3>
                    <p className="mt-1 text-sm leading-6 text-brand-muted">
                      {step.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Desktop Connected Step Cards */}
          <div className="relative hidden gap-6 lg:grid lg:grid-cols-4">
            {steps.map((step) => {
              const Icon = step.icon;

              return (
                <div
                  key={`desktop-${activeTab}-${step.id}`}
                  className="group flex flex-col items-center rounded-2xl border border-brand-border bg-white p-6 text-center transition-all duration-300 hover:-translate-y-1 hover:border-brand-accent hover:shadow-lg hover:shadow-brand-primary/5"
                >
                  {/* Step Icon */}
                  <div className="relative flex h-20 w-20 items-center justify-center rounded-2xl border border-brand-soft-sky bg-brand-ice-blue text-brand-primary ring-8 ring-white transition-all duration-300 group-hover:bg-brand-primary group-hover:text-white">
                    <Icon size={30} strokeWidth={1.7} />

                    <span className="absolute -right-2 -top-2 flex h-7 w-7 items-center justify-center rounded-full border-2 border-white bg-brand-secondary text-xs font-bold text-white">
                      {step.id}
                    </span>
                  </div>

                  {/* Step Content */}
                  <div className="mt-6">
                    <p className="text-xs font-bold uppercase tracking-widest text-brand-deep-sky">
                      Step 0{step.id}
                    </p>

                    <h3 className="mt-2.5 text-lg font-bold text-brand-dark">
                      {step.title}
                    </h3>

                    <p className="mt-2.5 text-sm leading-6 text-brand-muted">
                      {step.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Bottom CTA */}

        <div className="mt-14 text-center">

          <Link
            href={
              isJobSeeker
                ? "/register?role=job-seeker"
                : "/register?role=employer"
            }
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-primary px-7 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-brand-secondary"
          >

            {isJobSeeker
              ? "Start Your Career Journey"
              : "Start Hiring Talent"}

            <ArrowRight size={18} />

          </Link>

          <p className="mt-4 text-sm text-slate-500">

            {isJobSeeker
              ? "Discover opportunities. Build your future."
              : "Find qualified talent. Build stronger healthcare teams."}

          </p>

        </div>

      </div>

    </section>
  );
}