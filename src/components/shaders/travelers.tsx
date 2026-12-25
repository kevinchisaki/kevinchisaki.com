"use client";

import {
  LensDistortion,
  Shader,
  SolidColor,
  Strands,
} from "shaders/react";
import type { CardShaderProps } from "@/components/project-card/shader-registry";

/** Exported from the Shaders app: "Travelers - Card" (4761736). */
export default function TravelersShader(props: CardShaderProps) {
  return (
    <Shader toneMapping="neutral" {...props}>
      <SolidColor color="#e8e8e8" />
      <Strands
        amplitude={1}
        boundingBox={{ origin: "bottom-center" }}
        colorSpeed={0.7}
        colorVariance={0.8}
        end={{ x: 1.46, y: 0.37 }}
        frequency={1}
        lineWidth={1}
        opacity={0.9}
        softness={1}
        speed={0.4}
        spread={0.5}
        start={{ x: -0.16, y: 0.93 }}
        stops={[
          { color: "#ffae00", position: 0 },
          { color: "#ff0000", position: 1 },
        ]}
      />
      <LensDistortion
        center={{ x: 0.14, y: 0.54 }}
        dispersionColor={0.75}
        dispersionShift={0.11}
        grainMixer={0.15}
        noise={0.65}
        visible={true}
      />
    </Shader>
  );
}
