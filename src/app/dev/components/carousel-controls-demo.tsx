"use client";

import { useState } from "react";
import { CarouselControls } from "@/components/ui/carousel-controls";

const COUNT = 7;

/** The controls hold no state; move the dots to show they fire. */
export function CarouselControlsDemo() {
  const [current, setCurrent] = useState(0);
  const step = (by: number) => setCurrent((current + by + COUNT) % COUNT);

  return (
    <div className="flex flex-col gap-3">
      <CarouselControls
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
