"use client";

import { CameraControls } from "@react-three/drei";
import type { RefObject } from "react";
import { useEffect } from "react";
import type { SceneCameraTarget } from "@/types/scene";

type CameraControlsRef = RefObject<React.ComponentRef<typeof CameraControls> | null>;

export function useCameraTransition(
  controlsRef: CameraControlsRef,
  target: SceneCameraTarget,
  reducedMotion: boolean,
) {
  useEffect(() => {
    const controls = controlsRef.current;
    if (!controls) return;

    void controls.setLookAt(
      ...target.position,
      ...target.lookAt,
      !reducedMotion,
    );
  }, [controlsRef, reducedMotion, target]);
}
