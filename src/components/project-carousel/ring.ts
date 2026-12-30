/*
 * The carousel is a ring. A position is any real number: 0 is the card it opens
 * on, whole numbers rest on a card, and going past either end keeps counting, so
 * nothing ever rewinds.
 * A card's place depends only on its offset from the current position.
 */

/** Card centers relative to the focused card, in px, from the Paper mockup. */
const ARC = [
  { x: 0, y: 0 },
  { x: 347, y: 40 },
  { x: 677, y: 104 },
  { x: 1007, y: 168 },
];

/** How a swipe turns into steps. */
export type SwipeFeel = {
  /** How far a pointer travels to move by one card, in px. */
  step: number;
  /** The way to swipe for the next card: 1 is right, -1 is left. */
  direction: 1 | -1;
  /** Cards per second that turn even a short swipe into a step. */
  flickSpeed: number;
  /** The most cards one swipe can move by. */
  maxSteps: number;
};

export const RING_SWIPE: SwipeFeel = {
  step: ARC[1].x,
  direction: -1,
  flickSpeed: 1.2,
  maxSteps: 3,
};

/** Seconds of a swipe's speed that count toward where it lands. */
const SWIPE_PROJECTION = 0.15;

/** Cards are gone this far before the seam: about one frame at full speed. */
const SEAM_MARGIN = 0.15;

/** The timeline as seen from the card at `start`: to its right, then around. */
export function toRingOrder<Card>(timeline: readonly Card[], start: number): Card[] {
  return [...timeline.slice(start), ...timeline.slice(0, start)];
}

/** The slot a position rests on: 0 is the card the carousel opens on. */
export function toIndex(position: number, count: number): number {
  return ((Math.round(position) % count) + count) % count;
}

/** An offset by the shortest way around the ring. */
export function wrapOffset(offset: number, count: number): number {
  const half = count / 2;
  return ((((offset + half) % count) + count) % count) - half;
}

/** The position closest to `from` that rests on `index`. */
export function nearestPosition(
  from: number,
  index: number,
  count: number,
): number {
  return from + wrapOffset(index - from, count);
}

/** Where a card sits at an offset; keeps to the last slope beyond the arc. */
export function placeOnArc(offset: number): { x: number; y: number } {
  const distance = Math.abs(offset);
  const from = Math.min(Math.floor(distance), ARC.length - 2);
  const [a, b] = [ARC[from], ARC[from + 1]];
  const progress = distance - from;
  // Squared next to the center, so cards round its peak instead of bouncing.
  const rise = distance < 1 ? progress ** 2 : progress;
  return {
    x: Math.sign(offset) * (a.x + (b.x - a.x) * progress),
    y: a.y + (b.y - a.y) * rise,
  };
}

/** Fades a card out before it crosses to the other end of the ring. */
export function fadeAtSeam(offset: number, count: number): number {
  const toSeam = count / 2 - Math.abs(offset);
  return Math.min(Math.max((toSeam - SEAM_MARGIN) / (0.5 - SEAM_MARGIN), 0), 1);
}

/** The resting position a swipe lands on. Speed is in cards per second. */
export function snapSwipe({
  origin,
  position,
  speed,
  feel: { flickSpeed, maxSteps },
}: {
  origin: number;
  position: number;
  speed: number;
  feel: SwipeFeel;
}): number {
  const travel = position - origin;
  let steps = Math.round(travel + speed * SWIPE_PROJECTION);
  const isFlick =
    Math.abs(speed) > flickSpeed && Math.sign(speed) === Math.sign(travel);
  if (steps === 0 && isFlick) steps = Math.sign(speed);
  return origin + Math.min(Math.max(steps, -maxSteps), maxSteps);
}
