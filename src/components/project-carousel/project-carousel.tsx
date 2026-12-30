"use client";

import { animate, motion, useMotionValue, useReducedMotion, useTransform } from "motion/react";
import {
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
  useEffectEvent,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { CarouselControls } from "@/components/ui/carousel-controls";
import { GridIcon, StackIcon } from "@/components/ui/icons";
import { PageControl } from "@/components/ui/page-control";
import { PageNavToggle } from "@/components/ui/page-nav-toggle";
import { carouselSpring, deckSpring, viewSwitchSpring } from "@/config/motion";
import { type ProjectCardData, toGridOrder } from "@/lib/project-meta";
import { useMediaQuery } from "@/lib/use-media-query";
import { CarouselCard } from "./carousel-card";
import { DECK_SWIPE } from "./deck";
import { EdgeFades } from "./edge-fades";
import { RING_SWIPE, toRingOrder } from "./ring";
import { useCarousel } from "./use-carousel";
import { type ProjectView, useViewPreference } from "./use-view-preference";

const VIEWS = [
  { value: "stack", label: "Stack", icon: <StackIcon /> },
  { value: "grid", label: "Grid", icon: <GridIcon /> },
] as const;

const INSTANT = { duration: 0 };

/**
 * Every project as a looping stack or a grid. The stack is a carousel, or on
 * phones a deck to swipe through. `cards` run from left to right on the
 * timeline, and the one at position 0 starts in the center. The deck follows
 * the grid's order instead.
 * `nav` sits next to the view switch, above the cards.
 */
export function ProjectCarousel({
  cards,
  nav,
}: {
  cards: ProjectCardData[];
  nav: ReactNode;
}) {
  const stageRef = useRef<HTMLDivElement>(null);
  const dragged = useRef(false);
  const reducedMotion = useReducedMotion();
  // Matches Tailwind's md. Below it, CSS turns the ring into a deck.
  const hasRoom = useMediaQuery("(min-width: 48rem)");
  const [view, setView] = useViewPreference();
  const inStack = view === "stack";
  const ring = toRingOrder(
    cards,
    cards.findIndex((card) => card.position === 0),
  );
  const deck = toGridOrder(cards);
  /** Cards by the position they rest at. */
  const slots = hasRoom ? ring : deck;
  // The DOM follows what is on screen, so Tab and screen readers do too. Keys
  // keep each card mounted through the move, and its shader running.
  const ordered = inStack && hasRoom ? cards : deck;

  const {
    position,
    moving,
    focused,
    announced,
    step,
    jumpTo,
    focusCard,
    panHandlers,
  } = useCarousel({
    count: cards.length,
    feel: hasRoom ? RING_SWIPE : DECK_SWIPE,
    spring: hasRoom ? carouselSpring : deckSpring,
    active: inStack,
    stageRef,
  });

  // Turning a phone can swap ring and deck. Stay on the same card.
  const keepFocusedCard = useEffectEvent((from: ProjectCardData[]) => {
    const slot = slots.indexOf(from[focused]);
    if (slot !== focused) jumpTo(slot);
  });
  const hadRoom = useRef(hasRoom);
  useLayoutEffect(() => {
    if (hadRoom.current === hasRoom) return;
    hadRoom.current = hasRoom;
    keepFocusedCard(hasRoom ? deck : ring);
  });

  // A saved view appears in place; only switching by hand is animated.
  const [hasSwitched, setHasSwitched] = useState(false);
  const switchTransition =
    hasSwitched && !reducedMotion ? viewSwitchSpring : INSTANT;
  const spread = useMotionValue(inStack ? 1 : 0);
  const switching = useMotionValue(false);
  useLayoutEffect(() => {
    switching.set(true);
    const controls = animate(spread, inStack ? 1 : 0, {
      ...switchTransition,
      onComplete: () => switching.set(false),
    });
    return () => controls.stop();
  }, [inStack, spread, switching, switchTransition]);
  // Cards don't react to the pointer while they are on their way somewhere.
  const inMotion = useTransform(() => moving.get() || switching.get());

  const switchView = (next: ProjectView) => {
    setHasSwitched(true);
    setView(next);
  };

  const handleArrows = (event: KeyboardEvent) => {
    if (!inStack || event.metaKey || event.ctrlKey || event.altKey) return;
    const by = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
    if (!by) return;
    event.preventDefault();
    const next = step(by);
    // Focus on a card follows the center; on a button it stays put.
    if (stageRef.current?.contains(document.activeElement)) {
      stageRef.current
        .querySelector<HTMLElement>(`[data-slug="${slots[next].slug}"]`)
        ?.focus({ preventScroll: true });
    }
  };

  // Letting go of a drag also clicks the card under the pointer.
  const swallowDragClick = (event: MouseEvent) => {
    if (!dragged.current) return;
    event.preventDefault();
    event.stopPropagation();
  };

  return (
    <div className="flex flex-col">
      <div className="flex items-center justify-center gap-4 px-6">
        <PageNavToggle
          variant="icon"
          label="View"
          items={VIEWS}
          value={view}
          onValueChange={switchView}
        />
        {nav}
      </div>

      <section
        aria-roledescription="carousel"
        aria-label="Projects"
        className={`relative flex flex-col gap-16 overflow-x-clip pt-8 ${inStack ? "md:pt-16" : ""}`}
      >
        <div
          onKeyDown={handleArrows}
          onPointerDownCapture={() => {
            dragged.current = false;
          }}
          onClickCapture={swallowDragClick}
          // The browser's own link dragging would cut a swipe short.
          onDragStart={(event) => event.preventDefault()}
        >
          <motion.div
            ref={stageRef}
            {...panHandlers}
            onPanStart={() => {
              dragged.current = true;
              panHandlers?.onPanStart();
            }}
            // Isolated, so the deck's z-indexes stay in here.
            className={`isolate ${
              inStack
                ? "relative h-102 touch-pan-y select-none md:h-110.5"
                : "mx-auto flex w-full max-w-grid flex-col gap-4 px-4 md:grid md:grid-cols-2 xl:px-0"
            }`}
          >
            {ordered.map((card, order) => {
              const slot = slots.indexOf(card);
              return (
                <CarouselCard
                  key={card.slug}
                  card={card}
                  ringSlot={ring.indexOf(card)}
                  deckSlot={deck.indexOf(card)}
                  order={order}
                  count={cards.length}
                  focused={slot === focused}
                  view={view}
                  position={position}
                  spread={spread}
                  inMotion={inMotion}
                  switchTransition={switchTransition}
                  onSelect={inStack ? () => focusCard(slot) : undefined}
                />
              );
            })}
          </motion.div>
        </div>

        {/* Leaves with the arc when the cards fly to the grid. */}
        <EdgeFades opacity={spread} />

        {inStack && (
          <div
            onKeyDown={handleArrows}
            className="z-10 flex justify-center"
          >
            <div className="max-md:hidden">
              <CarouselControls
                count={cards.length}
                // In timeline order, so the dots move the way the cards do.
                current={cards.indexOf(slots[focused])}
                onPrevious={() => step(-1)}
                onNext={() => step(1)}
              />
            </div>
            {/* The dots keep their place; only the tap area is taller. */}
            <div className="-my-4.5 md:hidden">
              <PageControl
                count={cards.length}
                current={focused}
                onPrevious={() => step(-1)}
                onNext={() => step(1)}
              />
            </div>
          </div>
        )}

        <p role="status" className="sr-only">
          {announced !== null &&
            `${slots[announced].title}, ${ordered.indexOf(slots[announced]) + 1} of ${cards.length}`}
        </p>
      </section>
    </div>
  );
}
