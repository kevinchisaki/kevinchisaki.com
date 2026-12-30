"use client";

import {
  animate,
  type PanInfo,
  type Transition,
  useMotionValue,
  useReducedMotion,
} from "motion/react";
import { type RefObject, useEffect, useEffectEvent, useRef, useState } from "react";
import { nearestPosition, snapSwipe, type SwipeFeel, toIndex } from "./ring";
import { createWheelSwipe } from "./wheel-swipe";

type CarouselOptions = {
  count: number;
  /** How swipes behave; differs between ring and deck. */
  feel: SwipeFeel;
  /** Settles every move. */
  spring: Transition;
  /** False in the grid; every input is ignored. */
  active: boolean;
  /** Listens for sideways trackpad scrolling. */
  stageRef: RefObject<HTMLElement | null>;
};

/**
 * The carousel's position and everything that moves it. All motion runs on
 * one value, so a new input takes over mid-flight and keeps the speed.
 */
export function useCarousel({
  count,
  feel,
  spring,
  active,
  stageRef,
}: CarouselOptions) {
  const reducedMotion = useReducedMotion();
  const position = useMotionValue(0);
  /** True from the start of a drag or a step until the cards come to rest. */
  const moving = useMotionValue(false);
  // Where it is heading. A ref, because inputs can outpace renders.
  const target = useRef(0);
  const pan = useRef({ start: 0, origin: 0 });
  const [focused, setFocused] = useState(0);
  /** The last card a visitor moved to; null until they do. */
  const [announced, setAnnounced] = useState<number | null>(null);

  const moveTo = (next: number) => {
    target.current = next;
    const index = toIndex(next, count);
    setFocused(index);
    setAnnounced(index);
    if (reducedMotion) {
      position.jump(next);
      moving.set(false);
    } else {
      moving.set(true);
      // Doesn't fire for a move that another one interrupts.
      const onComplete = () => moving.set(false);
      animate(position, next, { ...spring, onComplete });
    }
    return index;
  };

  const step = (by: number) => moveTo(target.current + by);

  /** Rests on a slot at once and in silence, for when the cards trade slots. */
  const jumpTo = (slot: number) => {
    position.jump(slot);
    moving.set(false);
    target.current = slot;
    setFocused(slot);
    setAnnounced(null);
  };

  const focusCard = (index: number) => {
    if (index === toIndex(target.current, count)) return;
    moveTo(nearestPosition(target.current, index, count));
  };

  const onWheelStep = useEffectEvent((by: number) => {
    // Scrolling right is a swipe to the left.
    step(-by * feel.direction);
  });

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage || !active) return;
    const detect = createWheelSwipe();
    const onWheel = (event: WheelEvent) => {
      if (Math.abs(event.deltaX) <= Math.abs(event.deltaY)) return;
      // Also keeps the browser from swiping back a page.
      event.preventDefault();
      const by = detect({ deltaX: event.deltaX, time: event.timeStamp });
      if (by !== 0) onWheelStep(by);
    };
    stage.addEventListener("wheel", onWheel, { passive: false });
    return () => stage.removeEventListener("wheel", onWheel);
  }, [active, stageRef]);

  /** Pointer travel in cards, positive toward the next one. */
  const toCards = (px: number) => (px / feel.step) * feel.direction;

  const panHandlers = {
    onPanStart: () => {
      position.stop();
      moving.set(true);
      pan.current = { start: position.get(), origin: target.current };
    },
    onPan: (_: PointerEvent, { offset }: PanInfo) => {
      const next = pan.current.start + toCards(offset.x);
      position.set(next);
      setFocused(toIndex(next, count));
    },
    onPanEnd: (_: PointerEvent, { velocity }: PanInfo) => {
      moveTo(
        snapSwipe({
          origin: pan.current.origin,
          position: position.get(),
          speed: toCards(velocity.x),
          feel,
        }),
      );
    },
  };

  return {
    position,
    moving,
    focused,
    announced,
    step,
    jumpTo,
    focusCard,
    panHandlers: active ? panHandlers : undefined,
  };
}
