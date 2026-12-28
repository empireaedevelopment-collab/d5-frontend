"use client";

import type { ReactNode } from "react";
import { toast } from "sonner";
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Info,
  X,
} from "lucide-react";

export type NotifyVariant = "success" | "error" | "warning" | "info";

export interface NotifyOptions {
  id?: string;
  duration?: number;
  action?: {
    label: string;
    onClick: () => void;
  };
}

const variantStyles: Record<
  NotifyVariant,
  {
    border: string;
    accent: string;
    iconWrap: string;
    title: string;
    actionBtn: string;
    icon: ReactNode;
    role: "status" | "alert";
  }
> = {
  success: {
    border: "border-[#06B59A]/35 bg-white",
    accent: "bg-[#06B59A]",
    iconWrap: "bg-[#E5F8F3] text-[#007E70]",
    title: "text-[#0C0671]",
    actionBtn: "bg-[#E5F8F3] text-[#007E70] hover:bg-[#06B59A] hover:text-white",
    icon: <CheckCircle2 size={18} strokeWidth={2.1} />,
    role: "status",
  },
  error: {
    border: "border-[#DC2626]/35 bg-white",
    accent: "bg-[#DC2626]",
    iconWrap: "bg-red-50 text-[#DC2626]",
    title: "text-[#991B1B]",
    actionBtn: "bg-red-50 text-[#DC2626] hover:bg-[#DC2626] hover:text-white",
    icon: <AlertCircle size={18} strokeWidth={2.1} />,
    role: "alert",
  },
  warning: {
    border: "border-[#D97706]/35 bg-white",
    accent: "bg-[#D97706]",
    iconWrap: "bg-amber-50 text-[#D97706]",
    title: "text-[#92400E]",
    actionBtn: "bg-amber-50 text-[#B45309] hover:bg-[#D97706] hover:text-white",
    icon: <AlertTriangle size={18} strokeWidth={2.1} />,
    role: "alert",
  },
  info: {
    border: "border-[#50C4FA]/50 bg-white",
    accent: "bg-[#50C4FA]",
    iconWrap: "bg-[#F0F9FF] text-[#0369A1]",
    title: "text-[#0C0671]",
    actionBtn: "bg-[#E0F2FE] text-[#0369A1] hover:bg-[#0C0671] hover:text-white",
    icon: <Info size={18} strokeWidth={2.1} />,
    role: "status",
  },
};

function showToast(
  variant: NotifyVariant,
  title: string,
  message?: string,
  options?: NotifyOptions
) {
  const style = variantStyles[variant];
  const dedupeId =
    options?.id ?? `${variant}:${title.trim()}:${(message ?? "").trim()}`;
  const defaultDuration =
    variant === "error" || variant === "warning" ? Infinity : 5000;

  return toast.custom(
    (t) => (
      <div
        role={style.role}
        aria-live={variant === "error" || variant === "warning" ? "assertive" : "polite"}
        className={`pointer-events-auto relative flex w-full max-w-[380px] items-start gap-3 overflow-hidden rounded-2xl border p-4 font-sans shadow-lg shadow-[#0C0671]/10 transition-all ${style.border}`}
      >
        <span
          aria-hidden="true"
          className={`absolute inset-y-0 left-0 w-1 ${style.accent}`}
        />

        <span
          className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${style.iconWrap}`}
        >
          {style.icon}
        </span>

        <div className="min-w-0 flex-1 pr-1">
          <p className={`text-sm font-bold leading-snug ${style.title}`}>
            {title}
          </p>
          {message && (
            <p className="mt-1 text-xs leading-relaxed text-[#64748B]">
              {message}
            </p>
          )}
          {options?.action && (
            <button
              type="button"
              onClick={() => {
                options.action?.onClick();
                toast.dismiss(t);
              }}
              className={`mt-2.5 inline-flex items-center rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${style.actionBtn}`}
            >
              {options.action.label}
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={() => toast.dismiss(t)}
          aria-label="Dismiss notification"
          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-[#20243A]"
        >
          <X size={15} />
        </button>
      </div>
    ),
    {
      id: dedupeId,
      duration: options?.duration ?? defaultDuration,
    }
  );
}

export const notify = {
  success: (title: string, message?: string, options?: NotifyOptions) =>
    showToast("success", title, message, options),
  error: (title: string, message?: string, options?: NotifyOptions) =>
    showToast("error", title, message, options),
  warning: (title: string, message?: string, options?: NotifyOptions) =>
    showToast("warning", title, message, options),
  info: (title: string, message?: string, options?: NotifyOptions) =>
    showToast("info", title, message, options),
  dismiss: (id?: string | number) => toast.dismiss(id),
};

