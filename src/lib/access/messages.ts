/*
 * What visitors see when a code doesn't work. Invalid, expired, revoked and
 * "not for this project" share one message so it never reveals which.
 */
export const UNLOCK_MESSAGES = {
  invalid: "That code didn't work. Check it and try again.",
  "rate-limited": "Too many attempts. Please wait a few minutes and try again.",
  unavailable: "Access codes aren't working right now. Please try again later.",
  empty: "Enter your access code.",
} as const;

export type UnlockMessageKey = keyof typeof UNLOCK_MESSAGES;

export function isUnlockMessageKey(value: unknown): value is UnlockMessageKey {
  return typeof value === "string" && Object.hasOwn(UNLOCK_MESSAGES, value);
}
