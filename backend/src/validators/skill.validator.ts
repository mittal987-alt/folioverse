import { z } from "zod";
import { hasAtLeastOneDefinedField } from "./common.validator.js";

export const SKILL_CATEGORIES = [
  "Programming Languages",
  "Frontend",
  "Backend",
  "Databases",
  "DevOps",
  "AI/ML",
  "Tools",
] as const;

export const createSkillSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Skill name is required")
    .max(60, "Skill name must be at most 60 characters"),
  category: z.enum(SKILL_CATEGORIES, {
    error: `Category must be one of: ${SKILL_CATEGORIES.join(", ")}`,
  }),
  proficiency: z
    .number()
    .int("Proficiency must be an integer")
    .min(1, "Proficiency must be between 1 and 100")
    .max(100, "Proficiency must be between 1 and 100"),
});

export const updateSkillSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(1, "Skill name cannot be empty")
      .max(60, "Skill name must be at most 60 characters")
      .optional(),
    category: z
      .enum(SKILL_CATEGORIES, {
        error: `Category must be one of: ${SKILL_CATEGORIES.join(", ")}`,
      })
      .optional(),
    proficiency: z
      .number()
      .int("Proficiency must be an integer")
      .min(1, "Proficiency must be between 1 and 100")
      .max(100, "Proficiency must be between 1 and 100")
      .optional(),
  })
  .refine(hasAtLeastOneDefinedField, {
    message: "At least one skill field must be provided for update",
  });

export type CreateSkillInput = z.infer<typeof createSkillSchema>;
export type UpdateSkillInput = z.infer<typeof updateSkillSchema>;
