import { describe, expect, it } from "vitest";
import type { CodeRecord } from "./codes.ts";
import { resolveAccess, signSession, verifySession } from "./session.ts";

const SECRET = "test-secret-that-is-at-least-32-bytes-long";
const NOW = new Date("2026-12-15T00:00:00.000Z");
const EXPIRES = new Date("2027-01-01T00:00:00.000Z");

const record: CodeRecord = {
  id: "c_test",
  company: "Acme",
  projects: "all",
  createdAt: "2026-12-01T00:00:00.000Z",
  expiresAt: EXPIRES.toISOString(),
  revoked: false,
};

/** In-memory stand-in for the Redis store. */
function fakeStore(initial: CodeRecord[]) {
  const records = new Map(initial.map((r) => [r.id, { ...r }]));
  return {
    lookup: async (id: string) => records.get(id) ?? null,
    revoke: (id: string) => {
      const r = records.get(id);
      if (r) r.revoked = true;
    },
  };
}

describe("signSession / verifySession", () => {
  it("round-trips the code id", async () => {
    const token = await signSession("c_test", EXPIRES, SECRET);
    expect(await verifySession(token, SECRET, NOW)).toBe("c_test");
  });

  it("rejects a token signed with another secret", async () => {
    const token = await signSession("c_test", EXPIRES, `${SECRET}-other`);
    expect(await verifySession(token, SECRET, NOW)).toBeNull();
  });

  it("rejects a tampered token", async () => {
    const token = await signSession("c_test", EXPIRES, SECRET);
    const [header, , signature] = token.split(".");
    const forged = Buffer.from(JSON.stringify({ sub: "c_other", exp: 9e9 })).toString("base64url");
    expect(await verifySession(`${header}.${forged}.${signature}`, SECRET, NOW)).toBeNull();
  });

  it("rejects an expired token", async () => {
    const token = await signSession("c_test", EXPIRES, SECRET);
    expect(await verifySession(token, SECRET, new Date("2027-01-02T00:00:00.000Z"))).toBeNull();
  });

  it("rejects garbage", async () => {
    expect(await verifySession("not-a-jwt", SECRET, NOW)).toBeNull();
  });

  it("refuses a short secret", async () => {
    await expect(signSession("c_test", EXPIRES, "short")).rejects.toThrow(/32 bytes/);
  });
});

describe("resolveAccess", () => {
  it("returns the code for a valid cookie", async () => {
    const store = fakeStore([record]);
    const token = await signSession(record.id, EXPIRES, SECRET);
    expect(await resolveAccess(token, SECRET, store.lookup, NOW)).toMatchObject({ id: "c_test" });
  });

  it("returns null without a cookie", async () => {
    expect(await resolveAccess(undefined, SECRET, fakeStore([record]).lookup, NOW)).toBeNull();
  });

  it("returns null when the code no longer exists", async () => {
    const token = await signSession(record.id, EXPIRES, SECRET);
    expect(await resolveAccess(token, SECRET, fakeStore([]).lookup, NOW)).toBeNull();
  });

  it("stops working immediately after revocation, even with a valid cookie", async () => {
    const store = fakeStore([record]);
    const token = await signSession(record.id, EXPIRES, SECRET);
    expect(await resolveAccess(token, SECRET, store.lookup, NOW)).not.toBeNull();
    store.revoke(record.id);
    expect(await resolveAccess(token, SECRET, store.lookup, NOW)).toBeNull();
  });

  it("returns null when the code has expired, even if the cookie has not", async () => {
    const shortLived = { ...record, expiresAt: "2026-12-10T00:00:00.000Z" };
    const token = await signSession(record.id, EXPIRES, SECRET);
    expect(await resolveAccess(token, SECRET, fakeStore([shortLived]).lookup, NOW)).toBeNull();
  });
});
