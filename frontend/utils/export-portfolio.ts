import type { ProfileDetails } from "@/types/dashboard";

const formatMonthYear = (iso: string): string =>
  new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    year: "numeric",
  });

export const formatPortfolioAsMarkdown = (profile: ProfileDetails): string => {
  const lines: string[] = [];

  lines.push(`# ${profile.user.name}`);
  if (profile.headline) {
    lines.push(`**${profile.headline}**`);
  }

  const metaParts: string[] = [`@${profile.username}`];
  if (profile.location) metaParts.push(profile.location);
  if (profile.publicContactEmail) metaParts.push(profile.publicContactEmail);
  lines.push(metaParts.join(" · "));
  lines.push("");

  if (profile.socialLinks.length > 0) {
    lines.push("## Links");
    for (const link of profile.socialLinks) {
      lines.push(`- **${link.platform}**: ${link.url}`);
    }
    lines.push("");
  }

  if (profile.bio) {
    lines.push("## About");
    lines.push(profile.bio);
    lines.push("");
  }

  if (profile.experience.length > 0) {
    lines.push("## Experience");
    for (const exp of profile.experience) {
      const range = `${formatMonthYear(exp.startDate)} – ${
        exp.current ? "Present" : exp.endDate ? formatMonthYear(exp.endDate) : "Present"
      }`;
      lines.push(`### ${exp.position} — ${exp.company} (${range})`);
      if (exp.description) lines.push(exp.description);
      lines.push("");
    }
  }

  if (profile.projects.length > 0) {
    lines.push("## Projects");
    for (const project of profile.projects) {
      lines.push(`### ${project.title}`);
      if (project.description) lines.push(project.description);
      if (project.techStack.length > 0) {
        lines.push(`- **Tech Stack**: ${project.techStack.join(", ")}`);
      }
      if (project.githubUrl) lines.push(`- **GitHub**: ${project.githubUrl}`);
      if (project.liveUrl) lines.push(`- **Live Demo**: ${project.liveUrl}`);
      lines.push("");
    }
  }

  if (profile.skills.length > 0) {
    lines.push("## Skills");
    const byCategory = new Map<string, string[]>();
    for (const skill of profile.skills) {
      const list = byCategory.get(skill.category) ?? [];
      list.push(`${skill.name} (${skill.proficiency}%)`);
      byCategory.set(skill.category, list);
    }
    for (const [category, items] of byCategory.entries()) {
      lines.push(`- **${category}**: ${items.join(", ")}`);
    }
    lines.push("");
  }

  if (profile.education.length > 0) {
    lines.push("## Education");
    for (const edu of profile.education) {
      const range = `${formatMonthYear(edu.startDate)} – ${
        edu.endDate ? formatMonthYear(edu.endDate) : "Present"
      }`;
      lines.push(`- **${edu.degree} in ${edu.field}**, ${edu.institution} (${range})`);
      if (edu.description) lines.push(`  ${edu.description}`);
    }
    lines.push("");
  }

  return lines.join("\n").trim() + "\n";
};

export const formatPortfolioAsJson = (profile: ProfileDetails): string =>
  JSON.stringify(
    {
      exportedAt: new Date().toISOString(),
      name: profile.user.name,
      username: profile.username,
      headline: profile.headline,
      bio: profile.bio,
      location: profile.location,
      resumeUrl: profile.resumeUrl,
      portfolio: profile.portfolio,
      skills: profile.skills,
      projects: profile.projects,
      experience: profile.experience,
      education: profile.education,
      socialLinks: profile.socialLinks,
    },
    null,
    2,
  );

export const downloadTextFile = (
  filename: string,
  content: string,
  mimeType: string,
): void => {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
};
