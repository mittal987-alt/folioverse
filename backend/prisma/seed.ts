import { prisma } from "../src/config/prisma.js";
import { hashPassword } from "../src/utils/password.js";

interface SeedUserSpec {
  name: string;
  email: string;
  username: string;
  headline: string;
  bio: string;
  location: string;
  theme: string;
  projects: Array<{
    title: string;
    description: string;
    techStack: string[];
    featured: boolean;
    githubUrl?: string;
    liveUrl?: string;
  }>;
  skills: Array<{ name: string; category: string; proficiency: number }>;
  education: Array<{
    institution: string;
    degree: string;
    field: string;
    startDate: string;
    endDate: string;
  }>;
  experience: Array<{
    company: string;
    position: string;
    description: string;
    startDate: string;
    endDate?: string;
    current: boolean;
  }>;
  socialLinks: Array<{ platform: string; url: string }>;
}

const DEMO_PASSWORD = "DemoPassword123!";

const SEED_USERS: SeedUserSpec[] = [
  {
    name: "Aayush Mittal",
    email: "aayush@folioverse.dev",
    username: "aayushmittal",
    headline: "Full-Stack & Interactive 3D Web Engineer",
    bio: "Building scalable TypeScript backends, Next.js applications, and WebGL experiences.",
    location: "Bengaluru, India",
    theme: "modern-developer",
    projects: [
      {
        title: "FolioVerse 3D",
        description:
          "Multi-tenant SaaS portfolio builder with 2D/3D rendering, AI resume parsing, and analytics.",
        techStack: ["TypeScript", "Next.js", "Express", "Prisma", "Three.js"],
        featured: true,
        githubUrl: "https://github.com/aayushmittal/folioverse",
        liveUrl: "https://folioverse.dev",
      },
      {
        title: "CloudPulse Telemetry",
        description: "Real-time distributed trace & metric explorer for microservices.",
        techStack: ["Node.js", "PostgreSQL", "React", "Tailwind CSS"],
        featured: false,
      },
    ],
    skills: [
      { name: "TypeScript", category: "Programming Languages", proficiency: 95 },
      { name: "Next.js", category: "Frontend", proficiency: 92 },
      { name: "Node.js", category: "Backend", proficiency: 94 },
      { name: "PostgreSQL", category: "Databases", proficiency: 90 },
    ],
    education: [
      {
        institution: "Indian Institute of Technology",
        degree: "B.Tech",
        field: "Computer Science & Engineering",
        startDate: "2020-08-01",
        endDate: "2024-05-30",
      },
    ],
    experience: [
      {
        company: "FolioVerse Labs",
        position: "Senior Full-Stack Engineer",
        description: "Architected core APIs, JWT rotation, and 3D portfolio engine.",
        startDate: "2024-06-01",
        current: true,
      },
    ],
    socialLinks: [
      { platform: "GitHub", url: "https://github.com/aayushmittal" },
      { platform: "LinkedIn", url: "https://linkedin.com/in/aayushmittal" },
    ],
  },
  {
    name: "Maya Chen",
    email: "maya@folioverse.dev",
    username: "mayachen",
    headline: "Creative Technologist & Shader Artist",
    bio: "Crafting expressive WebGL scenes, design systems, and developer tools.",
    location: "San Francisco, CA",
    theme: "creative-developer",
    projects: [
      {
        title: "Nebula Shader Lab",
        description: "Interactive GLSL playground for procedural lighting and materials.",
        techStack: ["WebGL", "Three.js", "GLSL", "React"],
        featured: true,
      },
    ],
    skills: [
      { name: "Three.js", category: "Frontend", proficiency: 96 },
      { name: "GLSL", category: "Programming Languages", proficiency: 88 },
      { name: "React", category: "Frontend", proficiency: 93 },
    ],
    education: [
      {
        institution: "UC Berkeley",
        degree: "B.S.",
        field: "Electrical Engineering & Computer Sciences",
        startDate: "2019-08-15",
        endDate: "2023-05-15",
      },
    ],
    experience: [
      {
        company: "Spatial Studio",
        position: "Creative Frontend Engineer",
        description: "Built interactive 3D product showcases and motion systems.",
        startDate: "2023-07-01",
        current: true,
      },
    ],
    socialLinks: [
      { platform: "GitHub", url: "https://github.com/mayachen" },
      { platform: "Portfolio", url: "https://mayachen.dev" },
    ],
  },
];

async function seed() {
  const passwordHash = await hashPassword(DEMO_PASSWORD);

  for (const spec of SEED_USERS) {
    const existing = await prisma.user.findUnique({
      where: { email: spec.email },
      select: { id: true },
    });

    if (existing) {
      console.info(`Seed skipped for existing user: ${spec.email}`);
      continue;
    }

    await prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          name: spec.name,
          email: spec.email,
          passwordHash,
        },
      });

      const profile = await tx.profile.create({
        data: {
          userId: user.id,
          username: spec.username,
          headline: spec.headline,
          bio: spec.bio,
          location: spec.location,
        },
      });

      await tx.portfolio.create({
        data: {
          profileId: profile.id,
          slug: spec.username,
          theme: spec.theme,
          isPublished: true,
        },
      });

      await tx.project.createMany({
        data: spec.projects.map((p) => ({
          profileId: profile.id,
          title: p.title,
          description: p.description,
          techStack: p.techStack,
          featured: p.featured,
          githubUrl: p.githubUrl ?? null,
          liveUrl: p.liveUrl ?? null,
        })),
      });

      await tx.skill.createMany({
        data: spec.skills.map((s) => ({
          profileId: profile.id,
          name: s.name,
          category: s.category,
          proficiency: s.proficiency,
        })),
      });

      await tx.education.createMany({
        data: spec.education.map((e) => ({
          profileId: profile.id,
          institution: e.institution,
          degree: e.degree,
          field: e.field,
          startDate: new Date(e.startDate),
          endDate: new Date(e.endDate),
        })),
      });

      await tx.experience.createMany({
        data: spec.experience.map((ex) => ({
          profileId: profile.id,
          company: ex.company,
          position: ex.position,
          description: ex.description,
          startDate: new Date(ex.startDate),
          endDate: ex.endDate ? new Date(ex.endDate) : null,
          current: ex.current,
        })),
      });

      await tx.socialLink.createMany({
        data: spec.socialLinks.map((l) => ({
          profileId: profile.id,
          platform: l.platform,
          url: l.url,
        })),
      });
    });

    console.info(`Seeded user ${spec.email} (/u/${spec.username})`);
  }
}

void seed()
  .catch((error) => {
    console.error("Seed failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
