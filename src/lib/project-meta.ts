/** Metadata every content/work MDX file exports. */
export type WorkMeta = {
  title: string;
  /** One line, shown on the card and as the case study's lead. */
  blurb: string;
  /** Pill text on the card: a year range, or "SIDE QUEST". */
  badge: string;
  kind: "case-study" | "side-quest";
  /** Card text color, picked to read on the project's artwork. */
  theme: CardTheme;
  /** Position in the carousel, from 1. */
  order: number;
  /** True when the case study has an access-checked body. */
  gated: boolean;
  role?: string;
  year?: number;
  outcomes?: string[];
};

export type CardTheme = "light" | "dark";

/** What a ProjectCard needs, whether it opens a project or the playground. */
export type ProjectCardData = {
  slug: string;
  href: string;
  title: string;
  blurb: string;
  badge?: string;
  kind: WorkMeta["kind"] | "craft";
  theme: CardTheme;
  order: number;
};

const isText = (value: unknown) => typeof value === "string" && value !== "";
const oneOf =
  (...allowed: string[]) =>
  (value: unknown) =>
    allowed.includes(value as string);

const REQUIRED: Record<string, (value: unknown) => boolean> = {
  title: isText,
  blurb: isText,
  badge: isText,
  kind: oneOf("case-study", "side-quest"),
  theme: oneOf("light", "dark"),
  order: Number.isInteger,
  gated: (value) => typeof value === "boolean",
};

/**
 * Checks a work file's metadata. TypeScript can't see into MDX, so a typo
 * would otherwise ship, and a missing `gated` would read as "not gated".
 */
export function parseWorkMeta(slug: string, metadata: unknown): WorkMeta {
  const fields = (metadata ?? {}) as Record<string, unknown>;
  const invalid = Object.keys(REQUIRED).filter(
    (name) => !REQUIRED[name](fields[name]),
  );
  if (invalid.length > 0) {
    throw new Error(
      `content/work/${slug}.mdx: missing or invalid ${invalid.join(", ")}`,
    );
  }
  return metadata as WorkMeta;
}

/** Carousel order. */
export function byOrder(a: { order: number }, b: { order: number }): number {
  return a.order - b.order;
}
