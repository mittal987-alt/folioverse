import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { resolvePortfolioTheme } from "../themes/portfolio-themes.ts";
import {
  formatPortfolioAsJson,
  formatPortfolioAsMarkdown,
} from "../utils/export-portfolio.ts";
import {
  getPasswordStrength,
  loginFormSchema,
  registerFormSchema,
} from "../validators/auth.validator.ts";
import {
  educationFormSchema,
  experienceFormSchema,
  skillFormSchema,
} from "../validators/dashboard.validator.ts";

const sampleProfile = {
  id: "prof_1",
  userId: "user_1",
  username: "aayushmittal",
  headline: "Full-Stack & 3D Web Engineer",
  bio: "Building interactive 3D developer portfolios.",
  location: "Bengaluru, India",
  avatar: "https://example.com/avatar.png",
  resumeUrl: "https://example.com/resume.pdf",
  publicContactEmail: "hello@aayush.dev",
  createdAt: "2026-01-01T00:00:00.000Z",
  updatedAt: "2026-01-02T00:00:00.000Z",
  user: {
    id: "user_1",
    name: "Aayush Mittal",
    email: "aayush@example.com",
    createdAt: "2026-01-01T00:00:00.000Z",
    updatedAt: "2026-01-02T00:00:00.000Z",
  },
  portfolio: {
    id: "port_1",
    slug: "aayushmittal",
    theme: "modern-developer",
    isPublished: true,
  },
  projects: [
    {
      id: "proj_1",
      profileId: "prof_1",
      title: "FolioVerse 3D",
      description: "3D portfolio builder",
      imageUrl: null,
      githubUrl: "https://github.com/aayush/folioverse",
      liveUrl: "https://folioverse.dev",
      techStack: ["Next.js", "Three.js"],
      featured: true,
      createdAt: "2026-01-01T00:00:00.000Z",
      updatedAt: "2026-01-01T00:00:00.000Z",
    },
  ],
  skills: [
    {
      id: "skill_1",
      profileId: "prof_1",
      name: "TypeScript",
      category: "Programming Languages",
      proficiency: 95,
    },
  ],
  education: [
    {
      id: "edu_1",
      profileId: "prof_1",
      institution: "IIT Delhi",
      degree: "B.Tech",
      field: "Computer Science",
      startDate: "2020-08-01",
      endDate: "2024-05-30",
      description: null,
    },
  ],
  experience: [
    {
      id: "exp_1",
      profileId: "prof_1",
      company: "FolioVerse Labs",
      position: "Senior Engineer",
      description: "Architected 3D SaaS platform.",
      startDate: "2024-06-01",
      endDate: null,
      current: true,
    },
  ],
  socialLinks: [
    {
      id: "soc_1",
      profileId: "prof_1",
      platform: "GitHub",
      url: "https://github.com/aayush",
    },
  ],
  completion: {
    completionPercentage: 100,
    completedSections: [],
    missingSections: [],
  },
};

describe("Frontend Auth & Dashboard Validators", () => {
  it("validates login and registration schemas", () => {
    assert.equal(
      loginFormSchema.parse({ email: " Test@Example.COM ", password: "pw" }).email,
      "test@example.com",
    );

    assert.throws(() =>
      registerFormSchema.parse({
        name: "Aayush",
        email: "a@b.com",
        username: "aayush",
        password: "StrongPassword123",
        confirmPassword: "DifferentPassword123",
      }),
    );

    assert.equal(getPasswordStrength("StrongPassword123!").label, "Strong");
    assert.equal(getPasswordStrength("abc").label, "Weak");
  });

  it("validates skill, education, and experience date constraints", () => {
    assert.throws(() =>
      skillFormSchema.parse({ name: "Go", category: "Invalid", proficiency: 50 }),
    );
    assert.throws(() =>
      educationFormSchema.parse({
        institution: "MIT",
        degree: "BS",
        field: "CS",
        startDate: "2024-01-01",
        endDate: "2022-01-01",
        description: "",
      }),
    );
    assert.throws(() =>
      experienceFormSchema.parse({
        company: "Acme",
        position: "Dev",
        description: "",
        startDate: "2024-01-01",
        endDate: "2025-01-01",
        current: true,
      }),
    );
  });
});

describe("Frontend Portfolio Themes & Export Utilities", () => {
  it("resolves theme aliases cleanly", () => {
    assert.equal(resolvePortfolioTheme("default").id, "modern-developer");
    assert.equal(resolvePortfolioTheme("minimal-slate").id, "minimal-professional");
    assert.equal(resolvePortfolioTheme("cosmic-violet").id, "creative-developer");
  });

  it("exports portfolio as Markdown and JSON", () => {
    const md = formatPortfolioAsMarkdown(sampleProfile);
    assert.match(md, /# Aayush Mittal/);
    assert.match(md, /FolioVerse 3D/);
    assert.match(md, /TypeScript \(95%\)/);

    const parsedJson = JSON.parse(formatPortfolioAsJson(sampleProfile)) as {
      username: string;
      projects: unknown[];
    };
    assert.equal(parsedJson.username, "aayushmittal");
    assert.equal(parsedJson.projects.length, 1);
  });
});
