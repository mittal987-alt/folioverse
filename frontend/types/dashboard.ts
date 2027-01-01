import type { PortfolioSummary } from "@/types/auth";

export interface ProfileCompletion {
  completionPercentage: number;
  completedSections: string[];
  missingSections: string[];
}

export interface Project {
  id: string;
  profileId: string;
  title: string;
  description: string | null;
  imageUrl: string | null;
  githubUrl: string | null;
  liveUrl: string | null;
  techStack: string[];
  featured: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Skill {
  id: string;
  profileId: string;
  name: string;
  category: string;
  proficiency: number;
}

export interface Education {
  id: string;
  profileId: string;
  institution: string;
  degree: string;
  field: string;
  startDate: string;
  endDate: string | null;
  description: string | null;
}

export interface Experience {
  id: string;
  profileId: string;
  company: string;
  position: string;
  description: string | null;
  startDate: string;
  endDate: string | null;
  current: boolean;
}

export interface SocialLink {
  id: string;
  profileId: string;
  platform: string;
  url: string;
}

export interface Portfolio extends PortfolioSummary {
  profileId: string;
  createdAt: string;
  updatedAt: string;
}

export interface ProfileDetails {
  id: string;
  userId: string;
  username: string;
  headline: string | null;
  bio: string | null;
  location: string | null;
  avatar: string | null;
  resumeUrl: string | null;
  publicContactEmail: string | null;
  createdAt: string;
  updatedAt: string;
  user: {
    id: string;
    name: string;
    email: string;
    createdAt: string;
    updatedAt: string;
  };
  portfolio: PortfolioSummary | null;
  projects: Project[];
  skills: Skill[];
  education: Education[];
  experience: Experience[];
  socialLinks: SocialLink[];
  completion: ProfileCompletion;
}

export interface PaginatedProjectsData {
  projects: Project[];
  counts: {
    total: number;
    featured: number;
    filtered: number;
  };
  pagination: {
    page: number;
    limit: number;
    totalItems: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPrevPage: boolean;
  };
}
