import { z } from "zod";
import { hasAtLeastOneDefinedField, nullableHttpUrlSchema } from "./common.validator.js";

const techStackSchema = z
  .array(
    z
      .string()
      .trim()
      .min(1, "Technology name cannot be empty")
      .max(50, "Technology name must be at most 50 characters"),
  )
  .max(30, "At most 30 technologies are allowed");

export const createProjectSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Project title is required")
    .max(120, "Project title must be at most 120 characters"),
  description: z
    .string()
    .trim()
    .max(3000, "Description must be at most 3000 characters")
    .nullable()
    .optional(),
  imageUrl: nullableHttpUrlSchema.optional(),
  githubUrl: nullableHttpUrlSchema.optional(),
  liveUrl: nullableHttpUrlSchema.optional(),
  techStack: techStackSchema.default([]),
  featured: z.boolean().default(false),
});

export const updateProjectSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(1, "Project title cannot be empty")
      .max(120, "Project title must be at most 120 characters")
      .optional(),
    description: z
      .string()
      .trim()
      .max(3000, "Description must be at most 3000 characters")
      .nullable()
      .optional(),
    imageUrl: nullableHttpUrlSchema.optional(),
    githubUrl: nullableHttpUrlSchema.optional(),
    liveUrl: nullableHttpUrlSchema.optional(),
    techStack: techStackSchema.optional(),
    featured: z.boolean().optional(),
  })
  .refine(hasAtLeastOneDefinedField, {
    message: "At least one project field must be provided for update",
  });

export const listProjectsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10),
  sortBy: z.enum(["createdAt", "updatedAt", "title", "featured"]).default("createdAt"),
  sortOrder: z.enum(["asc", "desc"]).default("desc"),
  featured: z
    .enum(["true", "false"])
    .transform((value) => value === "true")
    .optional(),
  search: z.string().trim().max(100).optional(),
});

export type CreateProjectInput = z.infer<typeof createProjectSchema>;
export type UpdateProjectInput = z.infer<typeof updateProjectSchema>;
export type ListProjectsQuery = z.infer<typeof listProjectsQuerySchema>;
