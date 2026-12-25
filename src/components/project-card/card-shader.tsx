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
import { useShaderMode } from "./use-shader-mode";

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
  const mode = useShaderMode();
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
  const run = shouldRunShader({ mode, focused, reducedMotion, nearViewport });

  return (
    <div ref={ref} aria-hidden className="absolute inset-0">
      {Shader && <LiveShader Shader={Shader} run={run} />}
    </div>
  );
}

/**
 * Fades the shader in over the poster once it has drawn a frame, and back out
 * before unmounting it, so the poster never blinks and the GPU is freed.
 */
function LiveShader({
  Shader,
  run,
}: {
  Shader: ComponentType<CardShaderProps>;
  run: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (run || !ready) return;
    let current = true;
    // Resolves at once when there is no fade, as with reduced motion.
    const fades = ref.current?.getAnimations() ?? [];
    void Promise.allSettled(fades.map((fade) => fade.finished)).then(() => {
      if (current) setReady(false);
    });
    return () => {
      current = false;
    };
  }, [run, ready]);

  if (!run && !ready) return null;

  return (
    <div
      ref={ref}
      className={`size-full transition-opacity duration-(--duration-moderate) ease-out ${run && ready ? "opacity-100" : "opacity-0"}`}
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
