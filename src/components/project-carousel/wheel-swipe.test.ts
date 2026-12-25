import { describe, expect, it } from "vitest";
import { createWheelSwipe } from "./wheel-swipe";

/** A swipe that speeds up, then coasts, at one event per frame. */
const SWIPE = [2, 6, 18, 40, 52, 44, 36, 28, 21, 15, 10, 7, 5, 3, 2, 1];

function play(deltas: number[], detect = createWheelSwipe(), start = 0) {
  return deltas
    .map((deltaX, i) => detect({ deltaX, time: start + i * 16 }))
    .filter((step) => step !== 0);
}

describe("createWheelSwipe", () => {
  it("steps once per swipe, however long it coasts", () => {
    expect(play(SWIPE)).toEqual([1]);
    expect(play(SWIPE.map((delta) => -delta))).toEqual([-1]);
  });

  it("steps again after a pause", () => {
    const detect = createWheelSwipe();
    expect(play(SWIPE, detect)).toEqual([1]);
    expect(play(SWIPE, detect, 1000)).toEqual([1]);
  });

  it("notices a second swipe while the first still coasts", () => {
    expect(play([...SWIPE.slice(0, 12), ...SWIPE])).toEqual([1, 1]);
  });

  it("ignores drift", () => {
    expect(play([1, 2, 1, 3, 1])).toEqual([]);
  });
});
