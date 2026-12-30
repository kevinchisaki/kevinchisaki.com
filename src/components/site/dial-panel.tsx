"use client";

/*
 * DialKit's panel and styles, with dials for the phone deck's spring and a
 * card's press. Only ever loaded by dev-tuning.tsx in development — never
 * import this directly.
 */
import { DialRoot, type TransitionConfig, useDialKit } from "dialkit";
import "dialkit/styles.css";
import type { Transition } from "motion/react";
import { useLayoutEffect } from "react";
import { cardPress, cardPressDials, deckSpring, swipeDials } from "@/config/motion";

function toTransition(dialed: TransitionConfig): Transition {
  if (dialed.type === "easing") {
    return { type: "tween", duration: dialed.duration, ease: dialed.ease };
  }
  return dialed;
}

/**
 * Rewrites a preset in place. Components read it each time a move starts, so
 * the next one uses the new values without a render.
 */
function tune(preset: Record<string, unknown>, dialed: TransitionConfig) {
  for (const key of Object.keys(preset)) delete preset[key];
  Object.assign(preset, toTransition(dialed));
}

export default function DialPanel() {
  const press = useDialKit("Card press", cardPressDials, {
    id: "card-press",
    persist: true,
  });
  const swipe = useDialKit("Phone swipe", swipeDials, {
    id: "phone-swipe",
    persist: true,
  });

  useLayoutEffect(() => {
    Object.assign(cardPress, { scale: press.scale });
    tune(cardPress.spring, press.spring);
  }, [press]);
  useLayoutEffect(() => tune(deckSpring, swipe.deckSpring), [swipe]);

  return <DialRoot />;
}
