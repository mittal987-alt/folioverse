import { z } from "zod";
import { httpUrlSchema } from "../../validators/common.validator.js";

const textField = (max: number, min = 1) =>
  z.string().trim().min(min).max(max);

export const resumeExtractionSchema = z.object({
  personal: z.object({
    name: z.string().trim().max(120).nullable(),
    email: z.string().trim().email().nullable(),
    phone: z.string().trim().max(50).nullable(),
    location: z.string().trim().max(160).nullable(),
    headline: z.string().trim().max(180).nullable(),
    summary: z.string().trim().max(2000).nullable(),
  }).strict(),
  skills: z.array(z.object({
    name: textField(80),
    category: textField(60),
  }).strict()).max(100),
  education: z.array(z.object({
    institution: textField(180),
    degree: textField(160),
    field: textField(160),
    startDate: z.string().trim().max(40).nullable(),
    endDate: z.string().trim().max(40).nullable(),
    description: z.string().trim().max(1600).nullable(),
  }).strict()).max(30),
  experience: z.array(z.object({
    company: textField(180),
    position: textField(160),
    startDate: z.string().trim().max(40).nullable(),
    endDate: z.string().trim().max(40).nullable(),
    current: z.boolean(),
    description: z.string().trim().max(2400).nullable(),
  }).strict()).max(50),
  projects: z.array(z.object({
    title: textField(160),
    description: z.string().trim().max(2400).nullable(),
    technologies: z.array(textField(80)).max(30),
    githubUrl: httpUrlSchema.nullable(),
    liveUrl: httpUrlSchema.nullable(),
  }).strict()).max(50),
}).strict();

export const improveBioRequestSchema = z.object({
  bio: textField(2000, 20),
}).strict();

export const improveProjectRequestSchema = z.object({
  projectName: textField(160),
  technologies: z.array(textField(80)).max(30),
  functionality: textField(3000, 10),
  role: textField(600, 3),
}).strict();

export const generateHeadlineRequestSchema = z.object({
  currentHeadline: z.string().trim().max(180).optional(),
  facts: z.array(textField(400, 2)).min(1).max(15),
}).strict();

export const suggestSkillsRequestSchema = z.object({
  skills: z.array(textField(80)).max(100),
  technologies: z.array(textField(80)).max(100),
  projectContext: z.array(textField(500, 5)).max(30),
}).strict();

export const improveExperienceRequestSchema = z.object({
  company: textField(180),
  position: textField(160),
  description: textField(3000, 10),
}).strict();

export const contentAssistantRequestSchema = z.object({
  headline: z.string().trim().max(180).optional(),
  bio: z.string().trim().max(2000).optional(),
  skills: z.array(textField(80)).max(100).default([]),
  projectTitles: z.array(textField(160)).max(50).default([]),
  experienceTitles: z.array(textField(160)).max(50).default([]),
}).strict();

export const aiSuggestionSchema = z.object({
  suggestion: textField(3000),
  notes: z.array(textField(300)).max(8),
}).strict();

export const projectDescriptionResultSchema = z.object({
  description: textField(3000),
  keyFeatures: z.array(textField(300)).max(8),
  technologySummary: textField(800),
}).strict();

export const headlineResultSchema = z.object({
  headline: textField(180),
  alternatives: z.array(textField(180)).max(4),
}).strict();

export const suggestedSkillsResultSchema = z.object({
  suggestions: z.array(z.object({
    name: textField(80),
    category: textField(60),
    rationale: textField(300),
  }).strict()).max(20),
}).strict();

export const contentAssistantResultSchema = z.object({
  sectionHeadings: z.array(textField(100)).max(8),
  introduction: z.string().trim().max(1200).nullable(),
  professionalSummary: z.string().trim().max(2000).nullable(),
  missingInformation: z.array(textField(240)).max(10),
}).strict();

export const parseResumeRequestSchema = z.object({
  resumeId: textField(100),
  consentToAI: z.literal(true),
}).strict();

export const approveResumeRequestSchema = z.object({
  extraction: resumeExtractionSchema,
}).strict();

export type ResumeExtraction = z.infer<typeof resumeExtractionSchema>;
export type ImproveBioRequest = z.infer<typeof improveBioRequestSchema>;
export type ImproveProjectRequest = z.infer<typeof improveProjectRequestSchema>;
export type GenerateHeadlineRequest = z.infer<typeof generateHeadlineRequestSchema>;
export type SuggestSkillsRequest = z.infer<typeof suggestSkillsRequestSchema>;
export type ImproveExperienceRequest = z.infer<typeof improveExperienceRequestSchema>;
export type ContentAssistantRequest = z.infer<typeof contentAssistantRequestSchema>;
