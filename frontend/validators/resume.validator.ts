import { z } from "zod";

const nullableText = (max: number) => z.string().trim().max(max).nullable();
const httpUrl = z.string().url().refine(
  (value) => value.startsWith("http://") || value.startsWith("https://"),
);

export const resumeExtractionSchema = z.object({
  personal: z.object({
    name: nullableText(120),
    email: z.string().trim().email().nullable(),
    phone: nullableText(50),
    location: nullableText(160),
    headline: nullableText(180),
    summary: nullableText(2000),
  }).strict(),
  skills: z.array(z.object({
    name: z.string().trim().min(1).max(80),
    category: z.string().trim().min(1).max(60),
  }).strict()).max(100),
  education: z.array(z.object({
    institution: z.string().trim().min(1).max(180),
    degree: z.string().trim().min(1).max(160),
    field: z.string().trim().min(1).max(160),
    startDate: nullableText(40),
    endDate: nullableText(40),
    description: nullableText(1600),
  }).strict()).max(30),
  experience: z.array(z.object({
    company: z.string().trim().min(1).max(180),
    position: z.string().trim().min(1).max(160),
    startDate: nullableText(40),
    endDate: nullableText(40),
    current: z.boolean(),
    description: nullableText(2400),
  }).strict()).max(50),
  projects: z.array(z.object({
    title: z.string().trim().min(1).max(160),
    description: nullableText(2400),
    technologies: z.array(z.string().trim().min(1).max(80)).max(30),
    githubUrl: httpUrl.nullable(),
    liveUrl: httpUrl.nullable(),
  }).strict()).max(50),
}).strict();
