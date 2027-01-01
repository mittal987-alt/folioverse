import { z } from "zod";
import { httpUrlSchema } from "./common.validator.js";

export const testimonialPublicSchema = z.object({
  authorName: z.string().trim().min(2).max(100),
  authorRole: z.string().trim().max(100).optional(),
  authorCompany: z.string().trim().max(100).optional(),
  message: z.string().trim().min(20).max(1200),
  avatarUrl: httpUrlSchema.optional(),
  website: z.string().max(200).optional(),
}).strict();

export const testimonialCreateSchema = z.object({
  authorName: z.string().trim().min(2).max(100),
  authorRole: z.string().trim().max(100).optional(),
  authorCompany: z.string().trim().max(100).optional(),
  message: z.string().trim().min(20).max(1200),
  avatarUrl: httpUrlSchema.optional(),
  featured: z.boolean().optional(),
}).strict();

export const testimonialUpdateSchema = z.object({
  authorName: z.string().trim().min(2).max(100).optional(),
  authorRole: z.string().trim().max(100).nullable().optional(),
  authorCompany: z.string().trim().max(100).nullable().optional(),
  message: z.string().trim().min(20).max(1200).optional(),
  avatarUrl: httpUrlSchema.nullable().optional(),
  status: z.enum(["PENDING", "APPROVED", "REJECTED"]).optional(),
  featured: z.boolean().optional(),
  sortOrder: z.number().int().min(0).max(100000).optional(),
}).strict();

export const testimonialParamsSchema = z.object({
  id: z.string().trim().min(1).max(100),
});

export const testimonialUsernameParamsSchema = z.object({
  username: z.string().trim().toLowerCase().min(3).max(30),
});

export type TestimonialPublicInput = z.infer<typeof testimonialPublicSchema>;
export type TestimonialCreateInput = z.infer<typeof testimonialCreateSchema>;
export type TestimonialUpdateInput = z.infer<typeof testimonialUpdateSchema>;
