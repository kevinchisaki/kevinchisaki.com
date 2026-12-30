import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  colorTokens,
  contrastRatio,
  parseThemeDeclarations,
  resolveValue,
  typeTokens,
} from "./parse.ts";

const SAMPLE = `
@import "x";
@theme static {
  --color-*: initial;
  /* a comment with --color-fake: #000000; inside */
  --color-zinc-800: #27272A;
  --color-background: var(--color-zinc-800);
  --color-current: currentColor;
  --text-*: initial;
  --text-body: 1rem; /* 16 / 24 */
  --text-body--line-height: 1.5rem;
  --text-body--font-weight: 400;
}
:root { --color-outside: #ffffff; }
`;

describe("parseThemeDeclarations", () => {
  const declarations = parseThemeDeclarations(SAMPLE);

  it("reads only the @theme block, skipping comments and resets", () => {
    expect([...declarations.keys()]).toEqual([
      "--color-zinc-800",
      "--color-background",
      "--color-current",
      "--text-body",
      "--text-body--line-height",
      "--text-body--font-weight",
    ]);
  });

  it("resolves var() references", () => {
    expect(resolveValue("var(--color-background)", declarations)).toBe("#27272A");
    expect(resolveValue("var(--missing)", declarations)).toBe("var(--missing)");
  });

  it("lists colors with resolved hex values", () => {
    expect(colorTokens(declarations)).toEqual([
      { name: "--color-zinc-800", value: "#27272A", hex: "#27272a" },
      { name: "--color-background", value: "var(--color-zinc-800)", hex: "#27272a" },
      { name: "--color-current", value: "currentColor", hex: null },
    ]);
  });

  it("lists type roles in px", () => {
    expect(typeTokens(declarations)).toEqual([
      { role: "body", sizePx: 16, lineHeightPx: 24, weight: 400 },
    ]);
  });
});

describe("contrastRatio", () => {
  it("matches known WCAG values", () => {
    expect(contrastRatio("#ffffff", "#000000")).toBeCloseTo(21, 5);
    expect(contrastRatio("#777777", "#ffffff")).toBeCloseTo(4.48, 2);
  });
});

describe("the real tokens.css", () => {
  const declarations = parseThemeDeclarations(
    readFileSync(new URL("../../styles/tokens.css", import.meta.url), "utf8"),
  );
  const hex = (name: string) =>
    colorTokens(declarations).find((t) => t.name === name)?.hex ?? "";

  it("has every type role from Paper", () => {
    expect(typeTokens(declarations)).toEqual([
      { role: "display", sizePx: 28, lineHeightPx: 34, weight: 600 },
      { role: "title", sizePx: 24, lineHeightPx: 30, weight: 600 },
      { role: "intro", sizePx: 18, lineHeightPx: 28, weight: 400 },
      { role: "lead", sizePx: 18, lineHeightPx: 28, weight: 600 },
      { role: "body", sizePx: 16, lineHeightPx: 24, weight: 400 },
      { role: "label", sizePx: 16, lineHeightPx: 20, weight: 600 },
      { role: "mono", sizePx: 16, lineHeightPx: 20, weight: 400 },
      { role: "mono-label", sizePx: 14, lineHeightPx: 20, weight: 400 },
      { role: "mono-tag", sizePx: 12, lineHeightPx: 16, weight: 400 },
    ]);
  });

  it("keeps text roles at 4.5:1 or better on the background", () => {
    const background = hex("--color-background");
    for (const role of ["--color-fg", "--color-fg-muted", "--color-accent"]) {
      expect(contrastRatio(hex(role), background), role).toBeGreaterThanOrEqual(4.5);
    }
    expect(contrastRatio(hex("--color-accent-fg"), hex("--color-accent"))).toBeGreaterThanOrEqual(4.5);
  });
});
