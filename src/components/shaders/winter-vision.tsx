"use client";

import {
  AngularBlur,
  FilmGrain,
  Godrays,
  LinearGradient,
  Shader,
} from "shaders/react";
import type { CardShaderProps } from "@/components/project-card/shader-registry";

/** Exported from the Shaders app: "Winter Vision - Card" (4761955). */
export default function WinterVisionShader(props: CardShaderProps) {
  return (
    <Shader toneMapping="cineon" {...props}>
      <Godrays
        backgroundColor="#000000"
        center={{ x: 1.16, y: 1.08 }}
        density={0.5}
        intensity={0}
        rayColor="#ffffff"
        spotty={0.5}
      />
      <AngularBlur
        center={{
          type: "mouse-position",
          reach: 0.2,
          originX: 1.1409,
          originY: 0.9556,
          smoothing: 0.2,
        }}
        dispersion={1}
        intensity={50}
        jitter={1}
      />
      <FilmGrain strength={0.05} />
      <LinearGradient
        end={{ x: 0.29, y: 0.18 }}
        start={{ x: 1, y: 1 }}
        stops={[
          { color: "#00000000", position: 0 },
          { color: "#000000", position: 1 },
        ]}
      />
    </Shader>
  );
}
