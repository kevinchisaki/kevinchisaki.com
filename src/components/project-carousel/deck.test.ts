import { describe, expect, it } from "vitest";
import { deckDepth, deckTransform, placeInDeck, toDeckOrder } from "./deck";

const COUNT = 7;

describe("toDeckOrder", () => {
  it("starts on the focused card and goes back in time, then around", () => {
    expect(toDeckOrder(["a", "b", "c", "d", "e"], 2)).toEqual(["c", "b", "a", "e", "d"]);
  });
});

describe("deckDepth", () => {
  it("puts earlier cards deeper", () => {
    expect([0, -1, -2, 1].map((offset) => deckDepth(offset, COUNT))).toEqual([
      0, 1, 2, 6,
    ]);
  });

  it("goes below zero only while a card is leaving", () => {
    expect(deckDepth(0.25, COUNT)).toBe(-0.25);
    expect(deckDepth(COUNT + 0.25, COUNT)).toBe(-0.25);
  });
});

describe("placeInDeck", () => {
  it("rests on the mockup's places", () => {
    expect(placeInDeck(0)).toEqual({ x: 0, y: 0, scale: 1, rotate: 0, opacity: 1 });
    expect(placeInDeck(1)).toMatchObject({ y: 12, scale: 271 / 295, opacity: 1 });
    expect(placeInDeck(2)).toMatchObject({ y: 24, scale: 247 / 295, opacity: 1 });
  });

  it("is invisible at both ends, where a card goes from the top to the bottom", () => {
    expect(placeInDeck(-0.9999).opacity).toBeCloseTo(0, 2);
    expect(placeInDeck(COUNT - 1).opacity).toBe(0);
  });

  it("has no jumps on the way", () => {
    for (let depth = -0.99; depth < COUNT - 1; depth += 0.01) {
      const [a, b] = [placeInDeck(depth), placeInDeck(depth + 0.01)];
      expect(Math.abs(b.x - a.x)).toBeLessThan(5);
      expect(Math.abs(b.scale - a.scale)).toBeLessThan(0.01);
      expect(Math.abs(b.opacity - a.opacity)).toBeLessThan(0.05);
    }
  });
});

describe("deckTransform", () => {
  it("leaves the top card and the grid untransformed", () => {
    expect(deckTransform(placeInDeck(0), 1)).toBe("none");
    expect(deckTransform(placeInDeck(2), 0)).toBe("none");
  });
});
