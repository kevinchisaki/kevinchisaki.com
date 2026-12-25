"use client";

import {
  Grid,
  Satin,
  Shader,
  ZoomBlur,
} from "shaders/react";
import type { CardShaderProps } from "@/components/project-card/shader-registry";

/** Exported from the Shaders app: "RecovryAI - Card" (4751498). */
export default function RecovryAIShader(props: CardShaderProps) {
  return (
    <Shader toneMapping="neutral" {...props}>
      <Satin
        anisotropy={0.2}
        bloom={0.2}
        breeze={0.75}
        color="#eeeeee"
        fiberAngle={81}
        fill={0.69}
        foldDepth={0.8}
        foldDirection={198}
        foldWidth={0.28}
        gloss={0.85}
        highlightColor="#33b6b0"
        lightAngle={250}
        pinning={0.3}
        sheen={1}
        speed={1.81}
        weave={0.08}
      />
      <ZoomBlur dispersion={1} focus={0.6} highlights={0.75} intensity={42} />
      <Grid blendMode="softLight" opacity={0.5} />
    </Shader>
  );
}
