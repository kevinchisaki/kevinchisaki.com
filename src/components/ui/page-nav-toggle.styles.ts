/*
 * PageNavToggle's look, from the Paper Component Sheet. Kept apart from the
 * client component so /dev/components can draw static state samples with it.
 */
export const toggleStyles = {
  // The ring is an outline, as in Paper, so it also shows in forced colors.
  track:
    "relative flex w-max shrink-0 gap-2 rounded-full p-1 outline-2 outline-border",
  segment: {
    // `relative` keeps labels above the pill. The global :focus-visible rule
    // draws the 2px ring and 2px gap; only its color differs here.
    base: "relative flex shrink-0 items-center justify-center rounded-full text-fg focus-visible:outline-fg",
    text: "w-25.25 px-4.5 py-3 text-label",
    icon: "size-12",
  },
  hover: "hover:bg-zinc-700/50",
  /** Selected fill, shared by the pill and its pre-hydration stand-in. */
  selected: "bg-zinc-600 forced-colors:bg-[Highlight]",
  pill: "pointer-events-none absolute inset-y-1 left-0 rounded-full",
} as const;
