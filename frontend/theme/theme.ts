import { createTheme, type Theme } from "@mui/material/styles";

export type DashboardPaletteId =
  | "midnight-violet"
  | "ocean-cyan"
  | "emerald-matrix"
  | "crimson-ember";

export interface DashboardPalettePreset {
  id: DashboardPaletteId;
  name: string;
  primary: string;
  primaryLight: string;
  primaryDark: string;
  secondary: string;
  backgroundDefault: string;
  backgroundPaper: string;
  surfaceRgba: string;
  hoverShadowRgba: string;
}

export const DASHBOARD_PALETTES: DashboardPalettePreset[] = [
  {
    id: "midnight-violet",
    name: "Midnight Violet",
    primary: "#8B5CF6",
    primaryLight: "#A78BFA",
    primaryDark: "#7C3AED",
    secondary: "#38BDF8",
    backgroundDefault: "#070B19",
    backgroundPaper: "#0E152B",
    surfaceRgba: "rgba(14, 21, 43, 0.85)",
    hoverShadowRgba: "rgba(139, 92, 246, 0.45)",
  },
  {
    id: "ocean-cyan",
    name: "Ocean Cyan",
    primary: "#06B6D4",
    primaryLight: "#22D3EE",
    primaryDark: "#0891B2",
    secondary: "#818CF8",
    backgroundDefault: "#050D1A",
    backgroundPaper: "#0A192F",
    surfaceRgba: "rgba(10, 25, 47, 0.85)",
    hoverShadowRgba: "rgba(6, 182, 212, 0.45)",
  },
  {
    id: "emerald-matrix",
    name: "Emerald Matrix",
    primary: "#10B981",
    primaryLight: "#34D399",
    primaryDark: "#059669",
    secondary: "#38BDF8",
    backgroundDefault: "#04100C",
    backgroundPaper: "#091F18",
    surfaceRgba: "rgba(9, 31, 24, 0.85)",
    hoverShadowRgba: "rgba(16, 185, 129, 0.45)",
  },
  {
    id: "crimson-ember",
    name: "Crimson Ember",
    primary: "#F43F5E",
    primaryLight: "#FB7185",
    primaryDark: "#E11D48",
    secondary: "#F59E0B",
    backgroundDefault: "#12070D",
    backgroundPaper: "#1F0D16",
    surfaceRgba: "rgba(31, 13, 22, 0.85)",
    hoverShadowRgba: "rgba(244, 63, 94, 0.45)",
  },
];

export const getDashboardPalette = (id: DashboardPaletteId): DashboardPalettePreset =>
  DASHBOARD_PALETTES.find((p) => p.id === id) ?? DASHBOARD_PALETTES[0]!;

export const buildDashboardTheme = (id: DashboardPaletteId): Theme => {
  const p = getDashboardPalette(id);

  return createTheme({
    palette: {
      mode: "dark",
      primary: {
        main: p.primary,
        light: p.primaryLight,
        dark: p.primaryDark,
        contrastText: "#FFFFFF",
      },
      secondary: {
        main: p.secondary,
        light: p.secondary,
        dark: p.primaryDark,
        contrastText: "#070B19",
      },
      background: {
        default: p.backgroundDefault,
        paper: p.backgroundPaper,
      },
      text: {
        primary: "#F8FAFC",
        secondary: "#94A3B8",
      },
      divider: "rgba(148, 163, 184, 0.16)",
      error: {
        main: "#F43F5E",
      },
      success: {
        main: "#10B981",
      },
      warning: {
        main: "#F59E0B",
      },
    },
    typography: {
      fontFamily: "var(--font-geist-sans), ui-sans-serif, system-ui, sans-serif",
      h1: { fontWeight: 700, letterSpacing: "-0.025em" },
      h2: { fontWeight: 700, letterSpacing: "-0.02em" },
      h3: { fontWeight: 600, letterSpacing: "-0.015em" },
      button: {
        textTransform: "none",
        fontWeight: 600,
      },
    },
    shape: {
      borderRadius: 12,
    },
    components: {
      MuiButton: {
        styleOverrides: {
          root: {
            borderRadius: 10,
            paddingTop: 10,
            paddingBottom: 10,
            boxShadow: "none",
            "&:hover": {
              boxShadow: `0 8px 24px -6px ${p.hoverShadowRgba}`,
            },
          },
        },
      },
      MuiCard: {
        styleOverrides: {
          root: {
            backgroundImage: "none",
            backgroundColor: p.surfaceRgba,
            border: "1px solid rgba(148, 163, 184, 0.14)",
            backdropFilter: "blur(16px)",
          },
        },
      },
      MuiOutlinedInput: {
        styleOverrides: {
          root: {
            borderRadius: 10,
            backgroundColor: "rgba(7, 11, 25, 0.6)",
            "& .MuiOutlinedInput-notchedOutline": {
              borderColor: "rgba(148, 163, 184, 0.22)",
            },
            "&:hover .MuiOutlinedInput-notchedOutline": {
              borderColor: p.primaryLight,
            },
            "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
              borderColor: p.primary,
            },
          },
        },
      },
      MuiAlert: {
        styleOverrides: {
          root: {
            borderRadius: 10,
          },
        },
      },
    },
  });
};

export const theme = buildDashboardTheme("midnight-violet");
