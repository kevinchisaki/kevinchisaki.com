"use client";

import {
  type ComponentType,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { shaderConfig } from "@/config/shaders";
import {
  onReducedMotionChange,
  prefersReducedMotion,
} from "@/lib/reduced-motion";
import { type CardShaderProps, cardShaders } from "./shader-registry";
import { shouldRunShader } from "./should-run-shader";

/** Start loading a little before the card scrolls into view. */
const PRELOAD_MARGIN = "200px";

/**
 * The live layer over a card's poster. Renders nothing until the shader may
 * run, so reduced-motion visitors never download it. Once mounted, the shaders
 * library pauses itself whenever its canvas is off-screen.
 */
export function CardShader({
  slug,
  focused,
}: {
  slug: string;
  focused: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [nearViewport, setNearViewport] = useState(false);
  const reducedMotion = useSyncExternalStore(
    onReducedMotionChange,
    prefersReducedMotion,
    () => true,
  );

  useEffect(() => {
    if (!ref.current) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setNearViewport(true);
        observer.disconnect();
      },
      { rootMargin: PRELOAD_MARGIN },
    );
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  const Shader = cardShaders[slug];
  const run = shouldRunShader({
    mode: shaderConfig.mode,
    focused,
    reducedMotion,
    nearViewport,
  });

  return (
    <div ref={ref} aria-hidden className="absolute inset-0">
      {Shader && run && <LiveShader Shader={Shader} />}
    </div>
  );
}

/** Stays transparent until the first frame, so the poster never blinks out. */
function LiveShader({ Shader }: { Shader: ComponentType<CardShaderProps> }) {
  const [ready, setReady] = useState(false);

  return (
    <div
      className={`size-full transition-opacity duration-(--duration-slow) ease-out ${ready ? "opacity-100" : "opacity-0"}`}
    >
      <Shader
        className="size-full"
        onReady={() => setReady(true)}
        maxPixelRatio={shaderConfig.maxPixelRatio ?? undefined}
        disableTelemetry
      />
    </div>
  );
}
