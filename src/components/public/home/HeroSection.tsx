
"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";

import {
  ArrowUpRight,
  ArrowRight,
  Search,
  MapPin,
  BriefcaseBusiness,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Check,
  ShieldCheck,
  HeartPulse,
  UsersRound,
} from "lucide-react";

const heroSlides = [
  {
    src: "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=1600&q=90",
    alt: "Healthcare professional in a modern clinical environment",
    eyebrow: "PURPOSE-DRIVEN CAREERS",
    heading: "Your expertise deserves the right opportunity.",
  },
  {
    src: "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=1600&q=85",
    alt: "Healthcare team collaborating with digital medical records",
    eyebrow: "VERIFIED EMPLOYERS",
    heading: "Connect directly with leading hospitals and clinics.",
  },
  {
    src: "https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=1600&q=85",
    alt: "Healthcare professionals discussing career growth",
    eyebrow: "CAREER ADVANCEMENT",
    heading: "Showcase your credentials and grow your healthcare network.",
  },
];

const popularSearches = [
  "Nurse",
  "Doctor",
  "Pharmacist",
  "Lab Technician",
  "Physiotherapist",
];

const jobTypes = [
  { label: "All Job Types", value: "" },
  { label: "Full Time", value: "FULL_TIME" },
  { label: "Part Time", value: "PART_TIME" },
  { label: "Contract", value: "CONTRACT" },
  { label: "Locum", value: "LOCUM" },
];

const highlights = [
  {
    icon: ShieldCheck,
    title: "Credential Verification",
    description: "Recruitment built around trust",
  },
  {
    icon: HeartPulse,
    title: "Healthcare Focused",
    description: "Dedicated to healthcare careers",
  },
  {
    icon: UsersRound,
    title: "Professional Network",
    description: "Connect with the right people",
  },
];

