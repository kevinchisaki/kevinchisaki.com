import type { ShaderMode } from "@/config/shaders";

type ShaderConditions = {
  mode: ShaderMode;
  focused: boolean;
  reducedMotion: boolean;
  /** The card is, or has been, close to the viewport. */
  nearViewport: boolean;
};

/** Whether a card may load and run its shader, or should stay on its poster. */
export function shouldRunShader({
  mode,
  focused,
  reducedMotion,
  nearViewport,
}: ShaderConditions): boolean {
  if (reducedMotion || !nearViewport) return false;
  return mode === "all" || focused;
}
