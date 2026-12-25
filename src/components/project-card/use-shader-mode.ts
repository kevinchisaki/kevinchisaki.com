"use client";

import { type ShaderMode, shaderConfig } from "@/config/shaders";
import { useMediaQuery } from "@/lib/use-media-query";

/** The rendering mode shaderConfig sets for this device. */
export function useShaderMode(): ShaderMode {
  const isMobile = useMediaQuery(shaderConfig.mobileQuery);
  return (isMobile ? shaderConfig.mobile : shaderConfig.desktop).mode;
}