export default function HeroSection() {
  const router = useRouter();

  const [search, setSearch] = useState("");
  const [location, setLocation] = useState("");
  const [jobType, setJobType] = useState("");
  const [jobTypeOpen, setJobTypeOpen] = useState(false);
  const [activeSlide, setActiveSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const touchStartX = useRef<number | null>(null);
  const jobTypeDropdownRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!jobTypeOpen) return;
    function handleOutside(e: MouseEvent) {
      if (
        jobTypeDropdownRef.current &&
        !jobTypeDropdownRef.current.contains(e.target as Node)
      ) {
        setJobTypeOpen(false);
      }
    }
    function handleEscape(e: KeyboardEvent) {
      if (e.key === "Escape") setJobTypeOpen(false);
    }
    document.addEventListener("mousedown", handleOutside);
    window.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      window.removeEventListener("keydown", handleEscape);
    };
  }, [jobTypeOpen]);

  useEffect(() => {
    if (isPaused) return;
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }
    const timer = window.setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % heroSlides.length);
    }, 5500);
    return () => window.clearInterval(timer);
  }, [isPaused]);

  function handleSearch(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    const params = new URLSearchParams();

    if (search.trim()) {
      params.set("search", search.trim());
    }

    if (location.trim()) {
      params.set("location", location.trim());
    }

    if (jobType) {
      params.set("jobType", jobType);
    }

    const query = params.toString();

    router.push(
      query ? `/jobs?${query}` : "/jobs"
    );
  }

  return (
    <section className="overflow-hidden bg-brand-light">

      <div className="mx-auto max-w-[1440px] px-4 pt-6 sm:px-8 sm:pt-10 lg:px-12 lg:pt-16">

        {/* Main Hero */}

        <div className="grid items-center gap-6 sm:gap-8 lg:grid-cols-[1.1fr_1fr] lg:gap-16">

          {/* Left Content */}

          <div className="py-1 sm:py-3 lg:pb-20 lg:pt-10">

            {/* Eyebrow */}

            <div className="inline-flex items-center gap-2 rounded-full border border-brand-soft-sky bg-white/80 px-3 py-1.5 sm:border-0 sm:bg-transparent sm:px-0 sm:py-0">

              <span className="h-2 w-2 rounded-full bg-brand-accent" />

              <span className="text-[14px] font-semibold uppercase tracking-[0.05em] text-brand-deep-sky">

                THE FUTURE OF HEALTHCARE RECRUITMENT

              </span>

            </div>

            {/* Main Heading */}

            <h1 className="mt-4 text-[34px] font-semibold leading-[1.2] tracking-[-0.01em] text-brand-primary sm:mt-6 sm:text-[48px] lg:text-[60px]">

              Better careers.

              <span className="mt-1 block text-brand-secondary">

                Better healthcare.

              </span>

            </h1>

            {/* Description */}

            <p className="mt-4 max-w-lg text-[15px] leading-[1.6] text-brand-muted sm:mt-6 sm:text-[16px] sm:leading-[1.6]">

              Connecting exceptional healthcare
              professionals with organisations that
              make a difference. Discover your next
              opportunity with D5 Connect.

            </p>

            {/* CTA Buttons */}

            <div className="mt-6 flex flex-col gap-3 sm:mt-8 sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-7 sm:gap-y-4">

              <Link
                href="/jobs"
                className="group inline-flex min-h-[48px] w-full items-center justify-center gap-3 rounded-xl bg-brand-primary px-6 py-3.5 text-[15px] font-semibold text-white transition-all duration-300 hover:bg-brand-indigo sm:w-auto sm:rounded-full sm:px-7 sm:py-4"
              >

                Find your next job

                <ArrowUpRight
                  size={19}
                  className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                />

              </Link>

              <Link
                href="/register?role=employer"
                className="group inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-brand-soft-sky bg-white/80 px-5 py-2.5 text-sm font-semibold text-brand-primary transition-colors hover:border-brand-accent hover:bg-brand-pale-blue sm:w-auto sm:border-0 sm:bg-transparent sm:px-0 sm:py-0"
              >

                For employers

                <ArrowRight
                  size={18}
                  className="transition-transform group-hover:translate-x-1"
                />

              </Link>

            </div>

            {/* Supporting Text */}

            <div className="mt-6 hidden items-center gap-3 border-t border-brand-border pt-5 sm:flex lg:mt-10 lg:pt-6">

              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-pale-blue text-brand-primary">

                <HeartPulse size={21} />

              </div>

              <p className="max-w-xs text-xs leading-6 text-slate-500">

                Built for healthcare professionals.
                Designed for meaningful careers.

              </p>

            </div>

          </div>

          {/* Right Image Slider */}

          <div
            className="relative"
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
            onFocus={() => setIsPaused(true)}
            onBlur={() => setIsPaused(false)}
          >

            <div
              className="relative h-[250px] select-none overflow-hidden rounded-2xl bg-brand-pale-blue sm:h-[400px] sm:rounded-[28px] lg:h-[580px] lg:rounded-[40px]"
              onTouchStart={(e) => {
                touchStartX.current = e.touches[0]?.clientX ?? null;
              }}
              onTouchEnd={(e) => {
                if (touchStartX.current === null) return;
                const delta = (e.changedTouches[0]?.clientX ?? 0) - touchStartX.current;
                touchStartX.current = null;
                if (Math.abs(delta) > 40) {
                  if (delta > 0) {
                    setActiveSlide((prev) => (prev - 1 + heroSlides.length) % heroSlides.length);
                  } else {
                    setActiveSlide((prev) => (prev + 1) % heroSlides.length);
                  }
                }
              }}
            >

              {heroSlides.map((slide, index) => (
                <div
                  key={slide.src}
                  aria-hidden={index !== activeSlide}
                  className={`absolute inset-0 transition-opacity duration-700 ${
                    index === activeSlide
                      ? "opacity-100"
                      : "pointer-events-none opacity-0"
                  }`}
                >
                  <Image
                    src={slide.src}
                    alt={slide.alt}
                    fill
                    preload={index === 0}
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    className="object-cover object-[center_30%]"
                  />

                  {/* Subtle Image Overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />

                  {/* Image Caption */}
                  <div className="absolute bottom-14 left-6 right-6 lg:bottom-24 lg:left-9 lg:right-9">
                    <p className="text-[14px] font-semibold uppercase tracking-[0.05em] text-brand-soft-sky">
                      {slide.eyebrow}
                    </p>

                    <h2 className="mt-2.5 max-w-sm text-[24px] font-semibold leading-[1.2] tracking-[-0.01em] text-white sm:text-[32px]">
                      {slide.heading}
                    </h2>
                  </div>
                </div>
              ))}

              {/* Slider Controls */}
              <div className="absolute bottom-4 left-6 right-6 z-10 flex items-center justify-between lg:bottom-16 lg:left-9 lg:right-9">
                <div className="flex items-center gap-1.5 rounded-full bg-slate-950/45 px-2.5 py-1.5 backdrop-blur-xs">
                  {heroSlides.map((slide, idx) => (
                    <button
                      key={slide.eyebrow}
                      type="button"
                      aria-label={`Show slide ${idx + 1}`}
                      onClick={() => setActiveSlide(idx)}
                      className={`h-2 rounded-full transition-all ${
                        idx === activeSlide
                          ? "w-6 bg-brand-accent"
                          : "w-2 bg-white/65 hover:bg-white"
                      }`}
                    />
                  ))}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    aria-label="Previous hero slide"
                    onClick={() =>
                      setActiveSlide(
                        (prev) => (prev - 1 + heroSlides.length) % heroSlides.length
                      )
                    }
                    className="flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-brand-primary shadow-sm transition hover:bg-white"
                  >
                    <ChevronLeft size={18} />
                  </button>
                  <button
                    type="button"
                    aria-label="Next hero slide"
                    onClick={() =>
                      setActiveSlide((prev) => (prev + 1) % heroSlides.length)
                    }
                    className="flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-brand-primary shadow-sm transition hover:bg-white"
                  >
                    <ChevronRight size={18} />
                  </button>
                </div>
              </div>

            </div>

          </div>

        </div>

        {/* Floating Job Search Bar */}

        <div className="relative z-10 mt-5 lg:-mt-14">

          <div className="rounded-2xl border border-brand-border bg-white shadow-[0_12px_36px_rgba(12,6,113,0.08)] lg:rounded-[24px] lg:p-5 lg:shadow-[0_15px_60px_rgba(15,23,42,0.08)]">

            <form
              onSubmit={handleSearch}
              className="flex flex-col lg:grid lg:grid-cols-[1.3fr_1fr_0.9fr_auto] lg:items-center lg:gap-3"
            >

              <div className="divide-y divide-brand-border lg:col-span-3 lg:grid lg:grid-cols-[1.3fr_1fr_0.9fr] lg:divide-x lg:divide-y-0">

                {/* Job Title */}

                <div className="flex min-h-[52px] items-center gap-3.5 px-4 py-2.5 transition-colors focus-within:bg-brand-ice-blue/40 lg:px-5 lg:py-3">

                  <Search
                    size={20}
                    strokeWidth={1.8}
                    className="shrink-0 text-[#50C4FA] lg:h-[22px] lg:w-[22px]"
                  />

                  <div className="min-w-0 flex-1">

                    <label
                      htmlFor="hero-search"
                      className="block text-[11px] font-semibold uppercase tracking-wider text-brand-primary lg:normal-case lg:tracking-normal lg:text-xs lg:text-brand-dark"
                    >
                      What
                    </label>

                    <input
                      id="hero-search"
                      type="search"
                      value={search}
                      onChange={(event) =>
                        setSearch(event.target.value)
                      }
                      placeholder="Job title or specialty"
                      className="mt-0.5 w-full bg-transparent text-sm text-brand-dark outline-none placeholder:text-slate-400 focus:outline-none focus-visible:!outline-none"
                    />

                  </div>

                </div>

                {/* Location */}

                <div className="flex min-h-[52px] items-center gap-3.5 px-4 py-2.5 transition-colors focus-within:bg-brand-ice-blue/40 lg:px-5 lg:py-3">

                  <MapPin
                    size={20}
                    strokeWidth={1.8}
                    className="shrink-0 text-[#50C4FA] lg:h-[22px] lg:w-[22px]"
                  />

                  <div className="min-w-0 flex-1">

                    <label
                      htmlFor="hero-location"
                      className="block text-[11px] font-semibold uppercase tracking-wider text-brand-primary lg:normal-case lg:tracking-normal lg:text-xs lg:text-brand-dark"
                    >
                      Where
                    </label>

                    <input
                      id="hero-location"
                      type="search"
                      value={location}
                      onChange={(event) =>
                        setLocation(event.target.value)
                      }
                      placeholder="City or location"
                      className="mt-0.5 w-full bg-transparent text-sm text-brand-dark outline-none placeholder:text-slate-400 focus:outline-none focus-visible:!outline-none"
                    />

                  </div>

                </div>

                {/* Employment Type */}

                <div
                  ref={jobTypeDropdownRef}
                  className="relative flex min-h-[52px] items-center gap-3.5 px-4 py-2.5 transition-colors focus-within:bg-brand-ice-blue/40 lg:px-5 lg:py-3"
                >

                  <BriefcaseBusiness
                    size={20}
                    strokeWidth={1.8}
                    className="shrink-0 text-[#50C4FA] lg:h-[22px] lg:w-[22px]"
                  />

                  <div className="min-w-0 flex-1">

                    <span
                      id="hero-job-type-label"
                      className="block text-[11px] font-semibold uppercase tracking-wider text-brand-primary lg:normal-case lg:tracking-normal lg:text-xs lg:text-brand-dark"
                    >
                      Employment Type
                    </span>

                    <button
                      type="button"
                      aria-haspopup="listbox"
                      aria-expanded={jobTypeOpen}
                      aria-labelledby="hero-job-type-label"
                      onClick={() => setJobTypeOpen((prev) => !prev)}
                      className="mt-0.5 flex w-full items-center justify-between gap-2 bg-transparent text-left text-sm text-brand-dark outline-none focus:outline-none focus-visible:!outline-none lg:text-slate-600"
                    >
                      <span className="truncate">
                        {jobTypes.find((t) => t.value === jobType)?.label ||
                          "All Job Types"}
                      </span>
                      <ChevronDown
                        size={16}
                        className={`shrink-0 text-slate-400 transition-transform duration-200 ${
                          jobTypeOpen ? "rotate-180 text-brand-primary" : ""
                        }`}
                      />
                    </button>

                  </div>

                  {jobTypeOpen && (
                    <div
                      role="listbox"
                      aria-labelledby="hero-job-type-label"
                      className="absolute left-2 right-2 top-[calc(100%+6px)] z-30 overflow-hidden rounded-2xl border border-brand-border bg-white p-1.5 shadow-[0_16px_40px_rgba(12,6,113,0.14)] lg:left-0 lg:right-0"
                    >
                      {jobTypes.map((type) => {
                        const selected = jobType === type.value;
                        return (
                          <button
                            key={type.value || "ALL"}
                            type="button"
                            role="option"
                            aria-selected={selected}
                            onClick={() => {
                              setJobType(type.value);
                              setJobTypeOpen(false);
                            }}
                            className={`flex min-h-[42px] w-full items-center justify-between rounded-xl px-3.5 py-2 text-left text-sm transition-colors ${
                              selected
                                ? "bg-brand-lavender font-semibold text-brand-primary"
                                : "text-brand-dark hover:bg-brand-ice-blue hover:text-brand-primary"
                            }`}
                          >
                            <span>{type.label}</span>
                            {selected && (
                              <Check size={15} className="shrink-0 text-brand-secondary" />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  )}

                </div>

              </div>

              {/* Search Button */}

              <div className="border-t border-brand-border p-3 lg:border-0 lg:p-0">
                <button
                  type="submit"
                  className="group flex min-h-[48px] w-full items-center justify-center gap-2.5 rounded-xl bg-[#0C0671] px-7 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-indigo lg:min-h-16 lg:w-auto lg:rounded-2xl lg:py-4"
                >

                  Search Jobs

                  <ArrowRight
                    size={18}
                    className="transition-transform group-hover:translate-x-1"
                  />

                </button>
              </div>

            </form>

          </div>

          {/* Popular Searches */}

          <div className="no-scrollbar mt-4 flex items-center gap-2 overflow-x-auto pb-1 sm:mt-6 sm:flex-wrap sm:gap-2.5 sm:overflow-visible sm:pb-0">

            <span className="shrink-0 text-xs font-medium text-brand-muted">

              Popular:

            </span>

            {popularSearches.map((keyword) => (
              <Link
                key={keyword}
                href={`/jobs?search=${encodeURIComponent(
                  keyword
                )}`}
                className="shrink-0 rounded-full border border-brand-soft-sky bg-white/90 px-3.5 py-1.5 text-xs font-medium text-brand-primary transition-colors hover:border-brand-accent hover:bg-brand-pale-blue sm:px-4 sm:py-2"
              >

                {keyword}

              </Link>
            ))}

          </div>

        </div>

        {/* Bottom Highlights */}

        <div className="mt-6 pb-8 sm:mt-12 sm:border-t sm:border-brand-border sm:py-9 lg:mt-14 lg:py-10">
          <div className="divide-y divide-brand-border rounded-2xl border border-brand-soft-sky bg-white/90 sm:grid sm:grid-cols-3 sm:gap-7 sm:divide-y-0 sm:rounded-none sm:border-0 sm:bg-transparent">

          {highlights.map((item) => {
            const Icon = item.icon;

            return (
              <div
                key={item.title}
                className="flex items-center gap-3.5 px-4 py-3.5 sm:justify-center sm:p-0"
              >

                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-ice-blue text-brand-deep-sky sm:h-12 sm:w-12 sm:rounded-full sm:border sm:border-brand-soft-sky sm:bg-white">

                  <Icon
                    size={20}
                    strokeWidth={1.7}
                  />

                </div>

                <div>

                  <h3 className="text-sm font-semibold text-brand-primary">

                    {item.title}

                  </h3>

                  <p className="mt-0.5 text-xs leading-5 text-brand-muted">

                    {item.description}

                  </p>

                </div>

              </div>
            );
          })}

          </div>
        </div>

      </div>

    </section>
  );
}
