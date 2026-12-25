"use client";

import dynamic from "next/dynamic";
import type { ComponentType } from "react";

/** What a card passes to a shader exported into src/components/shaders. */
export type CardShaderProps = {
  className?: string;
  /** Called once the first frame is on screen. */
  onReady?: () => void;
  maxPixelRatio?: number;
  disableTelemetry?: boolean;
};

/**
 * Shader per project slug, loaded only when a card may run it, so neither the
 * shaders nor their WebGPU engine are in the initial bundle. A card without
 * one keeps its poster.
 */
export const cardShaders: Partial<
  Record<string, ComponentType<CardShaderProps>>
> = {
  recovryai: dynamic(() => import("@/components/shaders/recovryai"), {
    ssr: false,
  }),
  multimedia: dynamic(() => import("@/components/shaders/multimedia"), {
    ssr: false,
  }),
  travelers: dynamic(() => import("@/components/shaders/travelers"), {
    ssr: false,
  }),
  trov: dynamic(() => import("@/components/shaders/trov"), { ssr: false }),
  "winter-vision": dynamic(() => import("@/components/shaders/winter-vision"), {
    ssr: false,
  }),
  "pursue-dev": dynamic(() => import("@/components/shaders/pursue-dev"), {
    ssr: false,
  }),
};
