import { NextResponse, type NextRequest } from "next/server";
import { ACCESS_COOKIE, accessCookieOptions, redeemCode } from "@/lib/access/access";
import { safeNextPath } from "@/lib/access/next-path";

/**
 * Resume links: /unlock?key=<code>&next=/work/<slug>
 *
 * Valid code → sets the access cookie and redirects to `next` without the
 * key. Otherwise → redirects to `next` with ?unlock=<reason> so the front
 * door can explain. Either way the key never stays in the address bar.
 */
export async function GET(request: NextRequest) {
  const key = request.nextUrl.searchParams.get("key") ?? "";
  const next = safeNextPath(request.nextUrl.searchParams.get("next"));
  const destination = new URL(next, request.nextUrl.origin);

  const result = await redeemCode(key);
  if (!result.ok) destination.searchParams.set("unlock", result.reason);

  // 303 so the browser follows with a plain GET.
  const response = NextResponse.redirect(destination, 303);
  if (result.ok) {
    response.cookies.set(ACCESS_COOKIE, result.token, accessCookieOptions(result.expires));
  }
  response.headers.set("Cache-Control", "no-store");
  response.headers.set("Referrer-Policy", "same-origin");
  response.headers.set("X-Robots-Tag", "noindex");
  return response;
}
