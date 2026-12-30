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
  /**
   * Place on the carousel's timeline. 0 is focused on load, past work counts
   * down to the left and side quests count up to the right.
   */
  position: number;
  /** Place in the grid and the small-screen list, counted from 1. */
  gridPosition: number;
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
  position: number;
  gridPosition: number;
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
  position: Number.isInteger,
  gridPosition: Number.isInteger,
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

type Positioned = { slug: string; position: number };

/** Cards from left to right. Throws if two share a place on the timeline. */
export function toTimeline<Card extends Positioned>(
  cards: readonly Card[],
): Card[] {
  const sorted = cards.toSorted((a, b) => a.position - b.position);
  sorted.forEach((card, index) => {
    const next = sorted[index + 1];
    if (next?.position === card.position) {
      throw new Error(
        `${card.slug} and ${next.slug} both have position ${card.position}`,
      );
    }
  });
  return sorted;
}

/** Cards in reading order for the grid. */
export function toGridOrder<Card extends { gridPosition: number }>(
  cards: readonly Card[],
): Card[] {
  return cards.toSorted((a, b) => a.gridPosition - b.gridPosition);
}
