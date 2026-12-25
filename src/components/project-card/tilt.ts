/*
 * Geometry for the card's hover tilt. A point is where the pointer sits on the
 * card: 0,0 is the center, and -1 and 1 are the edges.
 */
export type Point = { x: number; y: number };
export type Box = { left: number; top: number; width: number; height: number };

/** Degrees at the card's edges. */
export const MAX_TILT = 8;
/** Distance to the viewer in px. Lower looks more dramatic. */
export const PERSPECTIVE = 900;

/** Where a pointer falls on a box, or null when it is outside. */
export function pointOnBox(pointer: Point, box: Box): Point | null {
  if (box.width === 0 || box.height === 0) return null;
  const x = ((pointer.x - box.left) / box.width) * 2 - 1;
  const y = ((pointer.y - box.top) / box.height) * 2 - 1;
  return Math.abs(x) > 1 || Math.abs(y) > 1 ? null : { x, y };
}

/** The rotation that dips the corner under the pointer away from the viewer. */
export function tiltAt({ x, y }: Point): { rotateX: number; rotateY: number } {
  // `|| 0` turns -0 into 0.
  return { rotateX: -y * MAX_TILT || 0, rotateY: x * MAX_TILT || 0 };
}
