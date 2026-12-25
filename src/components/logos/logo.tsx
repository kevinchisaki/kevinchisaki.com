import type { ComponentProps } from "react";

/**
 * Shared frame for project logos, exported from Paper at card size. They take
 * the card's text color and are decorative: the title next to them is the name.
 */
export function Logo(props: ComponentProps<"svg">) {
  return (
    <svg
      aria-hidden
      fill="currentColor"
      className="shrink-0 overflow-visible"
      {...props}
    />
  );
}
