import "server-only";

import { readFile } from "node:fs/promises";
import path from "node:path";
import { evaluate } from "@mdx-js/mdx";
import type { MDXContent } from "mdx/types";
import * as runtime from "react/jsx-runtime";
import { useMDXComponents } from "@/mdx-components";

/*
 * Gated (NDA) case-study bodies. Only call this after canView(slug) passes.
 *
 * The MDX source is loaded as text and compiled at request time, never
 * imported through the bundler, so gated files can't end up in any build
 * output and a missing content/gated/ folder is fine.
 *
 * Gated MDX is trusted content written by Kevin: compiling it runs its code
 * on the server, like any other MDX in this repo.
 */

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const GATED_DIR = path.join(process.cwd(), "content", "gated");

/** Raw MDX for a gated project, or null if there is none. */
async function getGatedSource(slug: string): Promise<string | null> {
  if (process.env.NODE_ENV === "development") {
    // content/gated/ is gitignored and exists only on Kevin's machine.
    try {
      return await readFile(path.join(GATED_DIR, `${slug}.mdx`), "utf8");
    } catch {
      return null;
    }
  }

  // TODO(gated-source): production source for gated bodies — a private repo
  // or private storage, fetched server-side after the access check. Until
  // then, production has no gated bodies and the page says the write-up is
  // coming.
  return null;
}

export async function getGatedContent(slug: string): Promise<MDXContent | null> {
  if (!SLUG_PATTERN.test(slug)) return null;

  const source = await getGatedSource(slug);
  if (source === null) return null;

  const { default: Content } = await evaluate(source, {
    ...runtime,
    useMDXComponents,
  });
  return Content;
}
