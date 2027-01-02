"use client";

import { useEffect, type RefObject } from "react";

/**
 * Automatically scrolls the nearest scrollable container (e.g., modal body or page)
 * to an inline validation error alert and focuses it for immediate visibility and accessibility.
 */
export function useScrollToError(
  error: string | null | undefined,
  errorRef: RefObject<HTMLElement | null>
) {
  useEffect(() => {
    if (!error) return;
    const el = errorRef.current;
    if (!el) return;

    const raf = requestAnimationFrame(() => {
      el.scrollIntoView({ behavior: "smooth", block: "nearest" });
      el.focus({ preventScroll: true });
    });

    return () => cancelAnimationFrame(raf);
  }, [error, errorRef]);
}
