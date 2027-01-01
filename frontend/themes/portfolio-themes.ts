export type Portfolio2DThemeId =
  | "modern-developer"
  | "minimal-professional"
  | "creative-developer";

export const DEVELOPER_WORKSPACE_THEME_ID = "developer-workspace-3d" as const;
export type PortfolioThemeId =
  | Portfolio2DThemeId
  | typeof DEVELOPER_WORKSPACE_THEME_ID;

export type PortfolioSectionKey =
  | "about"
  | "skills"
  | "projects"
  | "experience"
  | "education"
  | "testimonials"
  | "contact";

export interface PortfolioThemeConfig {
  id: Portfolio2DThemeId;
  name: string;
  tagline: string;
  description: string;
  mode: "dark" | "light";
  heroLayout: "centered" | "editorial" | "split";
  pageClass: string;
  navClass: string;
  surfaceClass: string;
  mutedTextClass: string;
  bodyTextClass: string;
  headingClass: string;
  accentTextClass: string;
  accentBgClass: string;
  borderClass: string;
  timelineDotClass: string;
  sectionOrder: PortfolioSectionKey[];
  motionOffsetY: number;
  motionDuration: number;
  swatches: [string, string, string];
}

export interface PortfolioThemeOption {
  id: PortfolioThemeId;
  name: string;
  tagline: string;
  description: string;
  swatches: readonly string[];
}

export const PORTFOLIO_THEME_LIST: PortfolioThemeConfig[] = [
  {
    id: "modern-developer",
    name: "Modern Developer",
    tagline: "Dark navy, violet glow & glass surfaces",
    description:
      "Built for full-stack engineers with a centered hero, featured project cards, and crisp dark-mode contrast.",
    mode: "dark",
    heroLayout: "centered",
    pageClass: "bg-[#070B19] text-slate-50",
    navClass: "border-slate-800/80 bg-[#070B19]/85 text-slate-100",
    surfaceClass:
      "border border-slate-800/80 bg-[#0E152B]/80 backdrop-blur-md",
    mutedTextClass: "text-slate-400",
    bodyTextClass: "text-slate-300",
    headingClass: "text-white font-bold tracking-tight",
    accentTextClass: "text-violet-400",
    accentBgClass: "bg-violet-500/15 text-violet-300 ring-1 ring-violet-500/30",
    borderClass: "border-slate-800",
    timelineDotClass: "bg-violet-500 ring-4 ring-[#070B19]",
    sectionOrder: ["about", "projects", "skills", "experience", "education", "testimonials", "contact"],
    motionOffsetY: 16,
    motionDuration: 0.4,
    swatches: ["#070B19", "#8B5CF6", "#38BDF8"],
  },
  {
    id: "minimal-professional",
    name: "Minimal Professional",
    tagline: "Light editorial canvas & crisp typography",
    description:
      "A distraction-free light theme prioritizing readability, structured timelines, and clean hierarchy.",
    mode: "light",
    heroLayout: "editorial",
    pageClass: "bg-slate-50 text-slate-900",
    navClass: "border-slate-200 bg-white/90 text-slate-900",
    surfaceClass: "border border-slate-200 bg-white shadow-sm",
    mutedTextClass: "text-slate-500",
    bodyTextClass: "text-slate-700",
    headingClass: "text-slate-950 font-semibold tracking-tight",
    accentTextClass: "text-indigo-600",
    accentBgClass: "bg-indigo-50 text-indigo-700 ring-1 ring-indigo-200",
    borderClass: "border-slate-200",
    timelineDotClass: "bg-indigo-600 ring-4 ring-slate-50",
    sectionOrder: ["about", "experience", "projects", "skills", "education", "testimonials", "contact"],
    motionOffsetY: 8,
    motionDuration: 0.3,
    swatches: ["#F8FAFC", "#0F172A", "#4F46E5"],
  },
  {
    id: "creative-developer",
    name: "Creative Developer",
    tagline: "Bold split hero & expressive gradients",
    description:
      "Designed for creative technologists and 3D web builders with an asymmetric split hero and vibrant accents.",
    mode: "dark",
    heroLayout: "split",
    pageClass: "bg-[#090514] text-slate-50",
    navClass: "border-fuchsia-950/70 bg-[#090514]/85 text-slate-100",
    surfaceClass:
      "border border-fuchsia-500/20 bg-[#130B29]/80 backdrop-blur-md",
    mutedTextClass: "text-slate-400",
    bodyTextClass: "text-slate-200",
    headingClass:
      "text-transparent bg-clip-text bg-gradient-to-r from-fuchsia-300 via-violet-200 to-sky-300 font-extrabold tracking-tight",
    accentTextClass: "text-fuchsia-400",
    accentBgClass: "bg-fuchsia-500/15 text-fuchsia-300 ring-1 ring-fuchsia-500/30",
    borderClass: "border-fuchsia-950/70",
    timelineDotClass: "bg-fuchsia-500 ring-4 ring-[#090514]",
    sectionOrder: ["projects", "about", "skills", "experience", "education", "testimonials", "contact"],
    motionOffsetY: 22,
    motionDuration: 0.45,
    swatches: ["#090514", "#D946EF", "#38BDF8"],
  },
];

export const PORTFOLIO_THEME_OPTIONS: PortfolioThemeOption[] = [
  ...PORTFOLIO_THEME_LIST.map(({ id, name, tagline, description, swatches }) => ({
    id,
    name,
    tagline,
    description,
    swatches,
  })),
  {
    id: DEVELOPER_WORKSPACE_THEME_ID,
    name: "Developer Workspace 3D",
    tagline: "Interactive, data-driven developer room",
    description:
      "Explore projects, skills, education, experience, and contact details inside a cozy 3D workspace.",
    swatches: ["#111827", "#8B5CF6", "#38BDF8"],
  },
];

const THEME_ALIAS_MAP: Record<string, Portfolio2DThemeId> = {
  default: "modern-developer",
  "modern-developer": "modern-developer",
  "cosmic-violet": "creative-developer",
  "creative-developer": "creative-developer",
  "cyber-grid": "modern-developer",
  "minimal-slate": "minimal-professional",
  "minimal-professional": "minimal-professional",
};

export const resolvePortfolioTheme = (themeId: string | null | undefined): PortfolioThemeConfig => {
  const normalized = (themeId ?? "modern-developer").toLowerCase();
  const mappedId = THEME_ALIAS_MAP[normalized] ?? "modern-developer";
  return (
    PORTFOLIO_THEME_LIST.find((theme) => theme.id === mappedId) ??
    PORTFOLIO_THEME_LIST[0]!
  );
};
