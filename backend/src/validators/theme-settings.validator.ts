import { z } from "zod";

export const DEVELOPER_WORKSPACE_THEME_ID = "developer-workspace-3d" as const;

const hexColorSchema = z.string().regex(/^#[0-9a-fA-F]{6}$/);
const positionSchema = z.tuple([
  z.number().min(-1).max(1),
  z.number().min(-0.75).max(0.75),
  z.number().min(-1).max(1),
]);
const rotationSchema = z.tuple([
  z.number().min(-0.5).max(0.5),
  z.number().min(-0.5).max(0.5),
  z.number().min(-0.5).max(0.5),
]);

const workspaceObjectSchema = z.object({
  visible: z.boolean(),
  position: positionSchema,
  rotation: rotationSchema,
  scale: z.number().min(0.75).max(1.25),
  color: hexColorSchema,
}).strict();

export const themeSettingsSchema = z.object({
  themeId: z.literal(DEVELOPER_WORKSPACE_THEME_ID),
  environment: z.object({
    preset: z.enum([
      "cozy-workspace",
      "modern-studio",
      "neon-developer-room",
      "minimal-white-studio",
    ]),
    backgroundColor: hexColorSchema,
    wallColor: hexColorSchema,
    floorColor: hexColorSchema,
    floorMaterial: z.enum(["wood", "stone", "concrete"]),
    brightness: z.number().min(0.3).max(1.6),
  }).strict(),
  lighting: z.object({
    mode: z.enum(["day", "night", "sunset"]),
    ambientIntensity: z.number().min(0).max(2),
    directionalIntensity: z.number().min(0).max(2),
    accentIntensity: z.number().min(0).max(2),
    shadowQuality: z.enum(["low", "medium", "high"]),
  }).strict(),
  colors: z.object({
    primary: hexColorSchema,
    secondary: hexColorSchema,
    accent: hexColorSchema,
    environment: hexColorSchema,
    objectHighlight: hexColorSchema,
  }).strict(),
  objects: z.object({
    desk: workspaceObjectSchema,
    laptop: workspaceObjectSchema,
    monitor: workspaceObjectSchema,
    bookshelf: workspaceObjectSchema,
    plants: workspaceObjectSchema,
    decorations: workspaceObjectSchema,
    wallFrames: workspaceObjectSchema,
  }).strict(),
  animations: z.object({
    floatingObjects: z.boolean(),
    rotatingDecorations: z.boolean(),
    hoverEffects: z.boolean(),
    ambientIntensity: z.number().min(0).max(1),
    reducedMotion: z.boolean(),
  }).strict(),
  camera: z.object({
    defaultPosition: z.tuple([
      z.number().min(4).max(11),
      z.number().min(3).max(9),
      z.number().min(4).max(12),
    ]),
    lookAt: z.tuple([
      z.number().min(-3).max(3),
      z.number().min(0).max(3),
      z.number().min(-3).max(3),
    ]),
    fieldOfView: z.number().min(25).max(65),
    transitionDuration: z.number().min(0.1).max(2),
    minDistance: z.number().min(2.4).max(5),
    maxDistance: z.number().min(6).max(14),
    minPolarAngle: z.number().min(0.35).max(1.2),
    maxPolarAngle: z.number().min(1.25).max(1.57),
  }).strict(),
}).strict().superRefine((settings, context) => {
  if (settings.camera.minDistance >= settings.camera.maxDistance) {
    context.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["camera", "maxDistance"],
      message: "Maximum camera distance must exceed minimum distance",
    });
  }
  if (settings.camera.minPolarAngle >= settings.camera.maxPolarAngle) {
    context.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["camera", "maxPolarAngle"],
      message: "Maximum orbit angle must exceed minimum orbit angle",
    });
  }
});

export type ThemeSettingsInput = z.infer<typeof themeSettingsSchema>;
