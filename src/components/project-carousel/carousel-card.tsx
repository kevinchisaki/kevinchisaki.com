"use client";

import {
  motion,
  type MotionStyle,
  type MotionValue,
  type Transition,
  useTransform,
} from "motion/react";
import type { FocusEvent, MouseEvent } from "react";
import { gridRingGap } from "@/components/project-card/card-ring.styles";
import { ProjectCard } from "@/components/project-card/project-card";
import { cardScaleSpring } from "@/config/motion";
import type { ProjectCardData } from "@/lib/project-meta";
import { deckDepth, deckTransform, placeInDeck } from "./deck";
import { fadeAtSeam, placeOnArc, wrapOffset } from "./ring";
import type { ProjectView } from "./use-view-preference";

/** The focused card is 316px wide in Paper; the rest are 282px. */
const FOCUSED_SCALE = 316 / 282;

type CarouselCardProps = {
  card: ProjectCardData;
  /** Steps from the opening card to this one on the ring. */
  ringSlot: number;
  /** The same, in the deck. */
  deckSlot: number;
  /** Place on screen from 0: on the timeline, in the deck or in the grid. */
  order: number;
  count: number;
  focused: boolean;
  view: ProjectView;
  position: MotionValue<number>;
  /** 1 while cards sit on the arc or in the deck, 0 in the grid. */
  spread: MotionValue<number>;
  /** True while the cards are moving, which holds off their hover and press. */
  inMotion: MotionValue<boolean>;
  switchTransition: Transition;
  /** Set while side cards should come to the center instead of opening. */
  onSelect?: () => void;
};

/**
 * One card in either view. The outer element sits at the stack's center or in a
 * grid cell and flies between them; the inner one adds the card's own place on
 * the arc, or in the deck on phones. CSS picks between those two, so the server's
 * HTML is right at any width. The card itself never remounts, so its shader keeps running.
 */
export function CarouselCard({
  card,
  ringSlot,
  deckSlot,
  order,
  count,
  focused,
  view,
  position,
  spread,
  inMotion,
  switchTransition,
  onSelect,
}: CarouselCardProps) {
  const offset = useTransform(() => wrapOffset(ringSlot - position.get(), count));
  const x = useTransform(() => placeOnArc(offset.get()).x * spread.get());
  const y = useTransform(() => placeOnArc(offset.get()).y * spread.get());
  const opacity = useTransform(
    () => 1 - (1 - fadeAtSeam(offset.get(), count)) * spread.get(),
  );

  const depth = useTransform(() => deckDepth(deckSlot - position.get(), count));
  const zIndex = useTransform(() => count - Math.ceil(depth.get()));
  const deckPlace = useTransform(() =>
    deckTransform(placeInDeck(depth.get()), spread.get()),
  );
  const deckOpacity = useTransform(
    () => 1 - (1 - placeInDeck(depth.get()).opacity) * spread.get(),
  );

  const style: MotionStyle & Record<`--${string}`, MotionValue> = {
    x,
    y,
    opacity,
    "--deck-transform": deckPlace,
    "--deck-opacity": deckOpacity,
  };

  const handleClick = (event: MouseEvent) => {
    const opensElsewhere =
      event.metaKey || event.ctrlKey || event.shiftKey || event.altKey;
    if (!onSelect || focused || opensElsewhere) return;
    event.preventDefault();
    onSelect();
  };

  // Tabbing to a card brings it into view. Pointer focus waits for the click.
  const handleFocus = (event: FocusEvent) => {
    if (event.target.matches(":focus-visible")) onSelect?.();
  };

  return (
    <motion.div
      layout="position"
      layoutDependency={view}
      transition={{ layout: switchTransition }}
      role="group"
      aria-roledescription="slide"
      aria-label={`${order + 1} of ${count}`}
      onClickCapture={handleClick}
      onFocus={handleFocus}
      style={{ zIndex }}
      // Centers the resting card in a stage as tall as the focused one. All
      // seven boxes overlap there, so only the cards inside take the pointer.
      className={
        view === "stack"
          ? "pointer-events-none absolute inset-x-10 top-0 mx-auto h-102 max-w-79 md:inset-x-auto md:top-6 md:left-1/2 md:mx-0 md:-ml-35.25 md:h-98.5 md:w-70.5"
          : `h-75 w-full ${gridRingGap} ${card.kind === "craft" ? "md:col-span-2" : ""}`
      }
    >
      <motion.div
        initial={false}
        animate={{ scale: focused && view === "stack" ? FOCUSED_SCALE : 1 }}
        transition={cardScaleSpring}
        style={style}
        className="pointer-events-auto size-full origin-bottom max-md:transform-(--deck-transform)! max-md:opacity-(--deck-opacity)! md:origin-center"
      >
        <ProjectCard card={card} focused={focused} paused={inMotion} />
      </motion.div>
    </motion.div>
  );
}
