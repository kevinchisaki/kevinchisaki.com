"use client";

import { type MouseEvent, useRef, useState } from "react";
import { ProjectCard } from "@/components/project-card/project-card";
import type { ProjectCardData } from "@/lib/project-meta";
import { prefersReducedMotion } from "@/lib/reduced-motion";
import { FpsReadout } from "./fps-readout";

/**
 * Stands in for the carousel: moves `focused` between cards, to test the
 * shader hand-off on a phone with the frame rate in view.
 */
export function CardFocusDemo({ cards }: { cards: ProjectCardData[] }) {
  const listRef = useRef<HTMLUListElement>(null);
  const [index, setIndex] = useState(() =>
    cards.findIndex((card) => card.position === 0),
  );

  function step(offset: number) {
    const next = (index + offset + cards.length) % cards.length;
    setIndex(next);
    listRef.current?.children[next]?.scrollIntoView({
      behavior: prefersReducedMotion() ? "instant" : "smooth",
      block: "center",
    });
  }

  /** The first tap focuses a card; tapping the focused card follows its link. */
  function focusBeforeOpening(event: MouseEvent, tapped: number) {
    if (tapped === index) return;
    event.preventDefault();
    setIndex(tapped);
  }

  return (
    <div className="flex flex-col gap-8">
      <p className="max-w-measure text-body text-fg-muted">
        Tap a card to focus it, and again to open it. On phones only the focused
        card runs its shader.
      </p>
      <div className="sticky top-0 z-10 flex flex-wrap items-end justify-between gap-4 border-b border-border bg-background py-4">
        <FpsReadout />
        <div className="flex items-center gap-2">
          <StepButton onClick={() => step(-1)}>Prev</StepButton>
          <StepButton onClick={() => step(1)}>Next</StepButton>
          <p role="status" className="pl-2 text-mono">
            <span className="sr-only">Focused card: </span>
            {cards[index]?.title}
          </p>
        </div>
      </div>
      <ul ref={listRef} className="flex flex-wrap gap-12">
        {cards.map((card, i) => (
          <li
            key={card.slug}
            // Clears the sticky bar when a step scrolls the card into view.
            className="h-98.5 w-70.5 scroll-mt-52"
            onClickCapture={(event) => focusBeforeOpening(event, i)}
          >
            <ProjectCard card={card} focused={i === index} />
          </li>
        ))}
      </ul>
    </div>
  );
}

function StepButton({
  onClick,
  children,
}: {
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="cursor-pointer rounded-full border border-border px-4 py-3 text-label hover:bg-surface"
    >
      {children}
    </button>
  );
}
