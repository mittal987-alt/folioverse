"use client";

import { useCallback, useMemo, useState } from "react";
import {
  OVERVIEW_CAMERA_TARGET,
  SCENE_INTERACTIONS,
  type SceneCameraTarget,
  type WorkspaceSection,
} from "@/types/scene";

export function useSceneInteraction(overviewTarget: SceneCameraTarget = OVERVIEW_CAMERA_TARGET) {
  const [selectedSection, setSelectedSection] = useState<WorkspaceSection | null>(
    null,
  );

  const selectSection = useCallback((section: WorkspaceSection) => {
    setSelectedSection(section);
  }, []);

  const returnToOverview = useCallback(() => {
    setSelectedSection(null);
  }, []);

  const cameraTarget = useMemo<SceneCameraTarget>(
    () =>
      SCENE_INTERACTIONS.find(({ id }) => id === selectedSection) ??
      overviewTarget,
    [overviewTarget, selectedSection],
  );

  return {
    selectedSection,
    selectSection,
    returnToOverview,
    cameraTarget,
  };
}
