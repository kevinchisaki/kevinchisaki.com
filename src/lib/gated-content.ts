import "server-only";

import { access } from "node:fs/promises";
import path from "node:path";
import type { MDXContent } from "mdx/types";

/*
 * Gated (NDA) case-study bodies. Only call this after canView(slug) passes.
 *
 * Development: reads content/gated/<slug>.mdx, which is gitignored and never
 * committed. The NODE_ENV check is inlined at build time, so production
 * builds contain no import of content/gated at all.
 *
 * TODO(gated-source): production source for gated bodies — a private repo or
 * private storage, fetched server-side after the access check. Until then
 * this returns null in production and the page says the write-up is coming.
 */

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const GATED_DIR = path.join(process.cwd(), "content", "gated");

export async function getGatedContent(slug: string): Promise<MDXContent | null> {
  if (process.env.NODE_ENV !== "development") return null;
  if (!SLUG_PATTERN.test(slug)) return null;

  try {
    await access(path.join(GATED_DIR, `${slug}.mdx`));
  } catch {
    return null;
  }

  const mod: { default: MDXContent } = await import(`@content/gated/${slug}.mdx`);
  return mod.default;
}
