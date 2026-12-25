"use client";

import { useState } from "react";
import { CarouselControls } from "@/components/ui/carousel-controls";

/** The controls hold no state; count the steps to show they fire. */
export function CarouselControlsDemo() {
  const [step, setStep] = useState(0);

  return (
    <div className="flex flex-col gap-3">
      <CarouselControls
        onPrevious={() => setStep(step - 1)}
        onNext={() => setStep(step + 1)}
      />
      <p className="text-mono text-fg-muted">Step: {step}</p>
    </div>
  );
}
