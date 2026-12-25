"use client";

import { useState } from "react";
import { GridIcon, StackIcon } from "@/components/ui/icons";
import { PageNavToggle } from "@/components/ui/page-nav-toggle";

const VIEWS = [
  { value: "stack", label: "Stack view", icon: <StackIcon /> },
  { value: "grid", label: "Grid view", icon: <GridIcon /> },
] as const;

type View = (typeof VIEWS)[number]["value"];

/** The icon variant needs an owner for its value; this is a minimal one. */
export function ViewSwitchDemo() {
  const [view, setView] = useState<View>("stack");

  return (
    <div className="flex flex-col gap-3">
      <PageNavToggle
        variant="icon"
        label="View"
        items={VIEWS}
        value={view}
        onValueChange={setView}
      />
      <p className="text-mono text-fg-muted">Selected: {view}</p>
    </div>
  );
}
