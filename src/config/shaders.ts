type ShaderConfig = {
  /**
   * "all": every card on screen runs its shader.
   * "focused": only the focused card does; the rest show their posters.
   */
  mode: "all" | "focused";
  /** Most device pixels drawn per CSS pixel; null draws at native density. */
  maxPixelRatio: number | null;
};

/** The one place to trade shader quality for performance. */
export const shaderConfig: ShaderConfig = {
  mode: "all",
  maxPixelRatio: null,
};
