import { z } from "zod";
import { dateInputSchema, hasAtLeastOneDefinedField } from "./common.validator.js";

export const createExperienceSchema = z
  .object({
    company: z
      .string()
      .trim()
      .min(1, "Company is required")
      .max(150, "Company must be at most 150 characters"),
    position: z
      .string()
      .trim()
      .min(1, "Position is required")
      .max(120, "Position must be at most 120 characters"),
    description: z
      .string()
      .trim()
      .max(3000, "Description must be at most 3000 characters")
      .nullable()
      .optional(),
    startDate: dateInputSchema,
    endDate: dateInputSchema.nullable().optional(),
    current: z.boolean().default(false),
  })
  .refine((data) => !(data.current && data.endDate), {
    message: "Current experience cannot have an end date",
    path: ["endDate"],
  })
  .refine(
    (data) => !data.endDate || data.endDate.getTime() >= data.startDate.getTime(),
    {
      message: "End date must be on or after start date",
      path: ["endDate"],
    },
  );

export const updateExperienceSchema = z
  .object({
    company: z
      .string()
      .trim()
      .min(1, "Company cannot be empty")
      .max(150, "Company must be at most 150 characters")
      .optional(),
    position: z
      .string()
      .trim()
      .min(1, "Position cannot be empty")
      .max(120, "Position must be at most 120 characters")
      .optional(),
    description: z
      .string()
      .trim()
      .max(3000, "Description must be at most 3000 characters")
      .nullable()
      .optional(),
    startDate: dateInputSchema.optional(),
    endDate: dateInputSchema.nullable().optional(),
    current: z.boolean().optional(),
  })
  .refine(hasAtLeastOneDefinedField, {
    message: "At least one experience field must be provided for update",
  })
  .refine((data) => !(data.current === true && data.endDate), {
    message: "Current experience cannot have an end date",
    path: ["endDate"],
  })
  .refine(
    (data) =>
      !data.startDate ||
      !data.endDate ||
      data.endDate.getTime() >= data.startDate.getTime(),
    {
      message: "End date must be on or after start date",
      path: ["endDate"],
    },
  );

export type CreateExperienceInput = z.infer<typeof createExperienceSchema>;
export type UpdateExperienceInput = z.infer<typeof updateExperienceSchema>;
