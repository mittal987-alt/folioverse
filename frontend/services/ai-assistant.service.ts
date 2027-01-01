import { api } from "@/services/api";

export interface AISuggestion {
  suggestion: string;
  notes: string[];
}

export interface ProjectSuggestion {
  description: string;
  keyFeatures: string[];
  technologySummary: string;
}

export interface HeadlineSuggestion {
  headline: string;
  alternatives: string[];
}

export interface SkillsSuggestion {
  suggestions: Array<{ name: string; category: string; rationale: string }>;
}

export interface ContentSuggestion {
  sectionHeadings: string[];
  introduction: string | null;
  professionalSummary: string | null;
  missingInformation: string[];
}

interface ApiResponse<T> {
  success: boolean;
  data: { suggestion: T };
}

const postSuggestion = async <T>(path: string, payload: object): Promise<T> => {
  const response = await api.post<ApiResponse<T>>(`/ai/${path}`, payload);
  return response.data.data.suggestion;
};

export const aiAssistantService = {
  improveBio: (bio: string) => postSuggestion<AISuggestion>("improve-bio", { bio }),
  improveHeadline: (facts: string[], currentHeadline?: string) =>
    postSuggestion<HeadlineSuggestion>("generate-headline", {
      facts,
      ...(currentHeadline ? { currentHeadline } : {}),
    }),
  improveProject: (projectName: string, technologies: string[], functionality: string, role: string) =>
    postSuggestion<ProjectSuggestion>("improve-project", {
      projectName,
      technologies,
      functionality,
      role,
    }),
  improveExperience: (company: string, position: string, description: string) =>
    postSuggestion<AISuggestion>("improve-experience", {
      company,
      position,
      description,
    }),
  suggestSkills: (skills: string[], technologies: string[], projectContext: string[]) =>
    postSuggestion<SkillsSuggestion>("suggest-skills", {
      skills,
      technologies,
      projectContext,
    }),
  suggestPortfolioContent: (
    headline: string,
    bio: string,
    skills: string[],
    projectTitles: string[],
    experienceTitles: string[],
  ) =>
    postSuggestion<ContentSuggestion>("content-assistant", {
      headline,
      bio,
      skills,
      projectTitles,
      experienceTitles,
    }),
};
