import { describe, expect, it } from "vitest";
import { parseWorkMeta, toGridOrder, toTimeline } from "./project-meta";

const valid = {
  title: "Example",
  blurb: "One line about it",
  badge: "2026",
  kind: "case-study",
  theme: "dark",
  position: 1,
  gridPosition: 1,
  gated: true,
};

describe("parseWorkMeta", () => {
  it("accepts complete metadata", () => {
    expect(parseWorkMeta("example", valid)).toEqual(valid);
  });

  it("names the file and every bad field", () => {
    const broken = { ...valid, theme: "blue", position: "1" };
    expect(() => parseWorkMeta("example", broken)).toThrow(
      "content/work/example.mdx: missing or invalid theme, position",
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

describe("toTimeline", () => {
  it("sorts from past work to side quests", () => {
    const cards = [
      { slug: "play", position: 1 },
      { slug: "oldest", position: -2 },
      { slug: "current", position: 0 },
    ];
    expect(toTimeline(cards).map((card) => card.slug)).toEqual([
      "oldest",
      "current",
      "play",
    ]);
  });

  it("rejects two cards in the same place", () => {
    const cards = [
      { slug: "a", position: 0 },
      { slug: "b", position: 0 },
    ];
    expect(() => toTimeline(cards)).toThrow("a and b both have position 0");
  });
});

describe("toGridOrder", () => {
  it("sorts by place in the grid and leaves the timeline alone", () => {
    const timeline = [
      { slug: "past", gridPosition: 2 },
      { slug: "current", gridPosition: 1 },
    ];
    expect(toGridOrder(timeline).map((card) => card.slug)).toEqual([
      "current",
      "past",
    ]);
    expect(timeline[0].slug).toBe("past");
  });
});
