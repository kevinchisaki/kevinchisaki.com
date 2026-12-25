"use client";

import {
  Pixelate,
  Plasma,
  Shader,
  SineWave,
  SolidColor,
} from "shaders/react";
import type { CardShaderProps } from "@/components/project-card/shader-registry";

/** Exported from the Shaders app: "MultiMedia - Card" (4755982). */
export default function MultimediaShader(props: CardShaderProps) {
  return (
    <Shader {...props}>
      <SolidColor color="#09060f" />
      <Pixelate
        gap={{
          type: "map",
          curve: 0.35,
          source: "idmmbhthud5inxgebqc",
          channel: "alphaInverted",
          inputMax: 1,
          inputMin: 0,
          outputMax: 1,
          outputMin: 0.16,
        }}
        roundness={0.85}
        scale={55}
      >
        <Plasma
          balance={57}
          colorA="#8c00ff"
          contrast={1.6}
          density={3.3}
          intensity={1.8}
          stops={[
            { color: "#8c00ff", position: 0 },
            { color: "#000000", position: 1 },
          ]}
          warp={0.45}
        />
      </Pixelate>
      {/* Not drawn itself: it drives the pixel gap above. */}
      <SineWave
        id="idmmbhthud5inxgebqc"
        amplitude={0.1}
        angle={102}
        position={{ x: 0.8, y: 0.58 }}
        softness={0.8}
        thickness={0.7}
        visible={false}
      />
    </Shader>
  );
}
