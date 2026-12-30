import type { SwipeFeel } from "./ring";

/*
 * Phones show the carousel as a deck. It runs on the same position as the
 * ring, but backwards: the next card down is one step into the past, so the
 * deck opens on recent work. A card's place depends only on its depth: 0 is on
 * top, 1 and 2 peek out below it, and -1 to 0 is on its way off to the left.
 */

/** Resting places from the Paper mockup, for a card 295px wide. */
const PLACES = [
  { y: 0, scale: 1 },
  { y: 12, scale: 271 / 295 },
  { y: 24, scale: 247 / 295 },
  // Covered by the card above, ready to come out as that one moves up.
  { y: 24, scale: 223 / 295 },
];
const HIDDEN_DEPTH = PLACES.length - 1;

/** Px a card travels to leave the deck: past the edge of any phone. */
const EXIT = 400;
/** Degrees a card leans as it leaves. */
const EXIT_LEAN = 8;
/** Share of the way out after which a card fades, for screens wider than EXIT. */
const FADE_FROM = 0.6;

export const DECK_SWIPE: SwipeFeel = {
  // Keeps the card under the finger.
  step: EXIT,
  direction: -1,
  flickSpeed: 0.6,
  maxSteps: 1,
};

/** Cards from the top of the deck down, given the timeline and its start. */
export function toDeckOrder<Card>(cards: readonly Card[], start: number): Card[] {
  return cards.map((_, depth) => cards.at((start - depth) % cards.length)!);
}

/** A card's depth. It leaves at -1 and comes back in at the bottom. */
export function deckDepth(offset: number, count: number): number {
  const depth = ((-offset % count) + count) % count;
  return depth > count - 1 ? depth - count : depth;
}

type DeckPlace = {
  x: number;
  y: number;
  scale: number;
  rotate: number;
  opacity: number;
};

export function placeInDeck(depth: number): DeckPlace {
  if (depth < 0) {
    return {
      x: depth * EXIT,
      y: 0,
      scale: 1,
      rotate: depth * EXIT_LEAN,
      opacity: Math.min((1 + depth) / (1 - FADE_FROM), 1),
    };
  }
  const from = Math.min(Math.floor(depth), HIDDEN_DEPTH - 1);
  const progress = Math.min(depth - from, 1);
  const [a, b] = [PLACES[from], PLACES[from + 1]];
  return {
    x: 0,
    y: a.y + (b.y - a.y) * progress,
    scale: a.scale + (b.scale - a.scale) * progress,
    rotate: 0,
    // Hidden cards are covered, but their shadows would still add up.
    opacity: Math.min(Math.max((HIDDEN_DEPTH - depth) * 4, 0), 1),
  };
}

/** The CSS transform for a place. `spread` 0 is the grid, 1 the deck. */
export function deckTransform(place: DeckPlace, spread: number): string {
  const x = place.x * spread;
  const y = place.y * spread;
  const rotate = place.rotate * spread;
  const scale = 1 + (place.scale - 1) * spread;
  // Text stays sharpest on a card without any transform.
  if (x === 0 && y === 0 && rotate === 0 && scale === 1) return "none";
  return `translate(${x}px, ${y}px) rotate(${rotate}deg) scale(${scale})`;
}
