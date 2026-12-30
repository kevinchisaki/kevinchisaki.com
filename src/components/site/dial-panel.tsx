"use client";

/*
 * DialKit's panel and styles, with a dial for the phone deck's spring. Only
 * ever loaded by dev-tuning.tsx in development — never import this directly.
 */
import { DialRoot, useDialKit } from "dialkit";
import "dialkit/styles.css";
import type { Transition } from "motion/react";
import { useLayoutEffect } from "react";
import { deckSpring } from "@/config/motion";

// A copy, because tuning writes to the original.
const DIALS = { deckSpring: { ...deckSpring } };

type Dialed = ReturnType<typeof useDialKit<typeof DIALS>>["deckSpring"];

function toTransition(dialed: Dialed): Transition {
  if (dialed.type === "easing") {
    return { type: "tween", duration: dialed.duration, ease: dialed.ease };
  }
  return dialed;
}

/**
 * Rewrites the shared preset in place. Motion reads it each time a swipe
 * ends, so the next one uses the new values without a render.
 */
function tune(dialed: Dialed) {
  const preset: Record<string, unknown> = deckSpring;
  for (const key of Object.keys(preset)) delete preset[key];
  Object.assign(preset, toTransition(dialed));
}

export default function DialPanel() {
  const { deckSpring: dialed } = useDialKit("Phone swipe", DIALS, {
    id: "phone-swipe",
    persist: true,
  });

  useLayoutEffect(() => tune(dialed), [dialed]);

  return <DialRoot />;
}
