"use client";

import { Toggle } from "@base-ui/react/toggle";
import { ToggleGroup } from "@base-ui/react/toggle-group";
import { motion } from "motion/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { type ReactNode, useState } from "react";
import { toggleStyles } from "./page-nav-toggle.styles";
import { matchHref } from "./page-nav-toggle.utils";
import { useSegmentIndicator } from "./use-segment-indicator";

type TextToggleProps = {
  items: readonly { href: string; label: string }[];
  /** Names the nav landmark; must be unique on the page. */
  label?: string;
};

type IconToggleProps<Value extends string> = {
  items: readonly { value: Value; label: string; icon: ReactNode }[];
  /** Names the group, e.g. "View". */
  label: string;
  value: Value;
  onValueChange: (value: Value) => void;
};

type PageNavToggleProps<Value extends string> =
  | ({ variant: "text" } & TextToggleProps)
  | ({ variant: "icon" } & IconToggleProps<Value>);

/**
 * Pill toggle with a sliding indicator. `text` navigates between pages;
 * `icon` switches a view in place.
 */
export function PageNavToggle<Value extends string>(
  props: PageNavToggleProps<Value>,
) {
  return props.variant === "text" ? (
    <TextToggle items={props.items} label={props.label} />
  ) : (
    <IconToggle
      items={props.items}
      label={props.label}
      value={props.value}
      onValueChange={props.onValueChange}
    />
  );
}

function TextToggle({ items, label = "Primary" }: TextToggleProps) {
  const pathname = usePathname();
  const current = matchHref(
    pathname,
    items.map((item) => item.href),
  );

  // Move the pill on click instead of waiting for the route to commit. The
  // guess only holds for the page it was made on.
  const [pending, setPending] = useState<{ href: string; from: string }>();
  if (pending && pending.from !== pathname) setPending(undefined);
  const selected = pending?.from === pathname ? pending.href : current;

  const { trackRef, registerSegment, getPressProps, ...indicator } =
    useSegmentIndicator(selected);

  return (
    <nav aria-label={label}>
      <div ref={trackRef} className={toggleStyles.track}>
        <Pill {...indicator} />
        {items.map(({ href, label }) => (
          <Link
            key={href}
            ref={(node) => registerSegment(href, node)}
            href={href}
            aria-current={href === current ? "page" : undefined}
            className={segmentClass("text", href === selected, indicator)}
            {...getPressProps(href)}
            // Skipped for cmd-click and friends, which leave this page as is.
            onNavigate={() => setPending({ href, from: pathname })}
          >
            {label}
          </Link>
        ))}
      </div>
    </nav>
  );
}

function IconToggle<Value extends string>({
  items,
  label,
  value,
  onValueChange,
}: IconToggleProps<Value>) {
  const { trackRef, registerSegment, getPressProps, ...indicator } =
    useSegmentIndicator(value);

  return (
    <ToggleGroup
      ref={trackRef}
      aria-label={label}
      value={[value]}
      // Pressing the selected item clears the group; a view is always selected.
      onValueChange={([next]) => {
        if (next) onValueChange(next);
      }}
      className={toggleStyles.track}
    >
      <Pill {...indicator} />
      {items.map((item) => (
        <Toggle
          key={item.value}
          ref={(node) => registerSegment(item.value, node)}
          value={item.value}
          aria-label={item.label}
          className={segmentClass("icon", item.value === value, indicator)}
          {...getPressProps(item.value)}
        >
          {item.icon}
        </Toggle>
      ))}
    </ToggleGroup>
  );
}

type Indicator = Pick<
  ReturnType<typeof useSegmentIndicator>,
  "pillStyle" | "showPill" | "measured" | "pressing"
>;

function Pill({ showPill, pillStyle }: Indicator) {
  if (!showPill) return null;
  return (
    <motion.span
      aria-hidden
      style={pillStyle}
      className={`${toggleStyles.pill} ${toggleStyles.selected}`}
    />
  );
}

function segmentClass(
  variant: "text" | "icon",
  isSelected: boolean,
  { measured, pressing }: Indicator,
) {
  const { segment, selected, hover } = toggleStyles;
  // Buttons default to an arrow cursor; match the links in the text variant.
  const classes: string[] = ["cursor-pointer", segment.base, segment[variant]];
  if (isSelected && !measured) classes.push(selected);
  // The stretched pill already covers a pressed segment.
  if (!isSelected && !pressing) classes.push(hover);
  return classes.join(" ");
}
