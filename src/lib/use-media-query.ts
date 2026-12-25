"use client";

import { useCallback, useSyncExternalStore } from "react";

/** Devices whose pointer can rest on something without pressing it. */
export const HOVER_QUERY = "(hover: hover) and (pointer: fine)";

/**
 * Whether a media query matches, kept up to date. False on the server and
 * while hydrating, so the first client render agrees with the server's HTML.
 */
export function useMediaQuery(query: string): boolean {
  const subscribe = useCallback(
    (onChange: () => void) => {
      const media = window.matchMedia(query);
      media.addEventListener("change", onChange);
      return () => media.removeEventListener("change", onChange);
    },
    [query],
  );

  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    () => false,
  );
}
