import type { ThemeSettings } from "@/types/theme-customization";

export interface PublicProject {
  id: string;
  title: string;
  description: string | null;
  imageUrl: string | null;
  githubUrl: string | null;
  liveUrl: string | null;
  techStack: string[];
  featured: boolean;
  createdAt: string;
}

export interface PublicSkill {
  id: string;
  name: string;
  category: string;
  proficiency: number;
}

export interface PublicEducation {
  id: string;
  institution: string;
  degree: string;
  field: string;
  startDate: string;
  endDate: string | null;
  description: string | null;
}

export interface PublicExperience {
  id: string;
  company: string;
  position: string;
  description: string | null;
  startDate: string;
  endDate: string | null;
  current: boolean;
}

export interface PublicSocialLink {
  id: string;
  platform: string;
  url: string;
}

export interface PublicTestimonial {
  id: string;
  authorName: string;
  authorRole: string | null;
  authorCompany: string | null;
  message: string;
  avatarUrl: string | null;
  featured: boolean;
}

export interface PublicPortfolioData {
  name: string;
  username: string;
  headline: string | null;
  bio: string | null;
  location: string | null;
  avatar: string | null;
  resumeUrl: string | null;
  publicContactEmail: string | null;
  portfolio: {
    slug: string;
    theme: string;
    isPublished: boolean;
    seoTitle: string | null;
    seoDescription: string | null;
    socialImageUrl: string | null;
    customDomain: string | null;
    customDomainVerified: boolean;
    updatedAt: string;
  };
  themeSettings: ThemeSettings | null;
  projects: PublicProject[];
  skills: PublicSkill[];
  education: PublicEducation[];
  experience: PublicExperience[];
  socialLinks: PublicSocialLink[];
  testimonials: PublicTestimonial[];
}

