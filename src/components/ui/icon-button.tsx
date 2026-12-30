"use client";

import { motion } from "motion/react";
import Link from "next/link";
import type { ReactNode } from "react";
import { pressSpring } from "@/config/motion";
import { type IconButtonVariant, iconButtonStyles } from "./icon-button.styles";

type SharedProps = {
  /** Names the control; its icon is decorative. */
  label: string;
  icon: ReactNode;
  variant?: IconButtonVariant;
};

const press = { whileTap: { scale: 0.92 }, transition: pressSpring };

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

/** IconButton's look on a link to another page of the site. */
export function IconLink({
  label,
  icon,
  variant = "ring",
  href,
}: SharedProps & { href: string }) {
  return (
    <MotionLink
      href={href}
      aria-label={label}
      {...press}
      className={iconButtonStyles[variant]}
    >
      {icon}
    </MotionLink>
  );
}
