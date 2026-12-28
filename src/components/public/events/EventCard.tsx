import Link from "next/link";
import SafeImage from "@/components/common/SafeImage";

import {
    CalendarDays,
    MapPin,
    Clock3,
    Award,
    ArrowRight,
    UsersRound,
    GraduationCap,
    Video,
    HeartPulse,
    Sparkles,
    Building2,
} from "lucide-react";

import type { HealthcareEvent } from "@/types/event";

interface EventCardProps {
    event: HealthcareEvent;
}

const categoryStyles: Record<
    string,
    { label: string; icon: typeof UsersRound; color: string }
> = {
    CONFERENCE: {
        label: "Conference",
        icon: UsersRound,
        color: "bg-brand-mint text-brand-dark-teal",
    },
    COURSE: {
        label: "Course",
        icon: GraduationCap,
        color: "bg-blue-50 text-blue-700",
    },
    WEBINAR: {
        label: "Webinar",
        icon: Video,
        color: "bg-violet-50 text-violet-700",
    },
    WORKSHOP: {
        label: "Workshop",
        icon: HeartPulse,
        color: "bg-orange-50 text-orange-700",
    },
    JOB_FAIR: {
        label: "Job Fair",
        icon: UsersRound,
        color: "bg-teal-50 text-teal-700",
    },
    HEALTH_FAIR: {
        label: "Health Fair",
        icon: HeartPulse,
        color: "bg-rose-50 text-rose-700",
    },
    SHORT_COURSE: {
        label: "Short Course",
        icon: GraduationCap,
        color: "bg-indigo-50 text-indigo-700",
    },
};

const modeLabels = {
    ONLINE: "Online",
    OFFLINE: "In Person",
    HYBRID: "Hybrid",
};

function formatCurrency(amount: number, currency?: string) {
    try {
        return new Intl.NumberFormat("en-IN", {
            style: "currency",
            currency: currency || "INR",
            maximumFractionDigits: 0,
        }).format(amount);
    } catch {
        return `INR ${amount}`;
    }
}

