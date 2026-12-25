"use client";

import {
  type MotionValue,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useSpring,
} from "motion/react";
import { type PointerEvent, type RefObject, useRef } from "react";
import { cardTiltSpring, glareSpring } from "@/config/motion";
import { useMediaQuery } from "@/lib/use-media-query";
import { type Box, type Point, pointOnBox, tiltAt } from "./tilt";

/** Devices whose pointer can rest on a card without pressing it. */
export const HOVER_QUERY = "(hover: hover) and (pointer: fine)";

/** Where the highlight rests when it may not move: the upper part of the card. */
const RESTING_LIGHT: Point = { x: 0, y: -0.6 };

/**
 * Turns the pointer into a card's tilt, depth and light. Everything is a
 * motion value, so following the pointer never renders React.
 *
 * `ref` must be an element that doesn't tilt itself, or measuring it would
 * feed the tilt back into the pointer position.
 */
export function useCardTilt(
  ref: RefObject<HTMLElement | null>,
  /** While true the card levels out, and picks up again afterwards. */
  paused?: MotionValue<boolean>,
) {
  const canHover = useMediaQuery(HOVER_QUERY);
  const reducedMotion = useReducedMotion();
  const neverPaused = useMotionValue(false);
  const hold = paused ?? neverPaused;

  const rotateX = useSpring(0, cardTiltSpring);
  const rotateY = useSpring(0, cardTiltSpring);
  /** 0 flat, 1 with the content lifted off the card. */
  const depth = useSpring(0, cardTiltSpring);
  const lightX = useSpring(0, glareSpring);
  const lightY = useSpring(0, glareSpring);
  const light = useSpring(0, glareSpring);

  // Both in page coordinates, so scrolling doesn't make the box stale.
  const pointer = useRef<Point | null>(null);
  const box = useRef<Box | null>(null);

  const level = () => {
    box.current = null;
    rotateX.set(0);
    rotateY.set(0);
    depth.set(0);
    // The light goes out where it is instead of sliding home.
    light.set(0);
  };

  const follow = () => {
    if (!pointer.current || !ref.current || hold.get()) return;
    const entering = box.current === null;
    box.current ??= measure(ref.current);
    const point = pointOnBox(pointer.current, box.current);
    if (!point) return level();

    light.set(1);
    const target = reducedMotion ? RESTING_LIGHT : point;
    if (entering) {
      lightX.jump(target.x);
      lightY.jump(target.y);
    } else {
      lightX.set(target.x);
      lightY.set(target.y);
    }
    if (reducedMotion) return;

    const tilt = tiltAt(point);
    rotateX.set(tilt.rotateX);
    rotateY.set(tilt.rotateY);
    depth.set(1);
  };

  useMotionValueEvent(hold, "change", (isHeld) => {
    if (isHeld) level();
    else follow();
  });

  const onPointerMove = (event: PointerEvent) => {
    if (!canHover || event.pointerType === "touch") return;
    pointer.current = { x: event.pageX, y: event.pageY };
    follow();
  };

  const onPointerLeave = () => {
    pointer.current = null;
    level();
  };

  return {
    rotateX,
    rotateY,
    depth,
    light,
    lightX,
    lightY,
    handlers: { onPointerEnter: onPointerMove, onPointerMove, onPointerLeave },
  };
}

function measure(element: HTMLElement): Box {
  const { left, top, width, height } = element.getBoundingClientRect();
  return { left: left + window.scrollX, top: top + window.scrollY, width, height };
}
