"use client";

import Brightness4OutlinedIcon from "@mui/icons-material/Brightness4Outlined";
import Brightness7OutlinedIcon from "@mui/icons-material/Brightness7Outlined";
import CloseIcon from "@mui/icons-material/Close";
import DescriptionOutlinedIcon from "@mui/icons-material/DescriptionOutlined";
import GitHubIcon from "@mui/icons-material/GitHub";
import LaunchIcon from "@mui/icons-material/Launch";
import LocationOnOutlinedIcon from "@mui/icons-material/LocationOnOutlined";
import MailOutlinedIcon from "@mui/icons-material/MailOutlined";
import MenuIcon from "@mui/icons-material/Menu";
import StarIcon from "@mui/icons-material/Star";
import Avatar from "@mui/material/Avatar";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import IconButton from "@mui/material/IconButton";
import LinearProgress from "@mui/material/LinearProgress";
import Tooltip from "@mui/material/Tooltip";
import { motion } from "framer-motion";
import { useMemo, useState, type ReactNode } from "react";
import {
  resolvePortfolioTheme,
  type PortfolioSectionKey,
  type PortfolioThemeId,
} from "@/themes/portfolio-themes";
import type { PublicPortfolioData, PublicProject } from "@/types/portfolio";
import { trackPortfolioEvent } from "@/services/analytics.service";
import { PortfolioContactForm } from "@/components/portfolio/PortfolioContactForm";
import { PortfolioTestimonialForm } from "@/components/portfolio/PortfolioTestimonialForm";

interface PortfolioRendererProps {
  data: PublicPortfolioData;
  overrideThemeId?: PortfolioThemeId;
  isPreview?: boolean;
}

const formatMonthYear = (iso: string) =>
  new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    year: "numeric",
  });

