"use client";

import { animate, useMotionValue, useReducedMotion } from "motion/react";
import {
  type PointerEvent,
  useEffect,
  useEffectEvent,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { type Span, unionSpan } from "./page-nav-toggle.utils";

const SPRING = { type: "spring", duration: 0.2, bounce: 0 } as const;

/** How long a lifted press waits for its click before giving up. */
const CLICK_TIMEOUT_MS = 350;

/**
 * Drives one pill behind a row of segments. It rests on `selected`, stretches
 * to cover the pressed segment while a pointer is down, and springs to the new
 * selection on click. Keyboard selection has no press, so it slides directly.
 */
export function useSegmentIndicator(selected: string | null) {
  const trackRef = useRef<HTMLDivElement>(null);
  const segments = useRef(new Map<string, HTMLElement>());
  const placed = useRef(false);
  const clickTimeout = useRef<number | undefined>(undefined);
  const [pressed, setPressed] = useState<string | null>(null);
  const [measured, setMeasured] = useState(false);
  const reducedMotion = useReducedMotion();
  const x = useMotionValue(0);
  const width = useMotionValue(0);

  const measure = (id: string | null): Span | null => {
    const node = id === null ? undefined : segments.current.get(id);
    return node ? { x: node.offsetLeft, width: node.offsetWidth } : null;
  };

  const moveToTarget = useEffectEvent((instant: boolean) => {
    const from = measure(selected);
    if (!from) {
      placed.current = false;
      return;
    }
    const over = reducedMotion ? null : measure(pressed);
    const target = over ? unionSpan(from, over) : from;

    if (instant || reducedMotion || !placed.current) {
      x.jump(target.x);
      width.jump(target.width);
    } else {
      animate(x, target.x, SPRING);
      animate(width, target.width, SPRING);
    }
    placed.current = true;
  });

  useLayoutEffect(() => {
    moveToTarget(false);
  }, [selected, pressed]);

  // Font swaps and resizes move segments without a selection change. The
  // observer also reports once on observe, before the first paint.
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const observer = new ResizeObserver(() => {
      moveToTarget(true);
      setMeasured(true);
    });
    observer.observe(track);
    for (const segment of segments.current.values()) observer.observe(segment);
    return () => observer.disconnect();
  }, []);

  useEffect(() => () => window.clearTimeout(clickTimeout.current), []);

  const stopWaitingForClick = () => {
    window.clearTimeout(clickTimeout.current);
    clickTimeout.current = undefined;
  };

  const release = () => {
    stopWaitingForClick();
    setPressed(null);
  };

  return {
    trackRef,
    /** Style for the pill; render it only while `showPill` is true. */
    pillStyle: { x, width },
    showPill: measured && selected !== null,
    /** False until hydrated: the selected segment paints its own fill. */
    measured,
    pressing: pressed !== null,
    registerSegment: (id: string, node: HTMLElement | null) => {
      if (node) segments.current.set(id, node);
      else segments.current.delete(id);
    },
    getPressProps: (id: string) => ({
      onPointerDown: (event: PointerEvent<HTMLElement>) => {
        const modified =
          event.metaKey || event.ctrlKey || event.shiftKey || event.altKey;
        if (event.button !== 0 || !event.isPrimary || modified) return;
        // Touch captures the pointer implicitly, which would hold back
        // pointerleave when the finger slides off.
        const target = event.target as Element;
        if (target.hasPointerCapture(event.pointerId)) {
          target.releasePointerCapture(event.pointerId);
        }
        stopWaitingForClick();
        setPressed(id);
      },
      // A long press can end without a click, so don't wait for one forever.
      onPointerUp: () => {
        stopWaitingForClick();
        clickTimeout.current = window.setTimeout(release, CLICK_TIMEOUT_MS);
      },
      // Lifting a finger also fires pointerleave, a few frames before the
      // click on iOS. Only a pointer that slid off while down ends the press.
      onPointerLeave: () => {
        if (clickTimeout.current === undefined) release();
      },
      onPointerCancel: release,
      // Click, not pointerup, ends the press: it lands together with the new
      // selection, so the pill never heads back to the old one in between.
      onClick: release,
    }),
  };
}
