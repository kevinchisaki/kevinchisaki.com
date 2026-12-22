import { describe, expect, it } from "vitest";
import {
  generateCode,
  hashCode,
  isActive,
  normalizeCode,
  unlocksProject,
  type CodeRecord,
} from "./codes.ts";

const record = (overrides: Partial<CodeRecord> = {}): CodeRecord => ({
  id: "c_test",
  company: "Acme",
  projects: ["recovry"],
  createdAt: "2026-12-01T00:00:00.000Z",
  expiresAt: "2027-01-01T00:00:00.000Z",
  revoked: false,
  ...overrides,
});

describe("normalizeCode", () => {
  it("ignores case and whitespace", () => {
    expect(normalizeCode("  acme-7k2q x9mb ")).toBe("ACME-7K2QX9MB");
  });
});

describe("hashCode", () => {
  it("is a SHA-256 hex digest", () => {
    expect(hashCode("ACME-7K2QX9MB")).toMatch(/^[0-9a-f]{64}$/);
  });

  it("matches the same code in any case", () => {
    expect(hashCode("acme-7k2qx9mb")).toBe(hashCode("ACME-7K2QX9MB"));
  });

  it("differs for different codes", () => {
    expect(hashCode("ACME-7K2QX9MB")).not.toBe(hashCode("ACME-7K2QX9MC"));
  });

  it("never contains the plain code", () => {
    expect(hashCode("ACME-7K2QX9MB")).not.toContain("ACME");
  });
});

describe("generateCode", () => {
  it("uses a company prefix and an 8-character readable suffix", () => {
    expect(generateCode("Acme Corp.")).toMatch(/^ACMECO-[0-9A-HJKMNP-TV-Z]{8}$/);
  });

  it("falls back to a generic prefix", () => {
    expect(generateCode("???")).toMatch(/^CODE-/);
  });

  it("is random", () => {
    expect(generateCode("Acme")).not.toBe(generateCode("Acme"));
  });
});

describe("isActive (expiry and revocation)", () => {
  const now = new Date("2026-12-15T00:00:00.000Z");

  it("is active before expiry", () => {
    expect(isActive(record(), now)).toBe(true);
  });

  it("is inactive at and after expiry", () => {
    expect(isActive(record({ expiresAt: now.toISOString() }), now)).toBe(false);
    expect(isActive(record({ expiresAt: "2026-12-14T00:00:00.000Z" }), now)).toBe(false);
  });

  it("is inactive once revoked, even before expiry", () => {
    expect(isActive(record({ revoked: true }), now)).toBe(false);
  });
});

describe("unlocksProject", () => {
  it("unlocks listed projects only", () => {
    expect(unlocksProject(record(), "recovry")).toBe(true);
    expect(unlocksProject(record(), "traverse")).toBe(false);
  });

  it('unlocks everything for "all"', () => {
    expect(unlocksProject(record({ projects: "all" }), "traverse")).toBe(true);
  });
});
