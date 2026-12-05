"use client";

import dynamic from "next/dynamic";

/**
 * Agentation toolbar for visual feedback during local development. Annotations
 * sync to the agentation MCP server (see .mcp.json) on the same port.
 *
 * The NODE_ENV check is inlined at build time, so in production the dynamic
 * import is dead code and agentation never reaches a bundle.
 */
const Agentation =
  process.env.NODE_ENV === "development"
    ? dynamic(() => import("agentation").then((mod) => mod.Agentation), {
        ssr: false,
      })
    : null;

export function DevFeedback() {
  if (!Agentation) return null;
  return (
    <Agentation endpoint="http://localhost:4747" appName="kevinchisaki.com" />
  );
}
