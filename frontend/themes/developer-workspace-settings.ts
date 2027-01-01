import type { ThemeSettings } from "@/types/theme-customization";

export const DEFAULT_THEME_SETTINGS: ThemeSettings = {
  themeId: "developer-workspace-3d",
  environment: {
    preset: "cozy-workspace",
    backgroundColor: "#111528",
    wallColor: "#343044",
    floorColor: "#302b38",
    floorMaterial: "wood",
    brightness: 1,
  },
  lighting: {
    mode: "day",
    ambientIntensity: 0.9,
    directionalIntensity: 1.2,
    accentIntensity: 1,
    shadowQuality: "medium",
  },
  colors: {
    primary: "#8B5CF6",
    secondary: "#2563EB",
    accent: "#A78BFA",
    environment: "#111528",
    objectHighlight: "#C4B5FD",
  },
  objects: {
    desk: { visible: true, position: [0, 0, 0], rotation: [0, 0, 0], scale: 1, color: "#704b35" },
    laptop: { visible: true, position: [0, 0, 0], rotation: [0, 0, 0], scale: 1, color: "#343b4b" },
    monitor: { visible: true, position: [0, 0, 0], rotation: [0, 0, 0], scale: 1, color: "#252b38" },
    bookshelf: { visible: true, position: [0, 0, 0], rotation: [0, 0, 0], scale: 1, color: "#49372e" },
    plants: { visible: true, position: [0, 0, 0], rotation: [0, 0, 0], scale: 1, color: "#39775a" },
    decorations: { visible: true, position: [0, 0, 0], rotation: [0, 0, 0], scale: 1, color: "#b06d52" },
    wallFrames: { visible: true, position: [0, 0, 0], rotation: [0, 0, 0], scale: 1, color: "#4b4664" },
  },
  animations: {
    floatingObjects: true,
    rotatingDecorations: true,
    hoverEffects: true,
    ambientIntensity: 0.5,
    reducedMotion: false,
  },
  camera: {
    defaultPosition: [8.6, 6.2, 9.4],
    lookAt: [0, 1, 0],
    fieldOfView: 38,
    transitionDuration: 0.9,
    minDistance: 3,
    maxDistance: 12,
    minPolarAngle: 0.42,
    maxPolarAngle: 1.48,
  },
};

export const ENVIRONMENT_PRESETS = [
  {
    id: "cozy-workspace",
    name: "Cozy Workspace",
    environment: DEFAULT_THEME_SETTINGS.environment,
  },
  {
    id: "modern-studio",
    name: "Modern Studio",
    environment: {
      preset: "modern-studio" as const,
      backgroundColor: "#1d2735",
      wallColor: "#667080",
      floorColor: "#444b56",
      floorMaterial: "concrete" as const,
      brightness: 1.1,
    },
  },
  {
    id: "neon-developer-room",
    name: "Neon Developer Room",
    environment: {
      preset: "neon-developer-room" as const,
      backgroundColor: "#09091c",
      wallColor: "#201e3c",
      floorColor: "#17172b",
      floorMaterial: "stone" as const,
      brightness: 0.9,
    },
  },
  {
    id: "minimal-white-studio",
    name: "Minimal White Studio",
    environment: {
      preset: "minimal-white-studio" as const,
      backgroundColor: "#dce4ef",
      wallColor: "#e9edf3",
      floorColor: "#adb8c8",
      floorMaterial: "concrete" as const,
      brightness: 1.3,
    },
  },
] as const;

export const COLOR_PALETTES = [
  { name: "Purple Neon", colors: { primary: "#8B5CF6", secondary: "#2563EB", accent: "#A78BFA", environment: "#111528", objectHighlight: "#C4B5FD" } },
  { name: "Blue Cyber", colors: { primary: "#0EA5E9", secondary: "#2563EB", accent: "#67E8F9", environment: "#0C1A2C", objectHighlight: "#7DD3FC" } },
  { name: "Warm Minimal", colors: { primary: "#B45309", secondary: "#9A6B4F", accent: "#E7A879", environment: "#2B221D", objectHighlight: "#F2C6A0" } },
  { name: "Green Tech", colors: { primary: "#16A34A", secondary: "#0F766E", accent: "#4ADE80", environment: "#10241D", objectHighlight: "#86EFAC" } },
  { name: "Monochrome", colors: { primary: "#94A3B8", secondary: "#64748B", accent: "#E2E8F0", environment: "#17191D", objectHighlight: "#F8FAFC" } },
] as const;
