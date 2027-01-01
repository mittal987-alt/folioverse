import { api } from "@/services/api";
import type { ApiSuccessResponse } from "@/types/auth";
import type {
  ThemeCatalogEntry,
  ThemeSettings,
  ThemeSettingsSnapshot,
} from "@/types/theme-customization";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000/api";

export const themeService = {
  async getCatalog(): Promise<ThemeCatalogEntry[]> {
    const response = await fetch(`${API_BASE_URL}/themes`, { cache: "no-store" });
    if (!response.ok) throw new Error(`Failed to load themes (${response.status})`);
    const result = (await response.json()) as ApiSuccessResponse<{
      themes: ThemeCatalogEntry[];
    }>;
    return result.data.themes;
  },

  async getTheme(themeId: string): Promise<ThemeCatalogEntry> {
    const response = await api.get<ApiSuccessResponse<{ theme: ThemeCatalogEntry }>>(
      `/themes/${encodeURIComponent(themeId)}`,
    );
    return response.data.data.theme;
  },

  async getSettings(): Promise<ThemeSettingsSnapshot> {
    const response = await api.get<
      ApiSuccessResponse<{ settings: ThemeSettingsSnapshot }>
    >("/portfolio/theme-settings");
    return response.data.data.settings;
  },

  async updateSettings(settings: ThemeSettings): Promise<ThemeSettingsSnapshot> {
    const response = await api.put<
      ApiSuccessResponse<{ settings: ThemeSettingsSnapshot }>
    >("/portfolio/theme-settings", settings);
    return response.data.data.settings;
  },

  async resetSettings(): Promise<ThemeSettingsSnapshot> {
    const response = await api.post<
      ApiSuccessResponse<{ settings: ThemeSettingsSnapshot }>
    >("/portfolio/theme-settings/reset");
    return response.data.data.settings;
  },

  async publishSettings(): Promise<ThemeSettingsSnapshot> {
    const response = await api.post<
      ApiSuccessResponse<{ settings: ThemeSettingsSnapshot }>
    >("/portfolio/theme-settings/publish");
    return response.data.data.settings;
  },
};
