import { z } from "zod";
import { dateInputSchema, hasAtLeastOneDefinedField } from "./common.validator.js";

export const createEducationSchema = z
  .object({
    institution: z
      .string()
      .trim()
      .min(1, "Institution is required")
      .max(150, "Institution must be at most 150 characters"),
    degree: z
      .string()
      .trim()
      .min(1, "Degree is required")
      .max(120, "Degree must be at most 120 characters"),
    field: z
      .string()
      .trim()
      .min(1, "Field of study is required")
      .max(120, "Field of study must be at most 120 characters"),
    startDate: dateInputSchema,
    endDate: dateInputSchema.nullable().optional(),
    description: z
      .string()
      .trim()
      .max(2000, "Description must be at most 2000 characters")
      .nullable()
      .optional(),
  })
  .refine(
    (data) => !data.endDate || data.endDate.getTime() >= data.startDate.getTime(),
    {
      message: "End date must be on or after start date",
      path: ["endDate"],
    },
  );

export const updateEducationSchema = z
  .object({
    institution: z
      .string()
      .trim()
      .min(1, "Institution cannot be empty")
      .max(150, "Institution must be at most 150 characters")
      .optional(),
    degree: z
      .string()
      .trim()
      .min(1, "Degree cannot be empty")
      .max(120, "Degree must be at most 120 characters")
      .optional(),
    field: z
      .string()
      .trim()
      .min(1, "Field of study cannot be empty")
      .max(120, "Field of study must be at most 120 characters")
      .optional(),
    startDate: dateInputSchema.optional(),
    endDate: dateInputSchema.nullable().optional(),
    description: z
      .string()
      .trim()
      .max(2000, "Description must be at most 2000 characters")
      .nullable()
      .optional(),
  })
  .refine(hasAtLeastOneDefinedField, {
    message: "At least one education field must be provided for update",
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

export type CreateEducationInput = z.infer<typeof createEducationSchema>;
export type UpdateEducationInput = z.infer<typeof updateEducationSchema>;
