import "server-only";

import { readdir } from "node:fs/promises";
import path from "node:path";
import type { MDXContent } from "mdx/types";
import { cacheLife } from "next/cache";

/*
 * Loader for PUBLIC MDX content (content/work, content/craft).
 *
 * Each MDX file exports a `metadata` object. Content only changes on deploy,
 * so listings are cached for the life of the build (`cacheLife("max")`);
 * rendering imports the module on demand.
 *
 * Gated content is deliberately NOT handled here. The import paths below are
 * literal per collection so the bundler can only ever pick up files from
 * those two folders — never content/gated.
 */

export type WorkMeta = {
  title: string;
  summary: string;
  role: string;
  year: number;
  outcomes: string[];
  /** True when the case study has an access-checked body. */
  gated: boolean;
};

export type CraftMeta = {
  title: string;
  summary: string;
  /** ISO date, YYYY-MM-DD. */
  date: string;
};

type Collections = { work: WorkMeta; craft: CraftMeta };
export type Collection = keyof Collections;

export type Entry<C extends Collection> = Collections[C] & { slug: string };

type MdxModule<C extends Collection> = {
  default: MDXContent;
  metadata: Collections[C];
};

const CONTENT_DIR = path.join(process.cwd(), "content");
const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function importEntry<C extends Collection>(
  collection: C,
  slug: string,
): Promise<MdxModule<C>> {
  switch (collection) {
    case "work":
      return import(`@content/work/${slug}.mdx`);
    case "craft":
      return import(`@content/craft/${slug}.mdx`);
    default:
      throw new Error(`Unknown collection: ${collection satisfies never}`);
  }
}

/** Slugs in a collection, derived from the .mdx filenames. */
export async function getSlugs(collection: Collection): Promise<string[]> {
  "use cache";
  cacheLife("max");
  const files = await readdir(path.join(CONTENT_DIR, collection));
  return files
    .filter((file) => file.endsWith(".mdx"))
    .map((file) => file.replace(/\.mdx$/, ""))
    .filter((slug) => SLUG_PATTERN.test(slug));
}

/** All entries in a collection, metadata only, newest first. */
export async function getEntries<C extends Collection>(
  collection: C,
): Promise<Entry<C>[]> {
  "use cache";
  cacheLife("max");
  const slugs = await getSlugs(collection);
  const entries = await Promise.all(
    slugs.map(async (slug) => {
      const { metadata } = await importEntry(collection, slug);
      return { ...metadata, slug };
    }),
  );
  return entries.sort(byNewest);
}

/** One entry with its MDX body, or null if the slug doesn't exist. */
export async function getEntry<C extends Collection>(
  collection: C,
  slug: string,
): Promise<{ meta: Entry<C>; Content: MDXContent } | null> {
  // Check against the real file list before importing, so an arbitrary
  // slug can never reach the dynamic import.
  const slugs = await getSlugs(collection);
  if (!slugs.includes(slug)) return null;

  const { default: Content, metadata } = await importEntry(collection, slug);
  return { meta: { ...metadata, slug }, Content };
}

function sortKey(meta: WorkMeta | CraftMeta): string {
  return "date" in meta ? meta.date : String(meta.year);
}

function byNewest(a: WorkMeta | CraftMeta, b: WorkMeta | CraftMeta): number {
  return sortKey(b).localeCompare(sortKey(a));
}
