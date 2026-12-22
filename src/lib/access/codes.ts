import { createHash, randomInt } from "node:crypto";

/*
 * Access codes: one per company, e.g. ACME-7K2QX9MB.
 *
 * Pure functions only (no Next.js, no Redis), so they're shared by the app,
 * the admin scripts in scripts/ and the unit tests. Plain codes are never
 * stored: everything is keyed by hashCode().
 */

export type CodeRecord = {
  /** Stable id, used in the cookie and the view log. Not secret. */
  id: string;
  company: string;
  /** Project slugs this code unlocks, or "all". */
  projects: string[] | "all";
  /** ISO timestamps. */
  createdAt: string;
  expiresAt: string;
  revoked: boolean;
};

/** Crockford base32: no I, L, O or U, so codes are easy to read and type. */
const ALPHABET = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";
/** 8 characters × 5 bits ≈ 40 bits, too many to guess under rate limiting. */
const SUFFIX_LENGTH = 8;

/** Codes match regardless of case and surrounding whitespace. */
export function normalizeCode(input: string): string {
  return input.trim().replace(/\s+/g, "").toUpperCase();
}

/** SHA-256 hex digest of the normalized code: the only form ever stored. */
export function hashCode(code: string): string {
  return createHash("sha256").update(normalizeCode(code)).digest("hex");
}

function randomString(length: number): string {
  let out = "";
  for (let i = 0; i < length; i++) out += ALPHABET[randomInt(ALPHABET.length)];
  return out;
}

/** A readable company prefix plus a random suffix, e.g. ACME-7K2QX9MB. */
export function generateCode(company: string): string {
  const prefix =
    company
      .normalize("NFKD")
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, "")
      .slice(0, 6) || "CODE";
  return `${prefix}-${randomString(SUFFIX_LENGTH)}`;
}

export function generateCodeId(): string {
  return `c_${randomString(12).toLowerCase()}`;
}

/** Usable right now: not revoked and not past its expiry. */
export function isActive(record: CodeRecord, now: Date = new Date()): boolean {
  return !record.revoked && new Date(record.expiresAt).getTime() > now.getTime();
}

/** Whether the code covers this project. Does not check expiry. */
export function unlocksProject(record: CodeRecord, slug: string): boolean {
  return record.projects === "all" || record.projects.includes(slug);
}