export function PortfolioRenderer({
  data,
  overrideThemeId,
  isPreview = false,
}: PortfolioRendererProps) {
  const baseTheme = resolvePortfolioTheme(overrideThemeId ?? data.portfolio.theme);
  const [modeOverride, setModeOverride] = useState<"dark" | "light" | null>(null);
  const [selectedProject, setSelectedProject] = useState<PublicProject | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);

  const activeMode = modeOverride ?? baseTheme.mode;
  const theme =
    activeMode === baseTheme.mode
      ? baseTheme
      : resolvePortfolioTheme(
          activeMode === "light" ? "minimal-professional" : "modern-developer",
        );

  const groupedSkills = useMemo(() => {
    const groups = new Map<string, PublicPortfolioData["skills"]>();
    for (const skill of data.skills) {
      const list = groups.get(skill.category) ?? [];
      list.push(skill);
      groups.set(skill.category, list);
    }
    return Array.from(groups.entries());
  }, [data]);

  const initials = data.name
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
  const contactHref = data.publicContactEmail
    ? `mailto:${data.publicContactEmail}`
    : "#contact";
  const track = (
    eventType: "PROJECT_CLICK" | "RESUME_DOWNLOAD" | "CONTACT_CLICK" | "SOCIAL_LINK_CLICK",
    projectId?: string,
  ) => {
    if (!isPreview) {
      void trackPortfolioEvent(data.username, eventType, projectId);
    }
  };
  const navigationItems: Array<{ key: PortfolioSectionKey; label: string }> = [
    { key: "about", label: "About" },
    { key: "projects", label: "Projects" },
    { key: "skills", label: "Skills" },
    { key: "experience", label: "Experience" },
    { key: "education", label: "Education" },
    { key: "testimonials", label: "Testimonials" },
    { key: "contact", label: "Contact" },
  ];
  const visibleNavigationItems = navigationItems.filter(({ key }) => {
    if (key === "about") return Boolean(data.bio);
    if (key === "projects") return data.projects.length > 0;
    if (key === "skills") return data.skills.length > 0;
    if (key === "experience") return data.experience.length > 0;
    if (key === "education") return data.education.length > 0;
    if (key === "testimonials") return true;
    return true;
  });

  const renderSection = (key: PortfolioSectionKey): ReactNode => {
    switch (key) {
      case "about":
        if (!data.bio) return null;
        return (
          <motion.section
            key="about"
            id="about"
            initial={{ opacity: 0, y: theme.motionOffsetY }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: theme.motionDuration }}
            className="space-y-4"
          >
            <h2 className={`text-2xl ${theme.headingClass}`}>About</h2>
            <div className={`rounded-2xl p-6 sm:p-8 ${theme.surfaceClass}`}>
              <p className={`whitespace-pre-line text-base leading-relaxed ${theme.bodyTextClass}`}>
                {data.bio}
              </p>
            </div>
          </motion.section>
        );

      case "skills":
        if (data.skills.length === 0) return null;
        return (
          <motion.section
            key="skills"
            id="skills"
            initial={{ opacity: 0, y: theme.motionOffsetY }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: theme.motionDuration }}
            className="space-y-5"
          >
            <h2 className={`text-2xl ${theme.headingClass}`}>Skills &amp; Stack</h2>
            <div className="grid gap-4 md:grid-cols-2">
              {groupedSkills.map(([category, items]) => (
                <div
                  key={category}
                  className={`space-y-4 rounded-2xl p-6 ${theme.surfaceClass}`}
                >
                  <h3 className={`text-sm font-semibold uppercase tracking-wider ${theme.accentTextClass}`}>
                    {category}
                  </h3>
                  <div className="space-y-3">
                    {items.map((skill) => (
                      <div key={skill.id} className="space-y-1">
                        <div className="flex items-center justify-between text-sm">
                          <span className="font-medium">{skill.name}</span>
                          <span className={`text-xs ${theme.mutedTextClass}`}>
                            {skill.proficiency}%
                          </span>
                        </div>
                        <LinearProgress
                          variant="determinate"
                          value={skill.proficiency}
                          sx={{ height: 6, borderRadius: 999 }}
                        />
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </motion.section>
        );

      case "projects":
        if (data.projects.length === 0) return null;
        return (
          <motion.section
            key="projects"
            id="projects"
            initial={{ opacity: 0, y: theme.motionOffsetY }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.1 }}
            transition={{ duration: theme.motionDuration }}
            className="space-y-5"
          >
            <h2 className={`text-2xl ${theme.headingClass}`}>Projects</h2>
            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {data.projects.map((project) => (
                <article
                  key={project.id}
                  onClick={() => {
                    setSelectedProject(project);
                    track("PROJECT_CLICK", project.id);
                  }}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setSelectedProject(project);
                      track("PROJECT_CLICK", project.id);
                    }
                  }}
                  className={`group flex cursor-pointer flex-col justify-between rounded-2xl p-5 transition-transform duration-200 hover:-translate-y-1 ${theme.surfaceClass}`}
                >
                  <div className="space-y-3">
                    {project.imageUrl && (
                      <div className="aspect-video w-full overflow-hidden rounded-xl border border-slate-700/40">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={project.imageUrl}
                          alt={project.title}
                          loading="lazy"
                          decoding="async"
                          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                      </div>
                    )}

                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-base font-semibold">{project.title}</h3>
                      {project.featured && (
                        <Chip
                          icon={<StarIcon fontSize="inherit" />}
                          label="Featured"
                          size="small"
                          color="warning"
                          variant="outlined"
                          sx={{ height: 22, fontSize: "0.7rem" }}
                        />
                      )}
                    </div>

                    {project.description && (
                      <p className={`line-clamp-3 text-sm leading-relaxed ${theme.mutedTextClass}`}>
                        {project.description}
                      </p>
                    )}

                    {project.techStack.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {project.techStack.slice(0, 5).map((tech) => (
                          <Chip
                            key={tech}
                            label={tech}
                            size="small"
                            variant="outlined"
                            sx={{ height: 22, fontSize: "0.7rem" }}
                          />
                        ))}
                      </div>
                    )}
                  </div>

                  <div
                    className={`mt-4 flex items-center justify-between border-t pt-3 ${theme.borderClass}`}
                    onClick={(e) => e.stopPropagation()}
                  >
                    <span className={`text-xs font-medium ${theme.accentTextClass}`}>
                      View details
                    </span>
                    <div className="flex items-center gap-1">
                      {project.githubUrl && (
                        <Tooltip title="Source Code">
                          <IconButton
                            component="a"
                            href={project.githubUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            size="small"
                            onClick={() => track("PROJECT_CLICK", project.id)}
                          >
                            <GitHubIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      )}
                      {project.liveUrl && (
                        <Tooltip title="Live Demo">
                          <IconButton
                            component="a"
                            href={project.liveUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            size="small"
                            onClick={() => track("PROJECT_CLICK", project.id)}
                          >
                            <LaunchIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      )}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </motion.section>
        );

      case "experience":
        if (data.experience.length === 0) return null;
        return (
          <motion.section
            key="experience"
            id="experience"
            initial={{ opacity: 0, y: theme.motionOffsetY }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: theme.motionDuration }}
            className="space-y-5"
          >
            <h2 className={`text-2xl ${theme.headingClass}`}>Experience</h2>
            <div className={`relative space-y-5 border-l pl-6 ${theme.borderClass}`}>
              {data.experience.map((exp) => (
                <div key={exp.id} className="relative">
                  <span
                    className={`absolute -left-[31px] top-6 h-3 w-3 rounded-full ${theme.timelineDotClass}`}
                  />
                  <div className={`space-y-2 rounded-2xl p-6 ${theme.surfaceClass}`}>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h3 className="text-base font-semibold">{exp.position}</h3>
                        <p className={`text-sm ${theme.accentTextClass}`}>
                          {exp.company}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className={`text-xs ${theme.mutedTextClass}`}>
                          {formatMonthYear(exp.startDate)} —{" "}
                          {exp.current
                            ? "Present"
                            : exp.endDate
                              ? formatMonthYear(exp.endDate)
                              : "Present"}
                        </span>
                        {exp.current && (
                          <Chip
                            label="Current"
                            size="small"
                            color="success"
                            variant="outlined"
                            sx={{ height: 22, fontSize: "0.7rem" }}
                          />
                        )}
                      </div>
                    </div>
                    {exp.description && (
                      <p className={`text-sm leading-relaxed ${theme.bodyTextClass}`}>
                        {exp.description}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </motion.section>
        );

      case "education":
        if (data.education.length === 0) return null;
        return (
          <motion.section
            key="education"
            id="education"
            initial={{ opacity: 0, y: theme.motionOffsetY }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: theme.motionDuration }}
            className="space-y-5"
          >
            <h2 className={`text-2xl ${theme.headingClass}`}>Education</h2>
            <div className="grid gap-4 md:grid-cols-2">
              {data.education.map((edu) => (
                <div
                  key={edu.id}
                  className={`space-y-2 rounded-2xl p-6 ${theme.surfaceClass}`}
                >
                  <p className={`text-xs font-medium ${theme.accentTextClass}`}>
                    {formatMonthYear(edu.startDate)} —{" "}
                    {edu.endDate ? formatMonthYear(edu.endDate) : "Present"}
                  </p>
                  <h3 className="text-base font-semibold">
                    {edu.degree} in {edu.field}
                  </h3>
                  <p className={`text-sm ${theme.bodyTextClass}`}>{edu.institution}</p>
                  {edu.description && (
                    <p className={`pt-1 text-xs leading-relaxed ${theme.mutedTextClass}`}>
                      {edu.description}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </motion.section>
        );

      case "testimonials":
        return (
          <motion.section
            key="testimonials"
            id="testimonials"
            initial={{ opacity: 0, y: theme.motionOffsetY }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: theme.motionDuration }}
            className="space-y-5"
          >
            <h2 className={`text-2xl ${theme.headingClass}`}>Testimonials</h2>
            {data.testimonials.length > 0 && (
              <div className="grid gap-4 md:grid-cols-2">
                {data.testimonials.map((testimonial) => (
                  <article
                    key={testimonial.id}
                    className={`space-y-4 rounded-2xl p-6 ${theme.surfaceClass}`}
                  >
                    <div className="flex items-start gap-3">
                      <Avatar
                        src={testimonial.avatarUrl ?? undefined}
                        alt={testimonial.authorName}
                        sx={{ width: 44, height: 44, bgcolor: "#7C3AED" }}
                      >
                        {testimonial.authorName
                          .split(" ")
                          .map((part) => part[0])
                          .join("")
                          .slice(0, 2)
                          .toUpperCase()}
                      </Avatar>
                      <div>
                        <h3 className="font-semibold">{testimonial.authorName}</h3>
                        {(testimonial.authorRole || testimonial.authorCompany) && (
                          <p className={`text-xs ${theme.mutedTextClass}`}>
                            {[testimonial.authorRole, testimonial.authorCompany].filter(Boolean).join(" · ")}
                          </p>
                        )}
                      </div>
                    </div>
                    <blockquote className={`text-sm leading-relaxed ${theme.bodyTextClass}`}>
                      “{testimonial.message}”
                    </blockquote>
                  </article>
                ))}
              </div>
            )}
            <PortfolioTestimonialForm username={data.username} isPreview={isPreview} />
          </motion.section>
        );

      case "contact":
        return (
          <motion.section
            key="contact"
            id="contact"
            initial={{ opacity: 0, y: theme.motionOffsetY }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: theme.motionDuration }}
            className="space-y-4"
          >
            <div className={`space-y-6 rounded-2xl p-6 sm:p-8 ${theme.surfaceClass}`}>
              <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
                <div className="space-y-1.5">
                  <h2 className={`text-2xl ${theme.headingClass}`}>Let&apos;s Connect</h2>
                  <p className={`text-sm ${theme.mutedTextClass}`}>
                    Send a private message or reach out through the public platforms below.
                  </p>
                </div>
                <div className="flex flex-wrap gap-2.5">
                {data.publicContactEmail && (
                  <Button
                    component="a"
                    href={`mailto:${data.publicContactEmail}`}
                    variant="contained"
                    size="small"
                    startIcon={<MailOutlinedIcon fontSize="small" />}
                    onClick={() => track("CONTACT_CLICK")}
                  >
                    Email
                  </Button>
                )}
                {data.socialLinks.map((link) => (
                  <Button
                    key={link.id}
                    component="a"
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    variant="outlined"
                    size="small"
                    endIcon={<LaunchIcon fontSize="inherit" />}
                    onClick={() => track("SOCIAL_LINK_CLICK")}
                  >
                    {link.platform}
                  </Button>
                ))}
                {data.resumeUrl && (
                  <Button
                    component="a"
                    href={data.resumeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    variant="contained"
                    size="small"
                    startIcon={<DescriptionOutlinedIcon fontSize="small" />}
                    onClick={() => track("RESUME_DOWNLOAD")}
                  >
                    Resume
                  </Button>
                )}
                </div>
              </div>
              <PortfolioContactForm username={data.username} isPreview={isPreview} />
            </div>
          </motion.section>
        );
    }
  };

  return (
    <div className={`min-h-screen transition-colors duration-300 ${theme.pageClass}`}>
      {isPreview && (
        <div className="bg-amber-500/15 px-4 py-2 text-center text-xs font-medium text-amber-300 ring-1 ring-amber-500/30">
          {data.portfolio.isPublished
            ? "Owner Preview Mode — This portfolio is currently published."
            : "Private Preview Mode — This portfolio is unpublished and hidden from public visitors."}
        </div>
      )}

      {/* Top Navigation */}
      <nav className={`sticky top-0 z-20 border-b backdrop-blur-md ${theme.navClass}`}>
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4 sm:px-6">
          <a href="#top" className="text-sm font-bold tracking-tight">
            {data.name}
          </a>

          <div className="flex items-center gap-4">
            <div className="hidden items-center gap-5 text-xs font-medium sm:flex">
              {visibleNavigationItems.map(({ key, label }) => (
                <a
                  key={key}
                  href={`#${key}`}
                  className="opacity-80 hover:opacity-100"
                >
                  {label}
                </a>
              ))}
            </div>

            <Tooltip title={activeMode === "dark" ? "Switch to light mode" : "Switch to dark mode"}>
              <IconButton
                aria-label="Toggle color mode"
                size="small"
                color="inherit"
                onClick={() =>
                  setModeOverride(activeMode === "dark" ? "light" : "dark")
                }
              >
                {activeMode === "dark" ? (
                  <Brightness7OutlinedIcon fontSize="small" />
                ) : (
                  <Brightness4OutlinedIcon fontSize="small" />
                )}
              </IconButton>
            </Tooltip>
            <IconButton
              aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
              aria-expanded={menuOpen}
              aria-controls="portfolio-mobile-navigation"
              aria-haspopup="true"
              onClick={() => setMenuOpen((open) => !open)}
              size="small"
              color="inherit"
              className="sm:hidden"
            >
              {menuOpen ? <CloseIcon fontSize="small" /> : <MenuIcon fontSize="small" />}
            </IconButton>
          </div>
        </div>
        {menuOpen && (
          <div
            id="portfolio-mobile-navigation"
            className="space-y-1 border-t border-inherit px-4 py-3 sm:hidden"
          >
            {visibleNavigationItems.map(({ key, label }) => (
              <a
                key={key}
                href={`#${key}`}
                onClick={() => setMenuOpen(false)}
                className="block rounded-lg px-3 py-2.5 text-sm font-medium hover:bg-white/5"
              >
                {label}
              </a>
            ))}
          </div>
        )}
      </nav>

      {/* Main Content */}
      <main id="top" className="mx-auto max-w-5xl space-y-16 px-4 py-12 sm:px-6 sm:py-16">
        {/* Hero Section */}
        <motion.section
          initial={{ opacity: 0, y: theme.motionOffsetY }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: theme.motionDuration }}
          className={
            theme.heroLayout === "centered"
              ? "flex flex-col items-center space-y-5 text-center"
              : theme.heroLayout === "split"
                ? "grid items-center gap-8 md:grid-cols-12"
                : "flex flex-col items-start space-y-5 text-left"
          }
        >
          {theme.heroLayout === "split" ? (
            <>
              <div className="space-y-4 md:col-span-8">
                <span className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${theme.accentBgClass}`}>
                  @{data.username}
                </span>
                <h1 className={`text-4xl sm:text-5xl ${theme.headingClass}`}>
                  {data.name}
                </h1>
                {data.headline && (
                  <p className={`text-lg font-medium ${theme.accentTextClass}`}>
                    {data.headline}
                  </p>
                )}
                {data.location && (
                  <p className={`inline-flex items-center gap-1.5 text-sm ${theme.mutedTextClass}`}>
                    <LocationOnOutlinedIcon fontSize="small" />
                    {data.location}
                  </p>
                )}
                {data.bio && (
                  <p className={`max-w-2xl text-sm leading-relaxed ${theme.bodyTextClass}`}>
                    {data.bio}
                  </p>
                )}
                <div className="flex flex-wrap gap-2">
                  {data.socialLinks.map((link) => (
                    <Chip
                      key={link.id}
                      component="a"
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      clickable
                      label={link.platform}
                      size="small"
                      variant="outlined"
                      onClick={() => track("SOCIAL_LINK_CLICK")}
                    />
                  ))}
                </div>
                <div className="flex flex-wrap gap-3 pt-2">
                  {data.resumeUrl && (
                    <Button
                      component="a"
                      href={data.resumeUrl}
                      download
                      target="_blank"
                      rel="noopener noreferrer"
                      variant="contained"
                      startIcon={<DescriptionOutlinedIcon fontSize="small" />}
                      onClick={() => track("RESUME_DOWNLOAD")}
                    >
                      Download Resume
                    </Button>
                  )}
                  <Button
                    href={contactHref}
                    variant="outlined"
                    startIcon={<MailOutlinedIcon fontSize="small" />}
                    onClick={() => track("CONTACT_CLICK")}
                  >
                    Contact
                  </Button>
                </div>
              </div>
              <div className="flex justify-center md:col-span-4">
                <Avatar
                  src={data.avatar ?? undefined}
                  alt={data.name}
                  sx={{ width: 160, height: 160, fontSize: "2.5rem", bgcolor: "#7C3AED" }}
                >
                  {initials}
                </Avatar>
              </div>
            </>
          ) : (
            <>
              <Avatar
                src={data.avatar ?? undefined}
                alt={data.name}
                sx={{ width: 96, height: 96, fontSize: "1.75rem", bgcolor: "#7C3AED" }}
              >
                {initials}
              </Avatar>
              <div className="space-y-2">
                <h1 className={`text-4xl sm:text-5xl ${theme.headingClass}`}>
                  {data.name}
                </h1>
                {data.headline && (
                  <p className={`text-lg font-medium ${theme.accentTextClass}`}>
                    {data.headline}
                  </p>
                )}
                {data.location && (
                  <p className={`inline-flex items-center gap-1 text-sm ${theme.mutedTextClass}`}>
                    <LocationOnOutlinedIcon fontSize="small" />
                    {data.location}
                  </p>
                )}
                {data.bio && (
                  <p className={`mx-auto max-w-2xl text-sm leading-relaxed ${theme.bodyTextClass}`}>
                    {data.bio}
                  </p>
                )}
              </div>

              <div className="flex flex-wrap justify-center gap-2">
                {data.socialLinks.map((link) => (
                  <Chip
                    key={link.id}
                    component="a"
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    clickable
                    label={link.platform}
                    size="small"
                    variant="outlined"
                  />
                ))}
              </div>

              <div className="flex flex-wrap gap-3 pt-2">
                {data.resumeUrl && (
                  <Button
                    component="a"
                    href={data.resumeUrl}
                    download
                    target="_blank"
                    rel="noopener noreferrer"
                    variant="contained"
                    startIcon={<DescriptionOutlinedIcon fontSize="small" />}
                  >
                    Download Resume
                  </Button>
                )}
                <Button
                  href={contactHref}
                  variant="outlined"
                  startIcon={<MailOutlinedIcon fontSize="small" />}
                >
                  Contact
                </Button>
              </div>
            </>
          )}
        </motion.section>

        {/* Ordered Dynamic Sections */}
        {theme.sectionOrder.map((sectionKey) => renderSection(sectionKey))}
      </main>

      <footer className={`border-t py-6 text-center text-xs ${theme.borderClass} ${theme.mutedTextClass}`}>
        Powered by FolioVerse 3D
      </footer>

      {/* Project Detail Dialog */}
      <Dialog
        open={Boolean(selectedProject)}
        onClose={() => setSelectedProject(null)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle className="flex items-center justify-between gap-2">
          <span>{selectedProject?.title}</span>
          <IconButton
            aria-label="Close project details"
            onClick={() => setSelectedProject(null)}
            size="small"
          >
            <CloseIcon fontSize="small" />
          </IconButton>
        </DialogTitle>
        <DialogContent className="space-y-4">
          {selectedProject?.imageUrl && (
            <div className="aspect-video w-full overflow-hidden rounded-xl border border-slate-800">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={selectedProject.imageUrl}
                alt={selectedProject.title}
                className="h-full w-full object-cover"
              />
            </div>
          )}
          {selectedProject?.description && (
            <p className="whitespace-pre-line text-sm leading-relaxed text-slate-300">
              {selectedProject.description}
            </p>
          )}
          {selectedProject && selectedProject.techStack.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {selectedProject.techStack.map((tech) => (
                <Chip key={tech} label={tech} size="small" variant="outlined" />
              ))}
            </div>
          )}
        </DialogContent>
        <DialogActions className="px-6 pb-4">
          {selectedProject?.githubUrl && (
            <Button
              component="a"
              href={selectedProject.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              startIcon={<GitHubIcon fontSize="small" />}
            >
              GitHub
            </Button>
          )}
          {selectedProject?.liveUrl && (
            <Button
              component="a"
              href={selectedProject.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              variant="contained"
              endIcon={<LaunchIcon fontSize="small" />}
            >
              Live Demo
            </Button>
          )}
        </DialogActions>
      </Dialog>
    </div>
  );
}
