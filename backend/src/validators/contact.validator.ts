import { z } from "zod";

export const contactMessageSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email().max(255),
  subject: z.string().trim().max(150).optional(),
  message: z.string().trim().min(20).max(4000),
  website: z.string().max(200).optional(),
}).strict();

export const inboxQuerySchema = z.object({
  status: z.enum(["ALL", "NEW", "READ", "ARCHIVED"]).default("ALL"),
  cursor: z.string().trim().min(1).max(100).optional(),
  limit: z.coerce.number().int().min(1).max(50).default(25),
}).strict();

export const updateContactMessageSchema = z.object({
  status: z.enum(["NEW", "READ", "ARCHIVED"]),
}).strict();

export const contactMessageParamsSchema = z.object({
  id: z.string().trim().min(1).max(100),
});

export const contactUsernameParamsSchema = z.object({
  username: z.string().trim().toLowerCase().min(3).max(30),
});

export type ContactMessageInput = z.infer<typeof contactMessageSchema>;
export type InboxQuery = z.infer<typeof inboxQuerySchema>;
export type ContactMessageStatusInput = z.infer<typeof updateContactMessageSchema>;
