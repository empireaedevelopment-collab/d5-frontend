
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import {
  Menu,
  Bell,
  ChevronDown,
  ChevronRight,
  UserRound,
  Settings,
  LogOut,
  ExternalLink,
  Search,
} from "lucide-react";

import GlobalSearchModal from "./GlobalSearchModal";

import { notificationService } from "@/services/notificationService";
import { getOrCreateRealtimeSocket } from "@/lib/socket";
import type { AuthUser } from "@/types/auth";
import type { DashboardNavGroup } from "@/types/dashboard";

interface DashboardHeaderProps {
  user: AuthUser;
  navigation: DashboardNavGroup[];
  dashboardPath: string;
  onMenuClick: () => void;
  onLogout: () => void;
  loggingOut: boolean;
}

export default function DashboardHeader({
  user,
  navigation,
  dashboardPath,
  onMenuClick,
  onLogout,
  loggingOut,
}: DashboardHeaderProps) {
  const pathname = usePathname();
  const [profileOpen, setProfileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    function onGlobalKeyDown(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    }
    window.addEventListener("keydown", onGlobalKeyDown);
    return () => window.removeEventListener("keydown", onGlobalKeyDown);
  }, []);

  useEffect(() => {
    if (user.id.startsWith("demo-")) return;
    let active = true;
    notificationService
      .getUnreadCount()
      .then((count) => {
        if (active) setUnreadCount(count);
      })
      .catch(() => {});

    const socket = getOrCreateRealtimeSocket();
    const onUnreadCount = (payload: { unreadCount?: number }) => {
      if (active && typeof payload?.unreadCount === "number") {
        setUnreadCount(payload.unreadCount);
      }
    };
    socket.on("notification:unread_count", onUnreadCount);

    return () => {
      active = false;
      socket.off("notification:unread_count", onUnreadCount);
    };
  }, [user.id, pathname]);

  useEffect(() => {
    if (!profileOpen) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setProfileOpen(false);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [profileOpen]);

  const matchedItem = navigation
    .flatMap((group) =>
      group.items.map((item) => ({ ...item, groupTitle: group.title }))
    )
    .filter(
      (item) =>
        pathname === item.href ||
        pathname.startsWith(`${item.href}/`)
    )
    .sort((a, b) => b.href.length - a.href.length)[0];

  const initials = user.fullName
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((name) => name.charAt(0).toUpperCase())
    .join("");

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-brand-border bg-white/95 px-4 backdrop-blur sm:px-6 lg:h-20 lg:px-8">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Open navigation"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-brand-primary transition-colors hover:bg-brand-ice-blue lg:hidden"
        >
          <Menu size={22} />
        </button>

        <div className="min-w-0">
          <p className="flex items-center gap-1 truncate text-xs text-brand-muted">
            <span>{matchedItem?.groupTitle || "Workspace"}</span>
            <ChevronRight size={12} className="shrink-0 text-slate-400" />
            <span className="truncate font-semibold text-brand-deep-sky">
              {matchedItem?.label || "Dashboard"}
            </span>
          </p>

          <h1 className="truncate text-base font-bold text-brand-primary sm:text-lg">
            {matchedItem?.label || "Dashboard"}
          </h1>
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-4">
        <button
          type="button"
          onClick={() => setSearchOpen(true)}
          aria-label="Search dashboard (Ctrl+K)"
          className="inline-flex h-10 items-center justify-between gap-3 rounded-xl border border-brand-border bg-brand-background px-3 text-xs font-medium text-brand-muted transition-all hover:border-brand-accent hover:bg-brand-ice-blue hover:text-brand-primary sm:min-w-[200px]"
        >
          <span className="flex items-center gap-2">
            <Search size={16} className="text-brand-accent" />
            <span className="hidden sm:inline">Search...</span>
          </span>
          <kbd className="hidden rounded-md border border-brand-border bg-white px-1.5 py-0.5 text-[10px] font-semibold text-brand-muted shadow-2xs md:inline">
            Ctrl K
          </kbd>
        </button>

        <Link
          href="/"
          className="hidden items-center gap-2 text-xs font-medium text-slate-500 hover:text-brand-primary lg:flex"
        >
          Visit Website
          <ExternalLink size={14} />
        </Link>

        <Link
          href={`${dashboardPath}/notifications`}
          aria-label={
            unreadCount > 0
              ? `Notifications (${unreadCount} unread)`
              : "Notifications"
          }
          className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-brand-border text-brand-muted transition-colors hover:border-brand-accent hover:bg-brand-ice-blue hover:text-brand-primary"
        >
          <Bell size={20} />
          {unreadCount > 0 && (
            <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-brand-primary px-1 text-[10px] font-bold text-white ring-2 ring-white">
              {unreadCount > 99 ? "99+" : unreadCount}
            </span>
          )}
        </Link>

        <div className="relative border-l border-slate-200 pl-3 sm:pl-5">
          <button
            type="button"
            aria-expanded={profileOpen}
            onClick={() => setProfileOpen(!profileOpen)}
            className="flex items-center gap-2.5 rounded-xl px-1.5 py-1 transition-colors hover:bg-brand-ice-blue/60 sm:gap-3"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-full border border-brand-soft-sky bg-brand-lavender text-sm font-bold text-brand-primary">
              {initials || "U"}
            </div>

            <div className="hidden max-w-36 text-left sm:block">
              <p className="truncate text-sm font-semibold text-brand-dark">
                {user.fullName}
              </p>

              <p className="text-[11px] font-semibold uppercase tracking-wide text-brand-deep-sky">
                {user.role.replaceAll("_", " ")}
              </p>
            </div>

            <ChevronDown
              size={16}
              className={`hidden text-slate-400 transition-transform duration-200 sm:block ${
                profileOpen ? "rotate-180 text-brand-primary" : ""
              }`}
            />
          </button>

          {profileOpen && (
            <>
              <button
                type="button"
                aria-label="Close profile menu"
                onClick={() => setProfileOpen(false)}
                className="fixed inset-0 z-10 cursor-default"
              />

              <div
                role="menu"
                aria-label="Account menu"
                className="absolute right-0 top-14 z-50 w-64 overflow-hidden rounded-2xl border border-brand-border bg-white shadow-xl shadow-brand-primary/10"
              >
                <div className="border-b border-brand-border bg-brand-ice-blue/60 p-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-brand-soft-sky bg-white text-sm font-bold text-brand-primary">
                      {initials || "U"}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-brand-dark">
                        {user.fullName}
                      </p>
                      <p className="truncate text-xs text-brand-muted">
                        {user.email}
                      </p>
                    </div>
                  </div>
                  <span className="mt-2.5 inline-flex items-center rounded-full border border-brand-soft-sky bg-white px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-brand-deep-sky">
                    {user.role.replaceAll("_", " ")}
                  </span>
                </div>

                <div className="space-y-1 p-2">
                  <Link
                    role="menuitem"
                    href={`${dashboardPath}/profile`}
                    onClick={() => setProfileOpen(false)}
                    className="flex items-center gap-3 whitespace-nowrap rounded-xl px-3 py-2.5 text-sm font-medium text-brand-dark transition-colors hover:bg-brand-ice-blue hover:text-brand-primary"
                  >
                    <UserRound size={17} className="shrink-0 text-brand-deep-sky" />
                    <span>My Profile</span>
                  </Link>

                  <Link
                    role="menuitem"
                    href={`${dashboardPath}/settings`}
                    onClick={() => setProfileOpen(false)}
                    className="flex items-center gap-3 whitespace-nowrap rounded-xl px-3 py-2.5 text-sm font-medium text-brand-dark transition-colors hover:bg-brand-ice-blue hover:text-brand-primary"
                  >
                    <Settings size={17} className="shrink-0 text-brand-deep-sky" />
                    <span>Settings</span>
                  </Link>

                  <Link
                    role="menuitem"
                    href="/"
                    onClick={() => setProfileOpen(false)}
                    className="flex items-center gap-3 whitespace-nowrap rounded-xl px-3 py-2.5 text-sm font-medium text-brand-dark transition-colors hover:bg-brand-ice-blue hover:text-brand-primary lg:hidden"
                  >
                    <ExternalLink size={17} className="shrink-0 text-brand-deep-sky" />
                    <span>Visit Website</span>
                  </Link>

                  <div className="my-1 border-t border-slate-100" />

                  <button
                    role="menuitem"
                    type="button"
                    disabled={loggingOut}
                    onClick={() => {
                      setProfileOpen(false);
                      onLogout();
                    }}
                    className="flex w-full items-center gap-3 whitespace-nowrap rounded-xl px-3 py-2.5 text-left text-sm font-semibold text-red-600 transition-colors hover:bg-red-50 disabled:opacity-60"
                  >
                    <LogOut size={17} className="shrink-0" />
                    <span>Sign Out</span>
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      <GlobalSearchModal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        navigation={navigation}
        roleKey={user.role}
      />
    </header>
  );
}
