/*
 * The ring around a hovered or focused card, from Paper: 4px wide, 8px away
 * from the card. Kept apart from CardLink so /dev/components can hold its
 * states still. The gap is filled, so nothing behind the card shows through.
 */
export const cardRingStyles =
  "absolute -inset-3 rounded-[calc(var(--radius-xl)+--spacing(3))] border-4 border-zinc-500 bg-background opacity-0 transition-opacity duration-(--duration-fast) ease-out";
