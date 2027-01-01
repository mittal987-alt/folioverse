import { z } from "zod";
import { hasAtLeastOneDefinedField } from "./common.validator.js";

export const PORTFOLIO_THEMES = [
  "default",
  "modern-developer",
  "minimal-professional",
  "creative-developer",
  "cosmic-violet",
  "cyber-grid",
  "minimal-slate",
  "developer-workspace-3d",
] as const;

export const updatePortfolioSchema = z
  .object({
    slug: z
      .string()
      .trim()
      .toLowerCase()
      .min(3, "Slug must be at least 3 characters")
      .max(30, "Slug must be at most 30 characters")
      .regex(
        /^[a-z0-9](?:[a-z0-9_-]*[a-z0-9])?$/,
        "Slug may only contain lowercase letters, numbers, hyphens, and underscores",
      )
      .optional(),
    theme: z
      .enum(PORTFOLIO_THEMES, {
        error: `Theme must be one of: ${PORTFOLIO_THEMES.join(", ")}`,
      })
      .optional(),
    isPublished: z.boolean().optional(),
    seoTitle: z.string().trim().max(70, "SEO title must be at most 70 characters").nullable().optional(),
    seoDescription: z.string().trim().max(160, "SEO description must be at most 160 characters").nullable().optional(),
    socialImageUrl: z.string().trim().url("Social image must be a valid URL").max(2048).nullable().optional(),
    customDomain: z
      .string()
      .trim()
      .toLowerCase()
      .regex(
        /^(?=.{4,253}$)(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/,
        "Enter a valid domain such as portfolio.example.com",
      )
      .nullable()
      .optional(),
  })
  .refine(hasAtLeastOneDefinedField, {
    message: "At least one portfolio field must be provided for update",
  });

export const explorePortfoliosQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(24).default(12),
  search: z.string().trim().max(100).optional(),
});

export type UpdatePortfolioInput = z.infer<typeof updatePortfolioSchema>;
export type ExplorePortfoliosQuery = z.infer<typeof explorePortfoliosQuerySchema>;
