/*
 * IconButton and IconLink share one look, from the Paper Component Sheet. Kept
 * apart from the client components so /dev/components can draw static samples.
 */
const base =
  "flex shrink-0 cursor-pointer items-center justify-center rounded-full text-fg focus-visible:outline-fg";

export const iconButtonStyles = {
  // Paper draws the ring outside the box. The negative margin does the same
  // with a border, which leaves the outline free for focus.
  /** Ring around a 48px button: the carousel's arrows. */
  ring: `${base} -m-0.5 border-2 border-border bg-background p-3 hover:bg-zinc-700/50`,
  /** The same ring at 56px, as tall as PageNavToggle: page links. */
  "ring-lg": `${base} -m-0.5 border-2 border-border bg-background p-4 hover:bg-zinc-700/50`,
  /** Solid 40px disc: contact links in the footer. */
  solid: `${base} bg-zinc-700 p-2 hover:bg-zinc-600`,
} as const;

export type IconButtonVariant = keyof typeof iconButtonStyles;
