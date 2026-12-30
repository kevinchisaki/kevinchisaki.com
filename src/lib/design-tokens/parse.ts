/**
 * Reads design tokens out of tokens.css, so the /dev/tokens reference page
 * always shows what the site actually uses. Pure functions; no I/O here.
 */

export type ColorToken = {
  /** Custom property name, e.g. `--color-fg-muted`. */
  name: string;
  /** Value as written, e.g. `var(--color-zinc-400)` or `#00bdff`. */
  value: string;
  /** Hex after following var() references, or null if it isn't a hex color. */
  hex: string | null;
};

export type TypeToken = {
  /** Role name, e.g. `mono-label` (utility `text-mono-label`). */
  role: string;
  sizePx: number;
  lineHeightPx: number;
  weight: number;
};

const DECLARATION = /^\s*(--[\w-]+)\s*:\s*([^;]+);/gm;
const HEX = /^#[0-9a-f]{6}$/i;
const REM_PX = 16;

/** Every custom property declared in the `@theme` block, in source order. */
export function parseThemeDeclarations(css: string): Map<string, string> {
  const start = css.search(/@theme\b[^{]*\{/);
  if (start === -1) return new Map();
  const open = css.indexOf("{", start);
  const close = matchingBrace(css, open);
  const body = stripComments(css.slice(open + 1, close));

  const declarations = new Map<string, string>();
  for (const [, name, value] of body.matchAll(DECLARATION)) {
    if (value.trim() !== "initial") declarations.set(name, value.trim());
  }
  return declarations;
}

/** Follows `var(--x)` chains to a final value. */
export function resolveValue(
  value: string,
  declarations: Map<string, string>,
  depth = 0,
): string {
  const ref = value.match(/^var\((--[\w-]+)\)$/);
  if (!ref || depth > 10) return value;
  const next = declarations.get(ref[1]);
  return next ? resolveValue(next, declarations, depth + 1) : value;
}

export function colorTokens(declarations: Map<string, string>): ColorToken[] {
  return [...declarations]
    .filter(([name]) => name.startsWith("--color-"))
    .map(([name, value]) => {
      const resolved = resolveValue(value, declarations);
      return { name, value, hex: HEX.test(resolved) ? resolved.toLowerCase() : null };
    });
}

export function typeTokens(declarations: Map<string, string>): TypeToken[] {
  return [...declarations]
    .filter(([name]) => /^--text-[a-z]+(?:-[a-z]+)*$/.test(name))
    .map(([name, size]) => ({
      role: name.slice("--text-".length),
      sizePx: remToPx(size),
      lineHeightPx: remToPx(declarations.get(`${name}--line-height`) ?? "0"),
      weight: Number(declarations.get(`${name}--font-weight`) ?? 400),
    }));
}

/** WCAG 2 contrast ratio between two hex colors, e.g. 4.5. */
export function contrastRatio(a: string, b: string): number {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
}

function luminance(hex: string): number {
  const channels = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
}

function remToPx(value: string): number {
  const rem = value.match(/^([\d.]+)rem$/);
  if (rem) return Number(rem[1]) * REM_PX;
  const px = value.match(/^([\d.]+)px$/);
  return px ? Number(px[1]) : 0;
}

function stripComments(css: string): string {
  return css.replace(/\/\*[\s\S]*?\*\//g, "");
}

function matchingBrace(css: string, open: number): number {
  let depth = 0;
  for (let i = open; i < css.length; i++) {
    if (css[i] === "{") depth++;
    if (css[i] === "}" && --depth === 0) return i;
  }
  return css.length;
}
