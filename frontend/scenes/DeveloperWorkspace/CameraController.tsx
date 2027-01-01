"use client";

import { CameraControls } from "@react-three/drei";
import { useRef, type ComponentRef } from "react";
import { useCameraTransition } from "@/hooks/useCameraTransition";
import type { SceneCameraTarget } from "@/types/scene";
import type { ThemeSettings } from "@/types/theme-customization";

export function CameraController({
  target,
  reducedMotion,
  settings,
}: {
  target: SceneCameraTarget;
  reducedMotion: boolean;
  settings: ThemeSettings["camera"];
}) {
  const controlsRef = useRef<ComponentRef<typeof CameraControls>>(null);
  useCameraTransition(controlsRef, target, reducedMotion);

  return (
    <CameraControls
      ref={controlsRef}
      makeDefault
      minDistance={settings.minDistance}
      maxDistance={settings.maxDistance}
      minAzimuthAngle={-Math.PI / 2}
      maxAzimuthAngle={Math.PI / 2}
      minPolarAngle={settings.minPolarAngle}
      maxPolarAngle={settings.maxPolarAngle}
      smoothTime={settings.transitionDuration}
      draggingSmoothTime={0.18}
      dollySpeed={0.65}
    />
  );
}
