/**
 * "all": every visible card runs its shader.
 * "focused": only the focused card does; the rest show their posters.
 */
export type ShaderMode = "all" | "focused";

type ShaderConfig = {
  desktop: { mode: ShaderMode };
  mobile: { mode: ShaderMode };
  /** Media query that picks `mobile` over `desktop`. */
  mobileQuery: string;
  /**
   * Most device pixels drawn per CSS pixel, e.g. 1.5. null leaves density to
   * the shaders library, which has caps of its own.
   */
  maxPixelRatio: number | null;
};

/** The one place to trade shader quality for performance. */
export const shaderConfig: ShaderConfig = {
  desktop: { mode: "all" },
  mobile: { mode: "focused" },
  mobileQuery: "(max-width: 767px), (pointer: coarse)",
  maxPixelRatio: null,
};
