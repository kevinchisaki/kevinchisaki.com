"use client";

import { useState } from "react";
import { CarouselControls } from "@/components/ui/carousel-controls";
import { PageControl } from "@/components/ui/page-control";

const COUNT = 7;

const VARIANTS = { arrows: CarouselControls, dots: PageControl };

/** The controls hold no state; move the dots to show they fire. */
export function CarouselControlsDemo({
  variant,
}: {
  variant: keyof typeof VARIANTS;
}) {
  const Controls = VARIANTS[variant];
  const [current, setCurrent] = useState(0);
  const step = (by: number) => setCurrent((current + by + COUNT) % COUNT);

  return (
    <div className="flex flex-col gap-3">
      <Controls
        count={COUNT}
        current={current}
        onPrevious={() => step(-1)}
        onNext={() => step(1)}
      />
      <p className="text-mono text-fg-muted">
        Slide {current + 1} of {COUNT}
      </p>
    </div>
  );
}
