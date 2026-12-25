import { describe, expect, it } from "vitest";
import { matchHref, matchItem, unionSpan } from "./page-nav-toggle.utils";

// Text segments from the Component Sheet: 101px wide, 4px padding, 8px gap.
const first = { x: 4, width: 101 };
const second = { x: 113, width: 101 };
const third = { x: 222, width: 101 };

describe("unionSpan", () => {
  it("covers both segments and the gap between them", () => {
    expect(unionSpan(first, second)).toEqual({ x: 4, width: 210 });
  });

  it("is the same in either direction", () => {
    expect(unionSpan(second, first)).toEqual(unionSpan(first, second));
  });

  it("does not stretch when the current segment is pressed", () => {
    expect(unionSpan(second, second)).toEqual(second);
  });

  it("covers the segments in between", () => {
    expect(unionSpan(first, third)).toEqual({ x: 4, width: 319 });
  });

  it("handles segments of different widths", () => {
    expect(unionSpan({ x: 4, width: 48 }, { x: 60, width: 120 })).toEqual({
      x: 4,
      width: 176,
    });
  });
});

describe("matchHref", () => {
  const hrefs = ["/work", "/about"];

  it("matches a page and anything nested in it", () => {
    expect(matchHref("/work", hrefs)).toBe("/work");
    expect(matchHref("/work/example-project", hrefs)).toBe("/work");
  });

  it("ignores paths that only share a prefix", () => {
    expect(matchHref("/workshop", hrefs)).toBeNull();
  });

  it("prefers the most specific href, whatever the order", () => {
    expect(matchHref("/dev/about", ["/dev", "/dev/about"])).toBe("/dev/about");
    expect(matchHref("/dev/about", ["/dev/about", "/dev"])).toBe("/dev/about");
  });

  it("matches the home page exactly", () => {
    expect(matchHref("/", ["/", "/work"])).toBe("/");
    expect(matchHref("/craft", ["/", "/work"])).toBeNull();
  });
});

describe("matchItem", () => {
  const items = [{ href: "/", owns: ["/work"] }, { href: "/about" }];

  it("credits an owned section to its item", () => {
    expect(matchItem("/", items)).toBe("/");
    expect(matchItem("/work/example-project", items)).toBe("/");
    expect(matchItem("/about", items)).toBe("/about");
  });

  it("leaves other pages unmatched", () => {
    expect(matchItem("/craft", items)).toBeNull();
  });
});
