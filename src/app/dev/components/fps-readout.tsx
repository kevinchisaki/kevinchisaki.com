"use client";

import { useEffect, useState } from "react";
import { useShaderMode } from "@/components/project-card/use-shader-mode";

type Reading = { average: number; slowest: number; pixelRatio: number };

const WINDOW_MS = 1000;

/**
 * Frame rate from requestAnimationFrame, for checking shader cost on real
 * devices. Also says whether WebGPU works, because without it the cards only
 * show posters and a perfect score means nothing.
 */
export function FpsReadout() {
  const [reading, setReading] = useState<Reading>();
  const [webgpu, setWebgpu] = useState<boolean>();
  const mode = useShaderMode();

  useEffect(() => {
    let request = 0;
    let frames = 0;
    let longest = 0;
    let previous: number | undefined;
    let windowStart = 0;

    const tick = (now: number) => {
      request = requestAnimationFrame(tick);
      if (previous === undefined) {
        previous = windowStart = now;
        return;
      }
      frames += 1;
      longest = Math.max(longest, now - previous);
      previous = now;

      const elapsed = now - windowStart;
      if (elapsed < WINDOW_MS) return;
      setReading({
        average: Math.round((frames * 1000) / elapsed),
        slowest: Math.round(1000 / longest),
        pixelRatio: window.devicePixelRatio,
      });
      frames = longest = 0;
      windowStart = now;
    };

    request = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(request);
  }, []);

  useEffect(() => {
    let current = true;
    void hasWebGpu().then((result) => {
      if (current) setWebgpu(result);
    });
    return () => {
      current = false;
    };
  }, []);

  return (
    <dl className="grid w-max grid-cols-[auto_auto] gap-x-6 gap-y-1 text-mono">
      <Row label="FPS" value={reading?.average} />
      <Row label="Slowest frame" value={reading && `${reading.slowest} fps`} />
      <Row label="Pixel ratio" value={reading?.pixelRatio} />
      <Row
        label="WebGPU"
        value={webgpu === undefined ? undefined : webgpu ? "yes" : "no, posters only"}
      />
      <Row
        label="Live shaders"
        value={mode === "all" ? "every card" : "focused card"}
      />
    </dl>
  );
}

function Row({ label, value }: { label: string; value?: string | number }) {
  return (
    <>
      <dt className="text-fg-muted">{label}</dt>
      <dd className="tabular-nums">{value ?? "…"}</dd>
    </>
  );
}

async function hasWebGpu(): Promise<boolean> {
  const { gpu } = navigator as Navigator & {
    gpu?: { requestAdapter(): Promise<object | null> };
  };
  try {
    return Boolean(await gpu?.requestAdapter());
  } catch {
    return false;
  }
}
