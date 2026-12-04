"use client";

import { useMediaQuery } from "@heroui/react";

/** Viewport width, in px, below which the layout switches to mobile. Matches Tailwind's `md` breakpoint. */
export const MOBILE_BREAKPOINT = 768;

/**
 * Whether the viewport is narrower than the mobile breakpoint. Pair it with Tailwind's `md:` variant: `true`
 * here means `md:` classes do not apply.
 *
 * Always `false` on the server and on the first client render, then updated after mount, so SSR markup and
 * hydration agree.
 */
export function useMobile(): boolean {
  return useMediaQuery(`(max-width: ${MOBILE_BREAKPOINT - 1}px)`, { initializeWithValue: false });
}
