"use client";

import { motion, type MotionValue, useTransform } from "motion/react";
import { createContext, type ReactNode, use, useRef } from "react";
import { PERSPECTIVE } from "./tilt";
import { useCardTilt } from "./use-card-tilt";

const DepthContext = createContext<MotionValue<number> | null>(null);

type CardTiltProps = {
  /** The artwork, clipped to the card's corners. */
  face: ReactNode;
  /** Sits above the face and the light. Wrap parts of it in Raised for depth. */
  children: ReactNode;
  /** Dark artwork gets some plain white light, which soft light can't add. */
  isDark: boolean;
  className?: string;
  /** While true the card stays level, e.g. as the carousel moves. */
  paused?: MotionValue<boolean>;
};

/**
 * Leans a card away from the pointer and lights it from there. The outer
 * element stays put and takes the pointer; only the plate inside it moves, so
 * hovering never changes the card's size or hit area.
 */
export function CardTilt({
  face,
  children,
  isDark,
  className = "",
  paused,
}: CardTiltProps) {
  const ref = useRef<HTMLDivElement>(null);
  const { rotateX, rotateY, depth, light, lightX, lightY, handlers } =
    useCardTilt(ref, paused);
  // Browsers soften text in a 3D scene even when it is flat, so a resting card
  // leaves 3D altogether.
  const isLevel = useTransform(
    () => rotateX.get() === 0 && rotateY.get() === 0 && depth.get() === 0,
  );
  const perspective = useTransform(() => (isLevel.get() ? "none" : `${PERSPECTIVE}px`));
  const transformStyle = useTransform(() => (isLevel.get() ? "flat" : "preserve-3d"));
  // Light behind white text costs it contrast, so on dark cards the highlight
  // dims on its way down to the title.
  const brightness = useTransform(() =>
    isDark ? light.get() * (1 - Math.max(lightY.get(), 0)) : light.get(),
  );

  return (
    <motion.div
      ref={ref}
      {...handlers}
      style={{ perspective }}
      className="group/tilt size-full"
    >
      <motion.div
        style={{ rotateX, rotateY, transformStyle }}
        className={`pointer-events-none relative size-full rounded-xl group-hover/tilt:will-change-transform ${className}`}
      >
        <div className="absolute inset-0 isolate overflow-hidden rounded-xl bg-surface">
          {face}
          <Glare
            {...{ lightX, lightY }}
            light={brightness}
            strength={isDark ? 0.6 : 0.9}
            className="mix-blend-soft-light"
          />
          {isDark && (
            <Glare {...{ lightX, lightY }} light={brightness} strength={0.1} />
          )}
        </div>
        <DepthContext value={depth}>{children}</DepthContext>
      </motion.div>
    </motion.div>
  );
}

type GlareProps = {
  light: MotionValue<number>;
  lightX: MotionValue<number>;
  lightY: MotionValue<number>;
  /** Opacity at full light. */
  strength: number;
  className?: string;
};

/**
 * One soft round highlight. A layer the size of the card slides with the
 * pointer and carries the gradient along, so the gradient never repaints.
 */
function Glare({ light, lightX, lightY, strength, className = "" }: GlareProps) {
  const x = useTransform(lightX, toHalfCard);
  const y = useTransform(lightY, toHalfCard);
  const opacity = useTransform(light, (value) => value * strength);

  return (
    <motion.div
      aria-hidden
      style={{ x, y, opacity }}
      className={`absolute inset-0 ${className}`}
    >
      {/* 1.5 card widths across, centered. */}
      <div className="absolute top-1/2 -left-1/4 aspect-square w-3/2 -translate-y-1/2 bg-radial-[closest-side] from-fg to-transparent" />
    </motion.div>
  );
}

/** An edge of the card (1) is half its size away from the center. */
function toHalfCard(value: number): string {
  return `${value * 50}%`;
}

/** Px that keep raised content clear of the face while the card is in 3D. */
const MIN_LIFT = 0.1;

/** Lifts content off a tilting card while it is hovered. Flat at rest. */
export function Raised({
  by,
  className = "",
  children,
}: {
  /** Height in px. */
  by: number;
  className?: string;
  children: ReactNode;
}) {
  const depth = use(DepthContext);
  if (!depth) throw new Error("Raised must be inside CardTilt");
  // The spring overshoots below 0 as the card levels. Content must stay in front
  // of the face until then, or the artwork covers it for a few frames.
  const z = useTransform(depth, (value) =>
    value === 0 ? 0 : Math.max(value * by, MIN_LIFT),
  );

  return (
    // Positioned, so it paints over the face even while it has no transform.
    <motion.div style={{ z }} className={`relative ${className}`}>
      {children}
    </motion.div>
  );
}
