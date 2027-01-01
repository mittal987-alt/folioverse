"use client";

import CloseIcon from "@mui/icons-material/Close";
import Avatar from "@mui/material/Avatar";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Chip from "@mui/material/Chip";
import IconButton from "@mui/material/IconButton";
import { motion } from "framer-motion";
import { useMemo, type ReactNode } from "react";
import type { PublicPortfolioData } from "@/types/portfolio";
import type { WorkspaceSection } from "@/types/scene";
import { PortfolioContactForm } from "@/components/portfolio/PortfolioContactForm";

interface WorkspacePanelsProps {
  data: PublicPortfolioData;
  section: WorkspaceSection;
  reducedMotion: boolean;
  isPreview: boolean;
  onClose: () => void;
  onTrack: (
    eventType: "PROJECT_CLICK" | "RESUME_DOWNLOAD" | "CONTACT_CLICK" | "SOCIAL_LINK_CLICK",
    projectId?: string,
  ) => void;
}

const formatMonthYear = (value: string) =>
  new Date(value).toLocaleDateString("en-US", {
    month: "short",
    year: "numeric",
  });

function AboutPanel({
  data,
  onTrack,
}: {
  data: PublicPortfolioData;
  onTrack: WorkspacePanelsProps["onTrack"];
}) {
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <Avatar src={data.avatar ?? undefined} alt={data.name} sx={{ width: 64, height: 64 }}>
          {data.name.slice(0, 1)}
        </Avatar>
        <div>
          <h3 className="text-lg font-semibold">{data.name}</h3>
          {data.headline && <p className="text-sm text-violet-300">{data.headline}</p>}
          {data.location && <p className="text-xs text-slate-400">{data.location}</p>}
        </div>
      </div>
      {data.bio ? (
        <p className="whitespace-pre-line text-sm leading-relaxed text-slate-300">{data.bio}</p>
      ) : (
        <p className="text-sm text-slate-400">No biography has been added yet.</p>
      )}
      {data.resumeUrl && (
        <Button
          component="a"
          href={data.resumeUrl}
          download
          target="_blank"
          rel="noopener noreferrer"
          variant="outlined"
          size="small"
          onClick={() => onTrack("RESUME_DOWNLOAD")}
        >
          View resume
        </Button>
      )}
    </div>
  );
}

function ProjectsPanel({
  data,
  onTrack,
}: {
  data: PublicPortfolioData;
  onTrack: WorkspacePanelsProps["onTrack"];
}) {
  if (data.projects.length === 0) {
    return <p className="text-sm text-slate-400">No projects have been added yet.</p>;
  }

  return (
    <div className="space-y-4">
      {data.projects.map((project) => (
        <article key={project.id} className="space-y-2 border-b border-slate-700/70 pb-4 last:border-0">
          {project.imageUrl && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={project.imageUrl}
              alt={`${project.title} project`}
              loading="lazy"
              decoding="async"
              className="aspect-video w-full rounded-lg object-cover"
            />
          )}
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-semibold">{project.title}</h3>
            {project.featured && <Chip label="Featured" size="small" color="secondary" />}
          </div>
          {project.description && (
            <p className="text-sm leading-relaxed text-slate-300">{project.description}</p>
          )}
          <div className="flex flex-wrap gap-1.5">
            {project.techStack.map((technology) => (
              <Chip key={technology} label={technology} size="small" variant="outlined" />
            ))}
          </div>
          <div className="flex flex-wrap gap-2">
            {project.githubUrl && (
              <Button component="a" href={project.githubUrl} target="_blank" rel="noopener noreferrer" size="small" onClick={() => onTrack("PROJECT_CLICK", project.id)}>
                Source
              </Button>
            )}
            {project.liveUrl && (
              <Button component="a" href={project.liveUrl} target="_blank" rel="noopener noreferrer" size="small" onClick={() => onTrack("PROJECT_CLICK", project.id)}>
                Live demo
              </Button>
            )}
          </div>
        </article>
      ))}
    </div>
  );
}

