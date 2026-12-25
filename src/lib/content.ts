import "server-only";

import { readdir } from "node:fs/promises";
import path from "node:path";
import type { MDXContent } from "mdx/types";
import { cacheLife } from "next/cache";
import { craftCard } from "@content/craft/card";
import {
  byOrder,
  parseWorkMeta,
  type ProjectCardData,
  type WorkMeta,
} from "./project-meta";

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

async function importEntry<C extends Collection>(
  collection: C,
  slug: string,
): Promise<MdxModule<C>> {
  switch (collection) {
    case "work": {
      const entry = await import(`@content/work/${slug}.mdx`);
      parseWorkMeta(slug, entry.metadata);
      return entry;
    }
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

/** All entries, metadata only: work in card order, craft newest first. */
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
  return entries.sort(compareEntries);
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

/** Every card in the project carousel, in order, ending with Craft. */
export async function getProjectCards(): Promise<ProjectCardData[]> {
  const entries = await getEntries("work");
  const projects = entries.map(
    ({ slug, title, blurb, badge, kind, theme, order }) => ({
      slug,
      href: `/work/${slug}`,
      title,
      blurb,
      badge,
      kind,
      theme,
      order,
    }),
  );
  return [...projects, craftCard].sort(byOrder);
}

function compareEntries(
  a: WorkMeta | CraftMeta,
  b: WorkMeta | CraftMeta,
): number {
  if ("order" in a && "order" in b) return byOrder(a, b);
  if ("date" in a && "date" in b) return b.date.localeCompare(a.date);
  return 0;
}
