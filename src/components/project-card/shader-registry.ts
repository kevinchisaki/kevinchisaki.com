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
 * Shader per project slug. Load each with next/dynamic and `ssr: false`, so
 * none of them are in the initial bundle. A card without one keeps its poster.
 */
export const cardShaders: Partial<
  Record<string, ComponentType<CardShaderProps>>
> = {};
