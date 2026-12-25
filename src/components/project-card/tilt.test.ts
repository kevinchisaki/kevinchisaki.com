import { describe, expect, it } from "vitest";
import { MAX_TILT, pointOnBox, tiltAt } from "./tilt";

const box = { left: 100, top: 200, width: 200, height: 400 };

describe("pointOnBox", () => {
  it("is 0,0 in the center and 1 at the edges", () => {
    expect(pointOnBox({ x: 200, y: 400 }, box)).toEqual({ x: 0, y: 0 });
    expect(pointOnBox({ x: 100, y: 200 }, box)).toEqual({ x: -1, y: -1 });
    expect(pointOnBox({ x: 300, y: 600 }, box)).toEqual({ x: 1, y: 1 });
  });

  it("is null outside the box, or when the box has no size", () => {
    expect(pointOnBox({ x: 99, y: 400 }, box)).toBeNull();
    expect(pointOnBox({ x: 200, y: 601 }, box)).toBeNull();
    expect(pointOnBox({ x: 100, y: 200 }, { ...box, width: 0 })).toBeNull();
  });
});

describe("tiltAt", () => {
  it("is flat in the center", () => {
    expect(tiltAt({ x: 0, y: 0 })).toEqual({ rotateX: 0, rotateY: 0 });
  });

  // In CSS, a positive rotateX sends the top away and a positive rotateY the right.
  it.each([
    { corner: "top right", x: 1, y: -1, rotateX: MAX_TILT, rotateY: MAX_TILT },
    { corner: "bottom left", x: -1, y: 1, rotateX: -MAX_TILT, rotateY: -MAX_TILT },
  ])("dips the $corner corner away", ({ x, y, rotateX, rotateY }) => {
    expect(tiltAt({ x, y })).toEqual({ rotateX, rotateY });
  });
});
