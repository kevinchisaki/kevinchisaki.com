"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { ACCESS_COOKIE, accessCookieOptions, redeemCode } from "@/lib/access/access";
import { unlocksProject } from "@/lib/access/codes";
import { UNLOCK_MESSAGES } from "@/lib/access/messages";
import { getSlugs } from "@/lib/content";

export type UnlockState = { errors?: { code?: string } };

/** "Have a code?" form on a gated project's front door. */
export async function unlockProject(
  _previous: UnlockState,
  formData: FormData,
): Promise<UnlockState> {
  const slug = String(formData.get("slug") ?? "");
  const code = String(formData.get("code") ?? "");

  if (!(await getSlugs("work")).includes(slug)) {
    return { errors: { code: UNLOCK_MESSAGES.invalid } };
  }
  if (!code.trim()) return { errors: { code: UNLOCK_MESSAGES.empty } };

  const result = await redeemCode(code);
  if (!result.ok) return { errors: { code: UNLOCK_MESSAGES[result.reason] } };
  // A real code for a different project gets the same generic message.
  if (!unlocksProject(result.record, slug)) {
    return { errors: { code: UNLOCK_MESSAGES.invalid } };
  }

  (await cookies()).set(ACCESS_COOKIE, result.token, accessCookieOptions(result.expires));
  redirect(`/work/${slug}`);
}
