import type { ComponentType } from "react";
import { MultimediaLogo } from "@/components/logos/multimedia";
import { PursueDevLogo } from "@/components/logos/pursue-dev";
import { RecovryAILogo } from "@/components/logos/recovryai";
import { TravelersLogo } from "@/components/logos/travelers";
import { TrovLogo } from "@/components/logos/trov";
import { WinterVisionLogo } from "@/components/logos/winter-vision";

type CardVisuals = {
  Logo: ComponentType;
  /** Card edge, drawn over the artwork. */
  border: string;
  badge: string;
};

/*
 * Per-project finish from Paper. The hex values belong to one project's
 * artwork, so they stay here instead of becoming site tokens. Badge text is
 * set here too: Travelers and Trov pair light text with a dark-text badge.
 */
export const cardVisuals: Partial<Record<string, CardVisuals>> = {
  recovryai: {
    Logo: RecovryAILogo,
    border: "border-fg/50",
    badge: "bg-fg/25 text-zinc-950 outline-fg",
  },
  multimedia: {
    Logo: MultimediaLogo,
    border: "border-[#ae65ff]/75",
    badge: "bg-[#480990]/75 text-fg outline-[#ae65ff]/75",
  },
  travelers: {
    Logo: TravelersLogo,
    border: "border-fg/15",
    badge: "bg-fg/25 text-zinc-950 outline-fg",
  },
  trov: {
    Logo: TrovLogo,
    border: "border-[#000]/25",
    badge: "bg-fg/25 text-zinc-950 outline-[#16008f]/25",
  },
  "winter-vision": {
    Logo: WinterVisionLogo,
    border: "border-fg/15",
    badge: "bg-fg/10 text-fg outline-fg/75",
  },
  "pursue-dev": {
    Logo: PursueDevLogo,
    border: "border-fg/25",
    badge: "bg-fg/10 text-fg outline-fg/75",
  },
};
