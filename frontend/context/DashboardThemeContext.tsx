"use client";

import { ThemeProvider } from "@mui/material/styles";
import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  DASHBOARD_PALETTES,
  buildDashboardTheme,
  type DashboardPaletteId,
} from "@/theme/theme";

const STORAGE_KEY = "folioverse_dashboard_palette";

interface DashboardThemeContextValue {
  paletteId: DashboardPaletteId;
  setPaletteId: (id: DashboardPaletteId) => void;
}

const DashboardThemeContext = createContext<DashboardThemeContextValue | undefined>(
  undefined,
);

const readStoredPalette = (): DashboardPaletteId => {
  if (typeof window === "undefined") return "ocean-cyan";
  const stored = window.localStorage.getItem(STORAGE_KEY) as DashboardPaletteId | null;
  if (stored && DASHBOARD_PALETTES.some((p) => p.id === stored)) {
    return stored;
  }
  return "ocean-cyan";
};

export function DashboardThemeProvider({ children }: { children: ReactNode }) {
  const [paletteId, setPaletteState] = useState<DashboardPaletteId>(readStoredPalette);

  const setPaletteId = useCallback((id: DashboardPaletteId) => {
    setPaletteState(id);
    if (typeof window !== "undefined") {
      window.localStorage.setItem(STORAGE_KEY, id);
    }
  }, []);

  const muiTheme = useMemo(() => buildDashboardTheme(paletteId), [paletteId]);
  const value = useMemo(
    () => ({ paletteId, setPaletteId }),
    [paletteId, setPaletteId],
  );

  return (
    <DashboardThemeContext.Provider value={value}>
      <ThemeProvider theme={muiTheme}>{children}</ThemeProvider>
    </DashboardThemeContext.Provider>
  );
}

export function useDashboardTheme(): DashboardThemeContextValue {
  const context = useContext(DashboardThemeContext);
  if (!context) {
    throw new Error("useDashboardTheme must be used within a DashboardThemeProvider");
  }
  return context;
}
