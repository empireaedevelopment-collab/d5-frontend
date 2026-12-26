"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BriefcaseBusiness,
  ClipboardList,
  Home,
  Menu,
  MessageSquare,
  Search,
} from "lucide-react";

interface MobileBottomNavProps {
  dashboardPath: string;
  onMoreClick: () => void;
}

export default function MobileBottomNav({
  dashboardPath,
  onMoreClick,
}: MobileBottomNavProps) {
  const pathname = usePathname();

  if (dashboardPath !== "/job-seeker" && dashboardPath !== "/employer") {
    return null;
  }

  const items =
    dashboardPath === "/job-seeker"
      ? [
          { label: "Home", href: "/job-seeker", icon: Home },
          { label: "Jobs", href: "/job-seeker/jobs", icon: Search },
          {
            label: "Applications",
            href: "/job-seeker/applications",
            icon: ClipboardList,
          },
          {
            label: "Messages",
            href: "/job-seeker/messages",
            icon: MessageSquare,
          },
        ]
      : [
          { label: "Home", href: "/employer", icon: Home },
          { label: "Jobs", href: "/employer/jobs", icon: BriefcaseBusiness },
          {
            label: "Applicants",
            href: "/employer/applications",
            icon: ClipboardList,
          },
          {
            label: "Messages",
            href: "/employer/messages",
            icon: MessageSquare,
          },
        ];

  function isActive(href: string) {
    if (href === dashboardPath) {
      return pathname === href;
    }
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  return (
    <nav
      aria-label="Mobile bottom navigation"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-brand-border bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden"
    >
      <div className="grid grid-cols-5">
        {items.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={`flex min-h-[56px] flex-col items-center justify-center gap-1 px-1 py-1.5 text-[11px] font-medium transition-colors ${
                active
                  ? "font-semibold text-brand-primary"
                  : "text-brand-muted hover:text-brand-primary"
              }`}
            >
              <span
                className={`flex h-7 w-11 items-center justify-center rounded-full transition-colors ${
                  active ? "bg-brand-pale-blue text-brand-deep-sky" : ""
                }`}
              >
                <Icon size={19} />
              </span>
              <span className="truncate">{item.label}</span>
            </Link>
          );
        })}

        <button
          type="button"
          onClick={onMoreClick}
          aria-label="Open more navigation options"
          className="flex min-h-[56px] flex-col items-center justify-center gap-1 px-1 py-1.5 text-[11px] font-medium text-brand-muted transition-colors hover:text-brand-primary"
        >
          <span className="flex h-7 w-11 items-center justify-center rounded-full">
            <Menu size={19} />
          </span>
          <span>More</span>
        </button>
      </div>
    </nav>
  );
}

