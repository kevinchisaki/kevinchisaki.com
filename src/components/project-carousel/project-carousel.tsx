"use client";

import { animate, motion, useMotionValue, useReducedMotion, useTransform } from "motion/react";
import {
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { CarouselControls } from "@/components/ui/carousel-controls";
import { GridIcon, StackIcon } from "@/components/ui/icons";
import { PageNavToggle } from "@/components/ui/page-nav-toggle";
import { viewSwitchSpring } from "@/config/motion";
import { type ProjectCardData, toGridOrder } from "@/lib/project-meta";
import { useMediaQuery } from "@/lib/use-media-query";
import { CarouselCard } from "./carousel-card";
import { toIndex } from "./ring";
import { useCarousel } from "./use-carousel";
import { type ProjectView, useViewPreference } from "./use-view-preference";

const VIEWS = [
  { value: "stack", label: "Stack", icon: <StackIcon /> },
  { value: "grid", label: "Grid", icon: <GridIcon /> },
] as const;

const INSTANT = { duration: 0 };

/**
 * Every project as a looping carousel or a grid. `cards` run from left to
 * right on the timeline, and the one at position 0 starts in the center.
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
  // Matches Tailwind's md. Below it, CSS stacks the cards in a plain list.
  const hasRoom = useMediaQuery("(min-width: 48rem)");
  const [view, setView] = useViewPreference();
  const inStack = view === "stack";
  const active = inStack && hasRoom;
  // The DOM follows what is on screen, so Tab and screen readers do too. Keys
  // keep each card mounted through the move, and its shader running.
  const ordered = active ? cards : toGridOrder(cards);

  const start = cards.findIndex((card) => card.position === 0);
  const { position, moving, focused, announced, step, focusCard, panHandlers } =
    useCarousel({
      count: cards.length,
      start,
      active,
      stageRef,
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
    if (!active || event.metaKey || event.ctrlKey || event.altKey) return;
    const by = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
    if (!by) return;
    event.preventDefault();
    const next = step(by);
    // Focus on a card follows the center; on a button it stays put.
    if (stageRef.current?.contains(document.activeElement)) {
      stageRef.current
        .querySelectorAll("a")
        [next]?.focus({ preventScroll: true });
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
        {/* Small screens only have the list, so there is nothing to switch. */}
        <div className="max-md:hidden">
          <PageNavToggle
            variant="icon"
            label="View"
            items={VIEWS}
            value={view}
            onValueChange={switchView}
          />
        </div>
        {nav}
      </div>

      <section
        aria-roledescription="carousel"
        aria-label="Projects"
        className={`flex flex-col gap-16 overflow-x-clip pt-8 ${inStack ? "md:pt-16" : ""}`}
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
            className={`flex flex-col gap-4 ${
              inStack
                ? "max-md:px-4 md:relative md:block md:h-110.5 md:touch-pan-y md:select-none"
                : "mx-auto w-full max-w-grid px-4 md:grid md:grid-cols-2 xl:px-0"
            }`}
          >
            {ordered.map((card, order) => {
              const index = cards.indexOf(card);
              return (
                <CarouselCard
                  key={card.slug}
                  card={card}
                  index={index}
                  order={order}
                  count={cards.length}
                  focused={index === focused}
                  view={view}
                  position={position}
                  spread={spread}
                  inMotion={inMotion}
                  switchTransition={switchTransition}
                  onSelect={active ? () => focusCard(index) : undefined}
                />
              );
            })}
          </motion.div>
        </div>

        {inStack && (
          <div
            onKeyDown={handleArrows}
            className="z-10 flex justify-center max-md:hidden"
          >
            <CarouselControls
              count={cards.length}
              current={toIndex(focused - start, cards.length)}
              onPrevious={() => step(-1)}
              onNext={() => step(1)}
            />
          </div>
        )}

        <p role="status" className="sr-only">
          {announced !== null &&
            `${cards[announced].title}, ${announced + 1} of ${cards.length}`}
        </p>
      </section>
    </div>
  );
}
