import type { MotionValue } from "motion/react";
import Image from "next/image";
import { ArrowDiscIcon } from "@/components/ui/icons";
import { keepPhrases } from "@/lib/keep-phrases";
import type { ProjectCardData } from "@/lib/project-meta";
import { CardLink } from "./card-link";
import { CardShader } from "./card-shader";
import { cardVisuals } from "./card-visuals";

type ProjectCardProps = {
  card: ProjectCardData;
  /** Set by the carousel. Picks the live card when the shader mode is "focused". */
  focused?: boolean;
  /** The card ignores hover and press while true, e.g. as the carousel moves. */
  paused?: MotionValue<boolean>;
};

/**
 * One project as a single link. Artwork is layered poster, live shader, then
 * content, so there is always something behind the text. It fills its parent,
 * which sets the size.
 *
 * `id` and `data-slug` are stable per project, for a future card-to-page
 * transition to hook into.
 */
export function ProjectCard({ card, focused = false, paused }: ProjectCardProps) {
  const id = `card-${card.slug}`;
  const isCraft = card.kind === "craft";

  return (
    <CardLink
      id={id}
      data-slug={card.slug}
      href={card.href}
      aria-labelledby={`${id}-title`}
      aria-describedby={`${id}-blurb`}
      face={!isCraft && <Artwork slug={card.slug} focused={focused} />}
      paused={paused}
      className={`@container ${card.theme === "dark" ? "text-zinc-950" : "text-fg"}`}
      plateClassName={`flex flex-col justify-between p-6.5 @2xs:p-8.5 ${isCraft ? "" : "shadow-card"}`}
    >
      {/* Positioned, so the content paints over the face. */}
      <div className="relative flex items-center justify-between">
        {isCraft ? (
          <ArrowDiscIcon className="size-14 text-border" />
        ) : (
          <Masthead slug={card.slug} badge={card.badge} />
        )}
      </div>
      <div className="relative flex flex-col gap-1">
        <h3 id={`${id}-title`} className="text-title">
          {card.title}
        </h3>
        <p
          id={`${id}-blurb`}
          className={`text-body text-pretty ${isCraft ? "text-fg-muted" : ""}`}
        >
          {keepPhrases(card.blurb)}
        </p>
      </div>
    </CardLink>
  );
}

function Artwork({ slug, focused }: { slug: string; focused: boolean }) {
  return (
    <>
      <Image
        src={`/cards/${slug}.webp`}
        alt=""
        fill
        sizes="(min-width: 72rem) 532px, (min-width: 48rem) 50vw, 100vw"
        className="object-cover"
      />
      <CardShader slug={slug} focused={focused} />
      <span
        aria-hidden
        className={`absolute inset-0 rounded-xl border-2 ${cardVisuals[slug]?.border ?? "border-border"}`}
      />
    </>
  );
}

function Masthead({ slug, badge }: { slug: string; badge?: string }) {
  const visuals = cardVisuals[slug];
  return (
    <>
      {visuals && <visuals.Logo />}
      {badge && (
        <p
          className={`ml-auto rounded-full px-3 py-1 text-mono outline-1 ${visuals?.badge ?? "outline-border"}`}
        >
          {badge}
        </p>
      )}
    </>
  );
}
