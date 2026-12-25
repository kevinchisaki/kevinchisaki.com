import { describe, expect, it } from "vitest";
import { shouldRunShader } from "./should-run-shader";

const visible = { reducedMotion: false, nearViewport: true };

describe("shouldRunShader", () => {
  it("runs every nearby card in all mode", () => {
    expect(shouldRunShader({ ...visible, mode: "all", focused: false })).toBe(true);
    expect(shouldRunShader({ ...visible, mode: "all", focused: true })).toBe(true);
  });

  it("runs only the focused card in focused mode", () => {
    expect(shouldRunShader({ ...visible, mode: "focused", focused: false })).toBe(false);
    expect(shouldRunShader({ ...visible, mode: "focused", focused: true })).toBe(true);
  });

  it.each(["all", "focused"] as const)(
    "never runs with reduced motion or far off-screen in %s mode",
    (mode) => {
      const card = { ...visible, mode, focused: true };
      expect(shouldRunShader({ ...card, reducedMotion: true })).toBe(false);
      expect(shouldRunShader({ ...card, nearViewport: false })).toBe(false);
    },
  );
});
