import type { Vector3Tuple } from "three";

export type WorkspaceSection =
  | "projects"
  | "skills"
  | "education"
  | "about"
  | "experience"
  | "contact";

export interface SceneCameraTarget {
  position: Vector3Tuple;
  lookAt: Vector3Tuple;
}

export interface SceneInteractionDefinition extends SceneCameraTarget {
  id: WorkspaceSection;
  label: string;
}

export const OVERVIEW_CAMERA_TARGET: SceneCameraTarget = {
  position: [8.6, 6.2, 9.4],
  lookAt: [0, 1.4, -0.5],
};

export const SCENE_INTERACTIONS: readonly SceneInteractionDefinition[] = [
  {
    id: "projects",
    label: "My Projects",
    position: [2.4, 3.1, 4.1],
    lookAt: [0, 1.3, 0.35],
  },
  {
    id: "skills",
    label: "Skills & Tools",
    position: [-5.7, 3.4, 0.2],
    lookAt: [-4.25, 1.75, -1.75],
  },
  {
    id: "education",
    label: "Education",
    position: [4.8, 3.5, 0.5],
    lookAt: [2.7, 2.6, -4.85],
  },
  {
    id: "about",
    label: "About Me",
    position: [0.2, 2.7, 3.5],
    lookAt: [0, 1.1, 0.7],
  },
  {
    id: "experience",
    label: "Experience",
    position: [6.8, 3.7, 0.1],
    lookAt: [4.1, 2.6, -4.85],
  },
  {
    id: "contact",
    label: "Contact",
    position: [2.8, 2.8, 3.2],
    lookAt: [1.55, 1.25, 0.75],
  },
];