function SkillsPanel({ data }: { data: PublicPortfolioData }) {
  const groupedSkills = useMemo(() => {
    const groups = new Map<string, PublicPortfolioData["skills"]>();
    for (const skill of data.skills) {
      const skills = groups.get(skill.category) ?? [];
      skills.push(skill);
      groups.set(skill.category, skills);
    }
    return Array.from(groups.entries());
  }, [data.skills]);

  if (data.skills.length === 0) {
    return <p className="text-sm text-slate-400">No skills have been added yet.</p>;
  }

  return (
    <div className="space-y-4">
      {groupedSkills.map(([category, skills]) => (
        <section key={category} className="space-y-2">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-violet-300">{category}</h3>
          <div className="flex flex-wrap gap-2">
            {skills.map((skill) => (
              <Chip
                key={skill.id}
                label={`${skill.name} · ${skill.proficiency}%`}
                size="small"
                variant="outlined"
              />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}

function EducationPanel({ data }: { data: PublicPortfolioData }) {
  if (data.education.length === 0) {
    return <p className="text-sm text-slate-400">No education details have been added yet.</p>;
  }

  return (
    <div className="space-y-4">
      {data.education.map((education) => (
        <article key={education.id} className="space-y-1 border-l-2 border-violet-400/70 pl-3">
          <h3 className="font-semibold">{education.degree} · {education.field}</h3>
          <p className="text-sm text-violet-200">{education.institution}</p>
          <p className="text-xs text-slate-400">
            {formatMonthYear(education.startDate)} — {education.endDate ? formatMonthYear(education.endDate) : "Present"}
          </p>
          {education.description && <p className="text-sm text-slate-300">{education.description}</p>}
        </article>
      ))}
    </div>
  );
}

function ExperiencePanel({ data }: { data: PublicPortfolioData }) {
  if (data.experience.length === 0) {
    return <p className="text-sm text-slate-400">No experience details have been added yet.</p>;
  }

  return (
    <div className="space-y-4">
      {data.experience.map((experience) => (
        <article key={experience.id} className="space-y-1 border-l-2 border-sky-400/70 pl-3">
          <h3 className="font-semibold">{experience.position}</h3>
          <p className="text-sm text-sky-200">{experience.company}</p>
          <p className="text-xs text-slate-400">
            {formatMonthYear(experience.startDate)} — {experience.current || !experience.endDate ? "Present" : formatMonthYear(experience.endDate)}
          </p>
          {experience.description && <p className="text-sm leading-relaxed text-slate-300">{experience.description}</p>}
        </article>
      ))}
    </div>
  );
}

function ContactPanel({
  data,
  onTrack,
  isPreview,
}: {
  data: PublicPortfolioData;
  onTrack: WorkspacePanelsProps["onTrack"];
  isPreview: boolean;
}) {
  return (
    <div className="space-y-4">
      {data.publicContactEmail && (
        <Button
          component="a"
          href={`mailto:${data.publicContactEmail}`}
          variant="contained"
          fullWidth
          onClick={() => onTrack("CONTACT_CLICK")}
        >
          Email {data.name}
        </Button>
      )}
      {data.socialLinks.length > 0 ? (
        <div className="flex flex-wrap gap-2">
          {data.socialLinks.map((link) => (
            <Button
              key={link.id}
              component="a"
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              variant="outlined"
              size="small"
              onClick={() => onTrack("SOCIAL_LINK_CLICK")}
            >
              {link.platform}
            </Button>
          ))}
        </div>
      ) : (
        <p className="text-sm text-slate-400">No public social links have been added yet.</p>
      )}
      <PortfolioContactForm username={data.username} isPreview={isPreview} />
    </div>
  );
}

const SECTION_TITLES: Record<WorkspaceSection, string> = {
  projects: "Projects",
  skills: "Skills & Tools",
  education: "Education",
  about: "About",
  experience: "Experience",
  contact: "Contact",
};

function renderPanelContent(
  section: WorkspaceSection,
  data: PublicPortfolioData,
  onTrack: WorkspacePanelsProps["onTrack"],
  isPreview: boolean,
): ReactNode {
  switch (section) {
    case "projects":
      return <ProjectsPanel data={data} onTrack={onTrack} />;
    case "skills":
      return <SkillsPanel data={data} />;
    case "education":
      return <EducationPanel data={data} />;
    case "about":
      return <AboutPanel data={data} onTrack={onTrack} />;
    case "experience":
      return <ExperiencePanel data={data} />;
    case "contact":
      return <ContactPanel data={data} onTrack={onTrack} isPreview={isPreview} />;
  }
}

export function WorkspacePanels({
  data,
  section,
  reducedMotion,
  isPreview,
  onClose,
  onTrack,
}: WorkspacePanelsProps) {
  return (
    <motion.aside
      initial={reducedMotion ? false : { opacity: 0, x: 18 }}
      animate={{ opacity: 1, x: 0 }}
      exit={reducedMotion ? undefined : { opacity: 0, x: 18 }}
      transition={{ duration: reducedMotion ? 0 : 0.22 }}
      aria-labelledby="workspace-panel-title"
      className="pointer-events-auto absolute right-3 top-20 z-20 flex max-h-[calc(100%-7rem)] w-[min(92vw,26rem)] flex-col sm:right-6"
    >
      <Card className="overflow-hidden border border-white/10 bg-slate-950/95 text-white shadow-2xl shadow-black/50 backdrop-blur-xl">
        <CardContent className="flex min-h-0 flex-col gap-3 p-4 sm:p-5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-violet-300">
                FolioVerse workspace
              </p>
              <h2 id="workspace-panel-title" className="text-xl font-bold">
                {SECTION_TITLES[section]}
              </h2>
            </div>
            <IconButton
              onClick={onClose}
              aria-label="Close section and return to room overview"
              color="inherit"
              size="small"
            >
              <CloseIcon fontSize="small" />
            </IconButton>
          </div>
          <div data-panel-scroll className="min-h-0 overflow-y-auto pr-1">
            {renderPanelContent(section, data, onTrack, isPreview)}
          </div>
        </CardContent>
      </Card>
    </motion.aside>
  );
}
