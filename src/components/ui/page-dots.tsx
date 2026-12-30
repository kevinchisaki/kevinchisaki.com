/**
 * Shows which slide a carousel rests on. Decorative: the carousel announces
 * its focused slide, and the arrows next to the dots move it.
 */
export function PageDots({ count, current }: { count: number; current: number }) {
  return (
    <div aria-hidden className="flex items-center gap-1.5">
      {Array.from({ length: count }, (_, index) => (
        <span
          key={index}
          className={`h-2 rounded-full transition-[width,background-color] duration-(--duration-base) ease-out ${
            index === current
              ? "w-6 bg-fg forced-colors:bg-[Highlight]"
              : "w-2 bg-zinc-600 forced-colors:bg-[CanvasText]"
          }`}
        />
      ))}
    </div>
  );
}
