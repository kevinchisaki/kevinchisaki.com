"use client";

import { motion, type MotionValue, useMotionValue, useMotionValueEvent } from "motion/react";
import Link from "next/link";
import { type ComponentProps, type ReactNode, useState } from "react";
import { cardPress } from "@/config/motion";
import { cardRingStyles } from "./card-ring.styles";

const MotionLink = motion.create(Link);

type CardLinkProps = Pick<
  ComponentProps<typeof Link>,
  "id" | "href" | "aria-labelledby" | "aria-describedby" | "className"
> & {
  /** The artwork, clipped to the card's corners. */
  face: ReactNode;
  /** Sits above the face. */
  children: ReactNode;
  plateClassName?: string;
  /** While true the card ignores hover and press, e.g. as the carousel moves. */
  paused?: MotionValue<boolean>;
};

/**
 * A card-sized link with a ring on hover and focus that shrinks under a press.
 * `prefetch` loads the project's own page ahead of the click. The default only
 * loads the shell that every project shares, which is empty.
 *
 * Only the plate inside it scales. If the link did, a press near the edge would
 * end outside of it, and the browser would drop the click.
 */
export function CardLink({
  face,
  children,
  className = "",
  plateClassName = "",
  paused,
  ...link
}: CardLinkProps) {
  const neverPaused = useMotionValue(false);
  const hold = paused ?? neverPaused;
  const [isHeld, setIsHeld] = useState(() => hold.get());
  const [isPressed, setIsPressed] = useState(false);
  useMotionValueEvent(hold, "change", setIsHeld);

  return (
    <MotionLink
      {...link}
      prefetch
      onTapStart={() => setIsPressed(true)}
      onTap={() => setIsPressed(false)}
      onTapCancel={() => setIsPressed(false)}
      className={`group/card block size-full rounded-xl outline-none ${className}`}
    >
      <motion.div
        initial={false}
        animate={{ scale: isPressed && !isHeld ? cardPress.scale : 1 }}
        transition={cardPress.spring}
        className={`pointer-events-none relative size-full rounded-xl ${plateClassName}`}
      >
        <span
          aria-hidden
          className={`${cardRingStyles} ${isHeld ? "" : "group-hover/card:opacity-100"} group-focus-visible/card:border-focus group-focus-visible/card:opacity-100`}
        />
        <div className="absolute inset-0 isolate overflow-hidden rounded-xl bg-surface">
          {face}
        </div>
        {children}
      </motion.div>
    </MotionLink>
  );
}
