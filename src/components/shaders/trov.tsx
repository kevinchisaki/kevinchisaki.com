"use client";

import {
  FilmGrain,
  Shader,
  SineWave,
  Swirl,
} from "shaders/react";
import type { CardShaderProps } from "@/components/project-card/shader-registry";

/** Exported from the Shaders app: "Trov - Card" (4761942). */
export default function TrovShader(props: CardShaderProps) {
  return (
    <Shader {...props}>
      <Swirl
        colorA="#ebf6ff"
        colorB="#d3e4f0"
        detail={1.5}
        speed={0.4}
        stops={[
          { color: "#ebf6ff", position: 0 },
          { color: "#dcc7ff", position: 1 },
        ]}
      />
      <SineWave
        amplitude={0.1}
        color="#0066ff"
        frequency={0.6}
        position={{ x: 0.5, y: 1 }}
        softness={1}
        thickness={0.7}
      />
      <FilmGrain strength={0.3} />
    </Shader>
  );
}
