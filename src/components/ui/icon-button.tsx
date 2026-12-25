"use client";

import { motion } from "motion/react";
import type { ReactNode } from "react";
import { pressSpring } from "@/config/motion";

type IconButtonProps = {
  /** Names the button; its icon is decorative. */
  label: string;
  icon: ReactNode;
  onClick: () => void;
};

/** Round button around a single icon. */
export function IconButton({ label, icon, onClick }: IconButtonProps) {
  return (
    <motion.button
      type="button"
      aria-label={label}
      onClick={onClick}
      whileTap={{ scale: 0.92 }}
      transition={pressSpring}
      className="flex cursor-pointer items-center justify-center rounded-full border-2 border-border bg-background p-3 text-fg hover:bg-zinc-700/50 focus-visible:outline-fg"
    >
      {icon}
    </motion.button>
  );
}
