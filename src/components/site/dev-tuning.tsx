"use client";

import dynamic from "next/dynamic";

/**
 * DialKit panel for tuning values live during local development.
 *
 * The NODE_ENV check is inlined at build time, so in production the dynamic
 * import is dead code and neither DialKit's JS nor its CSS reaches a bundle.
 * ESLint blocks importing "dialkit" anywhere else, so components can't pull
 * it into production either: tune with useDialKit, save the values, then
 * remove the hook before committing.
 */
const DialPanel =
  process.env.NODE_ENV === "development"
    ? dynamic(() => import("./dial-panel"), { ssr: false })
    : null;

export function DevTuning() {
  if (!DialPanel) return null;
  return <DialPanel />;
}
