import "server-only";

import { Ratelimit } from "@upstash/ratelimit";
import { io } from "next/cache";
import { cookies, headers } from "next/headers";
import { cache } from "react";
import { hashCode, isActive, unlocksProject, type CodeRecord } from "./codes.ts";
import { resolveAccess, signSession } from "./session.ts";
import { createCodeStore, redisFromEnv } from "./store.ts";

/*
 * Server-side access checks for gated case studies. Every gated render calls
 * getAccess() / canView() itself: this is the real check, never proxy.ts.
 */

export const ACCESS_COOKIE = "kc_access";

/** Attempts allowed per IP in the window, across the link and the form. */
const ATTEMPTS = 10;
const WINDOW = "15 m";

type Backend = {
  store: ReturnType<typeof createCodeStore>;
  limiter: Ratelimit;
  secret: string;
};

/**
 * Redis + cookie secret, or null when either isn't configured. Missing config
 * means "nobody has access", never an error page for visitors.
 */
const getBackend = cache((): Backend | null => {
  const redis = redisFromEnv();
  const secret = process.env.ACCESS_COOKIE_SECRET;
  const secretOk = !!secret && new TextEncoder().encode(secret).byteLength >= 32;
  if (!redis || !secretOk) {
    console.error(
      "[access] Gated access is off: set ACCESS_COOKIE_SECRET (32+ bytes) and the Upstash Redis env vars (see .env.example).",
    );
    return null;
  }
  return {
    store: createCodeStore(redis),
    limiter: new Ratelimit({
      redis,
      limiter: Ratelimit.slidingWindow(ATTEMPTS, WINDOW),
      prefix: "access:ratelimit",
    }),
    secret,
  };
});

/**
 * The active code behind this request's cookie, or null. Re-checks the code
 * in Redis every request, so a revoked or expired code stops working at once.
 * Cached per request.
 */
export const getAccess = cache(async (): Promise<CodeRecord | null> => {
  const token = (await cookies()).get(ACCESS_COOKIE)?.value;
  if (!token) return null;
  const backend = getBackend();
  if (!backend) return null;
  // Expiry compares against the current time, which must be request time.
  await io();
  try {
    return await resolveAccess(token, backend.secret, (id) => backend.store.getById(id));
  } catch (error) {
    // A Redis outage locks gated bodies instead of breaking the page.
    console.error("[access] Could not check access", error);
    return null;
  }
});

/** Whether this request may see the gated body of a project. */
export async function canView(slug: string): Promise<boolean> {
  const access = await getAccess();
  return access !== null && unlocksProject(access, slug);
}

export type RedeemResult =
  | { ok: true; record: CodeRecord; token: string; expires: Date }
  | { ok: false; reason: "invalid" | "rate-limited" | "unavailable" };

/**
 * Checks a typed or linked code. Invalid, expired and revoked codes all
 * return the same "invalid" so the response never says which. The caller
 * sets the cookie (Route Handlers and Server Actions set it differently).
 */
export async function redeemCode(input: string): Promise<RedeemResult> {
  const backend = getBackend();
  if (!backend) return { ok: false, reason: "unavailable" };

  try {
    const { success } = await backend.limiter.limit(await clientIp());
    if (!success) return { ok: false, reason: "rate-limited" };

    const record = input ? await backend.store.getByHash(hashCode(input)) : null;
    if (!record || !isActive(record)) return { ok: false, reason: "invalid" };

    const expires = new Date(record.expiresAt);
    const token = await signSession(record.id, expires, backend.secret);
    return { ok: true, record, token, expires };
  } catch (error) {
    console.error("[access] Could not check code", error);
    return { ok: false, reason: "unavailable" };
  }
}

/** Cookie settings for the access token: expires with the code. */
export function accessCookieOptions(expires: Date) {
  return {
    httpOnly: true,
    // Browsers accept secure cookies on http://localhost except Safari,
    // so only development relaxes this.
    secure: process.env.NODE_ENV !== "development",
    sameSite: "lax" as const,
    path: "/",
    expires,
  };
}

/** Logs a view (deduped per code, project and day). Never throws. */
export async function logView(record: CodeRecord, slug: string): Promise<void> {
  try {
    await getBackend()?.store.recordView(record, slug);
  } catch (error) {
    console.error("[access] Failed to log view", error);
  }
}

async function clientIp(): Promise<string> {
  const h = await headers();
  return h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "unknown";
}
