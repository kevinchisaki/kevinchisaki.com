"use client";

import { MotionConfig } from "motion/react";
import type { ReactNode } from "react";

/**
 * Site-wide reduced-motion default for Motion: when the OS asks for reduced
 * motion, transform and layout animations are skipped while opacity and
 * color still transition. Components needing a different fallback can read
 * `useReducedMotion()` from "motion/react" themselves.
 */
export function MotionProvider({ children }: { children: ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
