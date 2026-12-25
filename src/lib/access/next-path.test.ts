import { describe, expect, it } from "vitest";
import { DEFAULT_NEXT, safeNextPath, slugFromNextPath } from "./next-path.ts";

describe("safeNextPath", () => {
  it("allows work pages on this site", () => {
    expect(safeNextPath("/work/recovry")).toBe("/work/recovry");
  });

  it.each([
    null,
    "",
    "https://evil.example/work/recovry",
    "//evil.example",
    "/\\evil.example",
    "/work/../about",
    "/work/recovry?key=x",
    "/work/Recovry",
    "/craft/thing",
  ])("falls back to the home page for %j", (input) => {
    expect(safeNextPath(input)).toBe(DEFAULT_NEXT);
  });
});

describe("slugFromNextPath", () => {
  it("extracts the slug", () => {
    expect(slugFromNextPath("/work/recovry")).toBe("recovry");
    expect(slugFromNextPath(DEFAULT_NEXT)).toBeNull();
  });
});
