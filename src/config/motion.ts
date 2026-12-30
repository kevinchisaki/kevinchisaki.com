import type { Transition } from "motion/react";

/*
 * The site's motion language: a quick settle with, at most, a small friendly
 * overshoot. Every spring lives here so components can't drift apart.
 *
 * `visualDuration` springs keep the speed of whatever they interrupt, so a
 * flick carries into its snap. Reduced motion is handled where they are used.
 */

/** Moving the carousel: buttons, arrow keys, clicks and swipes. */
export const carouselSpring = {
  type: "spring",
  visualDuration: 0.25,
  bounce: 0.25,
} as const satisfies Transition;

/**
 * What the DialKit panel tunes. Its Save button writes to this object, so keep
 * plain values here. `pnpm dev` only; see src/components/site/dial-panel.tsx.
 */
export const swipeDials = {
  deckSpring: { type: "spring", visualDuration: 0.2, bounce: 0.1 },
} as const satisfies Record<string, Transition>;

/** The same moves in the deck on phones, where a swipe deals one card. */
export const deckSpring = {
  ...swipeDials.deckSpring,
} as const satisfies Transition;

/** The focused card growing as it takes the center. */
export const cardScaleSpring = {
  type: "spring",
  visualDuration: 0.3,
  bounce: 0.3,
} as const satisfies Transition;

/** Cards flying between the carousel and the grid. */
export const viewSwitchSpring = {
  type: "spring",
  visualDuration: 0.25,
  bounce: 0.15,
} as const satisfies Transition;

/** PageNavToggle's pill. No overshoot: it would poke out of its track. */
export const toggleSpring = {
  type: "spring",
  duration: 0.2,
  bounce: 0,
} as const satisfies Transition;

/** How far buttons shrink under a press. */
export const PRESSED_SCALE = 0.92;

/** The shrink itself. */
export const pressSpring = {
  type: "spring",
  visualDuration: 0.15,
  bounce: 0,
} as const satisfies Transition;

/** The DialKit panel's dials for a card's press. Saved the same way as `swipeDials`. */
export const cardPressDials = {
  /** Value, then the slider's min, max and step. */
  scale: [0.95, 0.8, 1, 0.005],
  spring: { type: "spring", visualDuration: 0.15, bounce: 0 },
} satisfies {
  scale: [value: number, min: number, max: number, step: number];
  spring: Transition;
};

/** A project card shrinking under a press. */
export const cardPress = {
  scale: cardPressDials.scale[0],
  spring: { ...cardPressDials.spring } satisfies Transition,
};
