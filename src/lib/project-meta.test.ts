import { describe, expect, it } from "vitest";
import { byOrder, parseWorkMeta } from "./project-meta";

const valid = {
  title: "Example",
  blurb: "One line about it",
  badge: "2026",
  kind: "case-study",
  theme: "dark",
  order: 1,
  gated: true,
};

describe("parseWorkMeta", () => {
  it("accepts complete metadata", () => {
    expect(parseWorkMeta("example", valid)).toEqual(valid);
  });

  it("names the file and every bad field", () => {
    const broken = { ...valid, theme: "blue", order: "1" };
    expect(() => parseWorkMeta("example", broken)).toThrow(
      "content/work/example.mdx: missing or invalid theme, order",
    );
  });

  it("never treats a missing gated flag as open", () => {
    expect(() =>
      parseWorkMeta("example", { ...valid, gated: undefined }),
    ).toThrow("gated");
  });

  it("rejects a file with no metadata", () => {
    expect(() => parseWorkMeta("example", undefined)).toThrow("title");
  });
});

describe("byOrder", () => {
  it("sorts by position, not by name or date", () => {
    const cards = [{ order: 7 }, { order: 1 }, { order: 3 }];
    expect(cards.sort(byOrder).map((card) => card.order)).toEqual([1, 3, 7]);
  });
});
