"use client";

/*
 * DialKit's panel and styles, with a dial for every spring on the site. Only
 * ever loaded by dev-tuning.tsx in development — never import this directly.
 */
import { DialRoot, useDialKit } from "dialkit";
import "dialkit/styles.css";
import type { Transition } from "motion/react";
import { useLayoutEffect } from "react";
import * as springs from "@/config/motion";

type SpringName = keyof typeof springs;

// Copies, because tuning writes to the originals. toggleSpring is timed with
// `duration`, which DialKit's spring editor doesn't have, so it gets sliders.
const SPRING_DIALS = {
  carouselSpring: { ...springs.carouselSpring },
  cardScaleSpring: { ...springs.cardScaleSpring },
  viewSwitchSpring: { ...springs.viewSwitchSpring },
  pressSpring: { ...springs.pressSpring },
  toggleSpring: {
    duration: [springs.toggleSpring.duration, 0.05, 1, 0.01] as [number, number, number, number],
    bounce: [springs.toggleSpring.bounce, 0, 1, 0.01] as [number, number, number, number],
  },
};

type Dialed = ReturnType<typeof useDialKit<typeof SPRING_DIALS>>[SpringName];

function toTransition(dialed: Dialed): Transition {
  if (!("type" in dialed)) return { type: "spring", ...dialed };
  if (dialed.type === "easing") {
    return { type: "tween", duration: dialed.duration, ease: dialed.ease };
  }
  return dialed;
}

/**
 * Rewrites a shared preset in place. Motion reads a preset each time an
 * animation starts, so the next one uses the new values without a render.
 */
function tune(name: SpringName, dialed: Dialed) {
  const preset: Record<string, unknown> = springs[name];
  for (const key of Object.keys(preset)) delete preset[key];
  Object.assign(preset, toTransition(dialed));
}

export default function DialPanel() {
  const dialed = useDialKit("Springs", SPRING_DIALS, {
    id: "springs",
    persist: true,
  });

  useLayoutEffect(() => {
    for (const name of Object.keys(SPRING_DIALS) as SpringName[]) {
      tune(name, dialed[name]);
    }
  }, [dialed]);

  return <DialRoot />;
}
