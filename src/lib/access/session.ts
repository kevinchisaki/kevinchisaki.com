import { jwtVerify, SignJWT } from "jose";
import { isActive, type CodeRecord } from "./codes.ts";

/*
 * The access cookie: an HS256 JWT whose subject is the code id and which
 * expires with the code. The cookie alone is never trusted — resolveAccess()
 * also re-reads the code, so revoking it takes effect on the next request.
 */

const ALGORITHM = "HS256";
const MIN_SECRET_BYTES = 32;

function keyFrom(secret: string): Uint8Array {
  const key = new TextEncoder().encode(secret);
  if (key.byteLength < MIN_SECRET_BYTES) {
    throw new Error(
      `ACCESS_COOKIE_SECRET must be at least ${MIN_SECRET_BYTES} bytes.`,
    );
  }
  return key;
}

export async function signSession(
  codeId: string,
  expiresAt: Date,
  secret: string,
): Promise<string> {
  return new SignJWT({})
    .setProtectedHeader({ alg: ALGORITHM })
    .setSubject(codeId)
    .setIssuedAt()
    .setExpirationTime(Math.floor(expiresAt.getTime() / 1000))
    .sign(keyFrom(secret));
}

/** The code id inside a valid, unexpired token; null for anything else. */
export async function verifySession(
  token: string,
  secret: string,
  now: Date = new Date(),
): Promise<string | null> {
  try {
    const { payload } = await jwtVerify(token, keyFrom(secret), {
      algorithms: [ALGORITHM],
      currentDate: now,
    });
    return typeof payload.sub === "string" ? payload.sub : null;
  } catch {
    return null;
  }
}

/** Looks a code up by id. Implemented by the Redis store and by test fakes. */
export type CodeLookup = (id: string) => Promise<CodeRecord | null>;

/**
 * The code behind a cookie, if the token is valid AND the code is still
 * active (not revoked, not expired). Otherwise null.
 */
export async function resolveAccess(
  token: string | undefined,
  secret: string,
  lookup: CodeLookup,
  now: Date = new Date(),
): Promise<CodeRecord | null> {
  if (!token) return null;
  const codeId = await verifySession(token, secret, now);
  if (!codeId) return null;
  const record = await lookup(codeId);
  return record && isActive(record, now) ? record : null;
}
