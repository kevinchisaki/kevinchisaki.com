import type { ReactNode } from "react";
import {
  type IconButtonVariant,
  iconButtonStyles,
} from "@/components/ui/icon-button.styles";

/* Hover, press and focus can't be held open for review, so force them here. */
const FOCUS = "outline-2 outline-offset-2 outline-fg";
const PRESSED = "scale-92";
const HOVER: Record<IconButtonVariant, string> = {
  ring: "bg-zinc-700/50!",
  "ring-lg": "bg-zinc-700/50!",
  solid: "bg-zinc-600!",
};

/** Every state of an icon button variant. */
export function IconButtonSamples({
  variant,
  icon,
}: {
  variant: IconButtonVariant;
  icon: ReactNode;
}) {
  return (
    <ControlSamples className={iconButtonStyles[variant]} hover={HOVER[variant]}>
      {icon}
    </ControlSamples>
  );
}

/** Every state of a control as a static picture, to compare with Paper. */
export function ControlSamples({
  className,
  hover,
  children,
}: {
  className: string;
  /** Classes that force the hover look. */
  hover: string;
  children: ReactNode;
}) {
  const states = [
    { name: "Default", forced: "" },
    { name: "Hover", forced: hover },
    { name: "Pressed", forced: PRESSED },
    { name: "Focus visible", forced: FOCUS },
  ];

  return (
    <ul className="flex flex-wrap gap-12">
      {states.map(({ name, forced }) => (
        <li key={name} className="flex flex-col items-start gap-3">
          <span aria-hidden className={`${className} ${forced}`}>
            {children}
          </span>
          <p className="text-mono text-fg-muted">{name}</p>
        </li>
      ))}
    </ul>
  );
}
