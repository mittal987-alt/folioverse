import { AppError } from "../../utils/errors.js";
import {
  aiSuggestionSchema,
  contentAssistantResultSchema,
  headlineResultSchema,
  projectDescriptionResultSchema,
  suggestedSkillsResultSchema,
  type ContentAssistantRequest,
  type GenerateHeadlineRequest,
  type ImproveBioRequest,
  type ImproveExperienceRequest,
  type ImproveProjectRequest,
  type SuggestSkillsRequest,
} from "../validators/ai.validator.js";
import { generateValidatedJson } from "./structured-ai.service.js";

const FACTUAL_WRITING_RULES = [
  "Use only facts and claims present in the supplied user information.",
  "Do not invent employers, projects, skills, credentials, dates, achievements, metrics, or responsibilities.",
  "If important information is missing, leave it out and mention the gap in notes.",
  "Return only the requested JSON object.",
].join(" ");

export const improveBio = async (userId: string, input: ImproveBioRequest) =>
  generateValidatedJson(
    userId,
    "improve-bio",
    `${FACTUAL_WRITING_RULES} Improve clarity, grammar, and professional tone without changing meaning.`,
    JSON.stringify(input),
    aiSuggestionSchema,
    900,
  );

export const improveExperience = async (
  userId: string,
  input: ImproveExperienceRequest,
) =>
  generateValidatedJson(
    userId,
    "improve-experience",
    `${FACTUAL_WRITING_RULES} Rewrite only the supplied experience description. Do not infer duties from the position or company name.`,
    JSON.stringify(input),
    aiSuggestionSchema,
    900,
  );

export const generateProjectDescription = async (
  userId: string,
  input: ImproveProjectRequest,
) =>
  generateValidatedJson(
    userId,
    "improve-project",
    `${FACTUAL_WRITING_RULES} Write a concise portfolio project description, list only features explicitly stated in the supplied functionality, and summarize only the supplied technologies. Output keys: description, keyFeatures, technologySummary.`,
    JSON.stringify(input),
    projectDescriptionResultSchema,
    1200,
  );

export const generateHeadline = async (
  userId: string,
  input: GenerateHeadlineRequest,
) =>
  generateValidatedJson(
    userId,
    "generate-headline",
    `${FACTUAL_WRITING_RULES} Create a short headline using only the supplied facts. Return a main headline and up to four alternatives. Do not infer seniority or specialization.`,
    JSON.stringify(input),
    headlineResultSchema,
    500,
  );

export const suggestSkills = async (
  userId: string,
  input: SuggestSkillsRequest,
) => {
  const result = await generateValidatedJson(
    userId,
    "suggest-skills",
    `${FACTUAL_WRITING_RULES} Reorganize and prioritize only skills and technologies explicitly listed in the supplied input. Do not add a skill that is not present verbatim. Return at most ten suggestions, each with a category and rationale.`,
    JSON.stringify(input),
    suggestedSkillsResultSchema,
    800,
  );
  const supplied = new Set(
    [...input.skills, ...input.technologies].map((skill) => skill.toLowerCase()),
  );
  if (result.suggestions.some(({ name }) => !supplied.has(name.toLowerCase()))) {
    throw new AppError("AI suggested a skill that was not provided", 502, {
      code: "AI_OUTPUT_UNSUPPORTED_SKILL",
    });
  }
  return result;
};

export const generatePortfolioContent = async (
  userId: string,
  input: ContentAssistantRequest,
) =>
  generateValidatedJson(
    userId,
    "portfolio-content",
    `${FACTUAL_WRITING_RULES} Suggest section headings, an introduction, an evidence-based professional summary, and missing information prompts. Do not fill gaps with guesses. Use null where the available facts are insufficient.`,
    JSON.stringify(input),
    contentAssistantResultSchema,
    1000,
  );
