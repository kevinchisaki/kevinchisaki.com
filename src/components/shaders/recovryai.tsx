"use client";

import {
  Grid,
  Satin,
  Shader,
  ZoomBlur,
} from "shaders/react";
import type { CardShaderProps } from "@/components/project-card/shader-registry";
import { HOVER_QUERY, useMediaQuery } from "@/lib/use-media-query";

/** Exported from the Shaders app: "RecovryAI - Card" (4751498). */
export default function RecovryAIShader(props: CardShaderProps) {
  const canHover = useMediaQuery(HOVER_QUERY);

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
        // Added by hand: the light swings with the mouse, from its designed angle.
        lightAngle={
          canHover
            ? { type: "mouse", axis: "x", outputMin: 250, outputMax: 280, smoothing: 0.2 }
            : 250
        }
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
