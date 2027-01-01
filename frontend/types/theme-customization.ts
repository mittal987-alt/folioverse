export type DeveloperWorkspaceThemeId = "developer-workspace-3d";
export type ThemeObjectId =
  | "desk"
  | "laptop"
  | "monitor"
  | "bookshelf"
  | "plants"
  | "decorations"
  | "wallFrames";

export interface WorkspaceObjectSettings {
  visible: boolean;
  position: [number, number, number];
  rotation: [number, number, number];
  scale: number;
  color: string;
}

export interface ThemeSettings {
  themeId: DeveloperWorkspaceThemeId;
  environment: {
    preset:
      | "cozy-workspace"
      | "modern-studio"
      | "neon-developer-room"
      | "minimal-white-studio";
    backgroundColor: string;
    wallColor: string;
    floorColor: string;
    floorMaterial: "wood" | "stone" | "concrete";
    brightness: number;
  };
  lighting: {
    mode: "day" | "night" | "sunset";
    ambientIntensity: number;
    directionalIntensity: number;
    accentIntensity: number;
    shadowQuality: "low" | "medium" | "high";
  };
  colors: {
    primary: string;
    secondary: string;
    accent: string;
    environment: string;
    objectHighlight: string;
  };
  objects: Record<ThemeObjectId, WorkspaceObjectSettings>;
  animations: {
    floatingObjects: boolean;
    rotatingDecorations: boolean;
    hoverEffects: boolean;
    ambientIntensity: number;
    reducedMotion: boolean;
  };
  camera: {
    defaultPosition: [number, number, number];
    lookAt: [number, number, number];
    fieldOfView: number;
    transitionDuration: number;
    minDistance: number;
    maxDistance: number;
    minPolarAngle: number;
    maxPolarAngle: number;
  };
}

export interface ThemeSettingsSnapshot {
  draft: ThemeSettings;
  published: ThemeSettings | null;
  publishedAt: string | null;
  updatedAt: string | null;
}

export interface ThemeCatalogEntry {
  id: string;
  name: string;
  description: string;
  category: string;
  status: "available" | "coming-soon";
  previewImage: string;
}
