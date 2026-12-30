import { motion, type MotionValue } from "motion/react";

/**
 * Fades the carousel into the page at both sides of the window. The outer cards
 * and their shadows hang below the section, so the fades do too. Phones show a
 * deck that stays clear of the edges, and need none.
 */
export function EdgeFades({ opacity }: { opacity: MotionValue<number> }) {
  return (
    <motion.div
      aria-hidden
      style={{ opacity }}
      className="pointer-events-none absolute inset-x-0 top-0 -bottom-32 flex justify-between max-md:hidden"
    >
      <div className="w-1/8 bg-linear-to-r from-background to-transparent" />
      <div className="w-1/8 bg-linear-to-l from-background to-transparent" />
    </motion.div>
  );
}
