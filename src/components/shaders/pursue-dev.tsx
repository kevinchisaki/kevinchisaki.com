"use client";

import {
  Blob,
  ChromaticAberration,
  FilmGrain,
  Shader,
  Swirl,
} from "shaders/react";
import type { CardShaderProps } from "@/components/project-card/shader-registry";

/** Exported from the Shaders app: "pursue-dev" (4761953). */
export default function PursueDevShader(props: CardShaderProps) {
  return (
    <Shader {...props}>
      <Swirl
        blend={20}
        colorA="#0a1628"
        colorB="#4a7bb5"
        colorSpace="oklch"
        detail={2.5}
        speed={0.3}
        stops={[
          { color: "#000000", position: 0 },
          { color: "#4a7bb5", position: 1 },
        ]}
      />
      <Blob
        center={{ x: 0.5, y: 0.78 }}
        colorA="#00ffff"
        colorB="#0080ff"
        colorSpace="oklch"
        deformation={1.5}
        highlightColor="#ffffff"
        highlightIntensity={0.6}
        opacity={0.25}
        size={0.6}
        softness={3}
        speed={0.8}
        stops={[
          { color: "#00ffff", position: 0 },
          { color: "#0080ff", position: 1 },
        ]}
        visible={true}
      />
      <Blob
        center={{ x: 0.45, y: 0.79 }}
        colorA="#ff00ff"
        colorB="#ff0080"
        colorSpace="oklch"
        deformation={1.8}
        highlightColor="#ffffff"
        highlightIntensity={0.7}
        opacity={0.25}
        softness={3.5}
        speed={0.7}
        stops={[
          { color: "#ff00ff", position: 0 },
          { color: "#ff0080", position: 1 },
        ]}
        visible={true}
      />
      <ChromaticAberration
        angle={45}
        blueOffset={1.5}
        redOffset={-1.5}
        strength={0.55}
      />
      <FilmGrain strength={0.05} />
    </Shader>
  );
}