export default function EventCard({
    event,
}: EventCardProps) {
    const category = categoryStyles[event.category] ?? {
        label:
            typeof event.category === "string"
                ? event.category.replaceAll("_", " ")
                : "Event",
        color: "bg-brand-mint text-brand-dark-teal",
        icon: CalendarDays,
    };

    const Icon = category.icon;

    const parsedDate = event.startDate
        ? new Date(event.startDate)
        : null;
    const formattedDate =
        parsedDate && !Number.isNaN(parsedDate.getTime())
            ? new Intl.DateTimeFormat("en-IN", {
                  day: "numeric",
                  month: "short",
                  year: "numeric",
                  timeZone: "UTC",
              }).format(parsedDate)
            : "Date TBA";

    const formattedDeadline =
        event.registrationDeadline &&
        !Number.isNaN(new Date(event.registrationDeadline).getTime())
            ? new Intl.DateTimeFormat("en-IN", {
                  day: "numeric",
                  month: "short",
                  year: "numeric",
                  timeZone: "UTC",
              }).format(new Date(event.registrationDeadline))
            : null;

    const calendarMonth =
        parsedDate && !Number.isNaN(parsedDate.getTime())
            ? new Intl.DateTimeFormat("en-IN", {
                  month: "short",
                  timeZone: "UTC",
              }).format(parsedDate)
            : "TBA";

    const calendarDay =
        parsedDate && !Number.isNaN(parsedDate.getTime())
            ? new Intl.DateTimeFormat("en-IN", {
                  day: "2-digit",
                  timeZone: "UTC",
              }).format(parsedDate)
            : "--";

    const formattedPrice =
        !event.price || event.price === 0
            ? "Free"
            : formatCurrency(event.price, event.currency);

    return (
        <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-brand-border bg-white transition-all duration-300 hover:-translate-y-1 hover:border-brand-accent hover:shadow-xl hover:shadow-brand-primary/5">

            {/* Event Banner */}

            <div
                className={`relative flex h-44 items-center justify-center overflow-hidden ${category.color}`}
            >

                {event.image ? (
                    <SafeImage
                        src={event.image}
                        alt={event.title}
                        fill
                        sizes="(max-width: 640px) 100vw, 25vw"
                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                        fallback={<Icon size={64} strokeWidth={1.2} />}
                    />
                ) : (
                    <Icon size={64} strokeWidth={1.2} />
                )}

                {/* Calendar-Style Date Indicator */}
                <div className="absolute left-3.5 top-3.5 flex flex-col items-center justify-center rounded-xl bg-white/95 px-2.5 py-1.5 text-center shadow-sm backdrop-blur-xs">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-brand-deep-sky">
                        {calendarMonth}
                    </span>
                    <span className="text-base font-extrabold leading-tight text-brand-primary">
                        {calendarDay}
                    </span>
                </div>

                {/* Top Right Badges */}
                <div className="absolute right-3.5 top-3.5 flex flex-col items-end gap-1.5">
                    {event.isFeatured && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-brand-primary px-2.5 py-1 text-[11px] font-semibold text-white shadow-sm">
                            <Sparkles size={11} className="text-brand-accent" />
                            Featured
                        </span>
                    )}
                    <span className="rounded-md bg-white/95 px-2.5 py-1 text-xs font-semibold text-brand-dark shadow-sm backdrop-blur-xs">
                        {modeLabels[event.mode] ?? event.mode ?? "Online"}
                    </span>
                </div>

                {/* Category Label */}
                <span className="absolute bottom-3 left-3.5 rounded-md bg-white/95 px-2.5 py-1 text-xs font-semibold text-brand-primary shadow-sm backdrop-blur-xs">
                    {category.label}
                </span>

            </div>

            {/* Card Content */}

            <div className="flex flex-1 flex-col p-5">

                <div className="flex items-center gap-2 text-xs font-semibold text-brand-deep-sky">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-brand-ice-blue text-brand-primary">
                        <Building2 size={13} />
                    </span>
                    <span className="truncate">{event.organizer}</span>
                </div>

                <Link
                    href={`/events/${event.id}`}
                    className="mt-2 text-lg font-bold leading-snug text-brand-dark transition-colors hover:text-brand-primary"
                >
                    {event.title}
                </Link>

                <p className="mt-3 line-clamp-2 text-sm leading-6 text-slate-500">
                    {event.description}
                </p>

                {/* Event Details */}

                <div className="mt-5 space-y-3">

                    <div className="flex items-center gap-2.5 text-sm text-slate-600">
                        <CalendarDays
                            size={17}
                            className="shrink-0 text-slate-400"
                        />
                        {formattedDate}
                    </div>

                    <div className="flex items-center gap-2.5 text-sm text-slate-600">
                        <MapPin
                            size={17}
                            className="shrink-0 text-slate-400"
                        />
                        {event.location}
                    </div>

                    <div className="flex items-center gap-2.5 text-sm text-slate-600">
                        <Clock3
                            size={17}
                            className="shrink-0 text-slate-400"
                        />
                        {formattedDeadline
                            ? `Register by ${formattedDeadline}`
                            : event.duration}
                    </div>

                </div>

                {/* Certificate */}

                {event.certificateProvided && (
                    <div className="mt-4 flex items-center gap-2 rounded-lg bg-brand-ice-blue px-3 py-2 text-xs font-medium text-brand-deep-sky">

                        <Award size={17} />

                        Certificate Provided

                    </div>
                )}

                {/* Price and CTA */}

                <div className="mt-auto pt-6">

                    <div className="flex items-center justify-between border-t border-slate-100 pt-4">

                        <div>
                            <p className="text-xs text-slate-500">
                                Registration Fee
                            </p>

                            <p className="mt-1 text-xl font-bold text-brand-primary">
                                {formattedPrice}
                            </p>
                        </div>

                        <span
                            className={`text-xs font-medium ${event.registrationOpen
                                    ? "text-brand-dark-teal"
                                    : "text-slate-500"
                                }`}
                        >
                            {event.registrationOpen
                                ? "Registration Open"
                                : "Registration Closed"}
                        </span>

                    </div>

                    <Link
                        href={`/events/${event.id}`}
                        className={`mt-4 flex w-full items-center justify-between rounded-xl px-4 py-3 text-sm font-semibold transition-colors ${
                            event.registrationOpen
                                ? "bg-brand-primary text-white hover:bg-brand-indigo"
                                : "border border-brand-soft-sky bg-brand-ice-blue/60 text-brand-primary hover:bg-brand-primary hover:text-white"
                        }`}
                    >
                        {event.registrationOpen ? "Register Now" : "View Details"}

                        <ArrowRight size={17} />
                    </Link>

                </div>

            </div>

        </article>
    );
}