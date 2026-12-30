"use client";

import { motion } from "motion/react";
import Link from "next/link";
import type { ReactNode } from "react";
import { PRESSED_SCALE, pressSpring } from "@/config/motion";
import { type IconButtonVariant, iconButtonStyles } from "./icon-button.styles";

type SharedProps = {
  /** Names the control; its icon is decorative. */
  label: string;
  icon: ReactNode;
  variant?: IconButtonVariant;
};

const press = { whileTap: { scale: PRESSED_SCALE }, transition: pressSpring };

/** Round button around a single icon. */
export function IconButton({
  label,
  icon,
  variant = "ring",
  onClick,
}: SharedProps & { onClick: () => void }) {
  return (
    <motion.button
      type="button"
      aria-label={label}
      onClick={onClick}
      {...press}
      className={iconButtonStyles[variant]}
    >
      {icon}
    </motion.button>
  );
}

const MotionLink = motion.create(Link);

/** IconButton's look on a link. Links to other sites open in a new tab. */
export function IconLink({
  label,
  icon,
  variant = "ring",
  href,
}: SharedProps & { href: string }) {
  const isExternal = !href.startsWith("/");

  return (
    <MotionLink
      href={href}
      aria-label={isExternal ? `${label} (opens in a new tab)` : label}
      {...(isExternal && { target: "_blank", rel: "noopener noreferrer" })}
      {...press}
      className={iconButtonStyles[variant]}
    >
      {icon}
    </MotionLink>
  );
}
