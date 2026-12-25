/** A horizontal stretch of the track, in px from its left padding edge. */
export type Span = { x: number; width: number };

/** The smallest span covering both, including any gap or segments between. */
export function unionSpan(a: Span, b: Span): Span {
  const x = Math.min(a.x, b.x);
  const end = Math.max(a.x + a.width, b.x + b.width);
  return { x, width: end - x };
}

type NavItem = {
  href: string;
  /** Other sections that belong to this item, e.g. "/work" to the home page. */
  owns?: readonly string[];
};

/** The href of the item that `pathname` belongs to, or null. */
export function matchItem(
  pathname: string,
  items: readonly NavItem[],
): string | null {
  const owners = new Map<string, string>();
  for (const { href, owns = [] } of items) {
    for (const section of [href, ...owns]) owners.set(section, href);
  }
  const match = matchHref(pathname, [...owners.keys()]);
  return match === null ? null : (owners.get(match) ?? null);
}

/**
 * The href whose section contains `pathname`, or null. Matches whole path
 * segments ("/work" owns "/work/acme" but not "/workshop"); the most specific
 * href wins, and "/" only matches itself.
 */
export function matchHref(
  pathname: string,
  hrefs: readonly string[],
): string | null {
  let match: string | null = null;
  for (const href of hrefs) {
    const contains =
      pathname === href || (href !== "/" && pathname.startsWith(`${href}/`));
    if (contains && href.length > (match?.length ?? 0)) match = href;
  }
  return match;
}
