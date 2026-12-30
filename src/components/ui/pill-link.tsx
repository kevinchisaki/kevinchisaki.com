"use client";

import { motion } from "motion/react";
import Link from "next/link";
import { PRESSED_SCALE, pressSpring } from "@/config/motion";
import { pillLinkStyles } from "./pill-link.styles";

const MotionLink = motion.create(Link);

/** Small text link in a solid pill, to another page of the site. */
export function PillLink({ href, label }: { href: string; label: string }) {
  return (
    <MotionLink
      href={href}
      whileTap={{ scale: PRESSED_SCALE }}
      transition={pressSpring}
      className={pillLinkStyles}
    >
      {label}
    </MotionLink>
  );
}
