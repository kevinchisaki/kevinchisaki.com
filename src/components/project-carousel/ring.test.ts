import { describe, expect, it } from "vitest";
import { DECK_SWIPE } from "./deck";
import {
  fadeAtSeam,
  nearestPosition,
  placeOnArc,
  RING_SWIPE,
  snapSwipe,
  toIndex,
  toRingOrder,
  wrapOffset,
} from "./ring";

const COUNT = 7;

describe("toRingOrder", () => {
  it("starts on the focused card and goes right, then around", () => {
    expect(toRingOrder(["a", "b", "c", "d", "e"], 2)).toEqual(["c", "d", "e", "a", "b"]);
  });
});

describe("toIndex", () => {
  it("wraps past both ends", () => {
    expect([-1, 0, 6, 7, 15].map((p) => toIndex(p, COUNT))).toEqual([6, 0, 6, 0, 1]);
  });
});

describe("wrapOffset", () => {
  it("takes the shortest way around", () => {
    expect([0, 3, 4, 6, -3, -4].map((o) => wrapOffset(o, COUNT))).toEqual([
      0, 3, -3, -1, -3, 3,
    ]);
  });

  it("spreads every card within three of the focus", () => {
    const offsets = Array.from({ length: COUNT }, (_, i) => wrapOffset(i - 3, COUNT));
    expect(offsets).toEqual([-3, -2, -1, 0, 1, 2, 3]);
  });
});

describe("nearestPosition", () => {
  it("crosses the seam instead of going the long way back", () => {
    expect(nearestPosition(6, 0, COUNT)).toBe(7);
    expect(nearestPosition(0, 6, COUNT)).toBe(-1);
    expect(nearestPosition(20, toIndex(21, COUNT), COUNT)).toBe(21);
  });
});

describe("placeOnArc", () => {
  it("matches the mockup and mirrors it", () => {
    expect(placeOnArc(0)).toEqual({ x: 0, y: 0 });
    expect(placeOnArc(1)).toEqual({ x: 347, y: 40 });
    expect(placeOnArc(-2)).toEqual({ x: -677, y: 104 });
    expect(placeOnArc(3)).toEqual({ x: 1007, y: 168 });
  });

  it("has no jumps between cards", () => {
    for (let offset = -3.5; offset < 3.5; offset += 0.01) {
      const [a, b] = [placeOnArc(offset), placeOnArc(offset + 0.01)];
      expect(Math.hypot(b.x - a.x, b.y - a.y)).toBeLessThan(4);
    }
  });
});

describe("fadeAtSeam", () => {
  it("is solid at rest and gone where cards change ends", () => {
    expect(fadeAtSeam(3, COUNT)).toBe(1);
    expect(fadeAtSeam(-3.2, COUNT)).toBeGreaterThan(0);
    expect(fadeAtSeam(3.35, COUNT)).toBeCloseTo(0);
    expect(fadeAtSeam(-3.5, COUNT)).toBe(0);
  });
});

describe("snapSwipe", () => {
  it("returns after a short, slow drag", () => {
    expect(snapSwipe({ origin: 3, position: 3.3, speed: 0, feel: RING_SWIPE })).toBe(3);
  });

  it("moves on after a long drag or a quick flick", () => {
    expect(snapSwipe({ origin: 3, position: 3.6, speed: 0, feel: RING_SWIPE })).toBe(4);
    expect(snapSwipe({ origin: 3, position: 2.9, speed: -2, feel: RING_SWIPE })).toBe(2);
  });

  it("stays put when flicked back toward the start", () => {
    expect(snapSwipe({ origin: 3, position: 3.4, speed: -2, feel: RING_SWIPE })).toBe(3);
  });

  it("never spins past three cards", () => {
    expect(snapSwipe({ origin: 3, position: 5, speed: 40, feel: RING_SWIPE })).toBe(6);
  });

  it("deals one card at a time from the deck", () => {
    expect(snapSwipe({ origin: 3, position: 3.2, speed: 40, feel: DECK_SWIPE })).toBe(4);
  });
});
