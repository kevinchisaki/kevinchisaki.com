/*
 * The ring around a hovered or focused card, from Paper: 4px wide, 8px away
 * from the card. Whatever lays the cards out can set `--card-ring-gap` to move
 * it closer, as the grid does. Kept apart from CardLink so /dev/components can
 * hold its states still. The gap is filled, so nothing behind the card shows through.
 */
export const cardRingStyles =
  "[--ring-outset:calc(var(--card-ring-gap,--spacing(2))+--spacing(1))] absolute -inset-(--ring-outset) rounded-[calc(var(--radius-xl)+var(--ring-outset))] border-4 border-zinc-500 bg-background opacity-0 transition-opacity duration-(--duration-fast) ease-out";

/** The grid's 6px gap centers the ring in the 16px between two cards. */
export const gridRingGap = "[--card-ring-gap:--spacing(1.5)]";
