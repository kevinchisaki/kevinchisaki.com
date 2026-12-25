"use client";

import { useSyncExternalStore } from "react";

export type ProjectView = "stack" | "grid";

const KEY = "project-view";
const listeners = new Set<() => void>();
/** Keeps the choice for this visit when storage is blocked. */
let current: ProjectView | undefined;

function readView(): ProjectView {
  if (current) return current;
  let saved: string | null = null;
  try {
    saved = window.localStorage.getItem(KEY);
  } catch {
    // Storage can be blocked entirely; start with the default.
  }
  current = saved === "grid" ? "grid" : "stack";
  return current;
}

function saveView(view: ProjectView) {
  current = view;
  try {
    window.localStorage.setItem(KEY, view);
  } catch {
    // Not remembered next time, but still switched now.
  }
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** The visitor's Stack or Grid choice. Always Stack until hydrated. */
export function useViewPreference() {
  const view = useSyncExternalStore(subscribe, readView, () => "stack" as const);
  return [view, saveView] as const;
}
