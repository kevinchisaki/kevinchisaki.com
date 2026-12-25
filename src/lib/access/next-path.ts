/*
 * Where /unlock may send people afterwards. Only a work page or
 * the home page, so a crafted link can't redirect visitors off this site.
 */
const WORK_PATH = /^\/work\/[a-z0-9]+(?:-[a-z0-9]+)*$/;

export const DEFAULT_NEXT = "/";

export function safeNextPath(next: string | null | undefined): string {
  return next && WORK_PATH.test(next) ? next : DEFAULT_NEXT;
}

/** The project slug in a safe next path, if there is one. */
export function slugFromNextPath(next: string): string | null {
  return next === DEFAULT_NEXT ? null : next.slice("/work/".length);
}
