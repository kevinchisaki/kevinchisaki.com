/*
 * Reduced motion, three layers:
 *
 * 1. CSS — tokens.css collapses every --duration-* token to 0ms.
 * 2. Motion — <MotionProvider> sets reducedMotion="user" for the whole tree;
 *    use `useReducedMotion()` from "motion/react" inside components.
 * 3. Imperative code (WAAPI, canvas, rAF loops) — use the helpers below.
 */

const QUERY = "(prefers-reduced-motion: reduce)";

/**
 * Whether the user currently prefers reduced motion. Returns true when there
 * is no window (SSR), so unguarded server-side calls default to no animation.
 */
export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") return true;
  return window.matchMedia(QUERY).matches;
}

/**
 * Subscribe to changes in the preference. Returns an unsubscribe function,
 * so it plugs straight into useSyncExternalStore or an effect cleanup.
 */
export function onReducedMotionChange(
  callback: (reduced: boolean) => void,
): () => void {
  const media = window.matchMedia(QUERY);
  const listener = (event: MediaQueryListEvent) => callback(event.matches);
  media.addEventListener("change", listener);
  return () => media.removeEventListener("change", listener);
}
