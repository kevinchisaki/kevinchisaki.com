import Image from "next/image";
import { cardRingStyles, gridRingGap } from "@/components/project-card/card-ring.styles";
import { cardPress } from "@/config/motion";

/* Hover, press and focus can't be held open for review, so force them here. */
const STATES = [
  { name: "Default", ring: "" },
  { name: "Hover", ring: "opacity-100!" },
  { name: "Hover in the grid", ring: `${gridRingGap} opacity-100!` },
  { name: "Pressed", scale: cardPress.scale, ring: "opacity-100!" },
  { name: "Focus visible", ring: "border-focus! opacity-100!" },
];

/** Every state of a project card as a static picture, to compare with Paper. */
export function CardSamples({ slug }: { slug: string }) {
  return (
    <ul className="flex flex-wrap gap-12">
      {STATES.map(({ name, scale, ring }) => (
        <li key={name} className="flex flex-col gap-6">
          <div
            aria-hidden
            style={{ scale }}
            className="relative h-98.5 w-70.5 rounded-xl shadow-card"
          >
            <span className={`${cardRingStyles} ${ring}`} />
            <Image
              src={`/cards/${slug}.webp`}
              alt=""
              fill
              sizes="282px"
              className="rounded-xl object-cover"
            />
          </div>
          <p className="text-mono text-fg-muted">{name}</p>
        </li>
      ))}
    </ul>
  );
}
