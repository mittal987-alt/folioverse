import { NotFoundError } from "../utils/errors.js";
import { DEVELOPER_WORKSPACE_THEME_ID } from "../validators/theme-settings.validator.js";

export const themeCatalog = [
  {
    id: DEVELOPER_WORKSPACE_THEME_ID,
    name: "Developer Workspace",
    description:
      "A warm, interactive 3D workspace that presents portfolio sections as objects in a room.",
    category: "Workspace",
    status: "available",
    previewImage: "/themes/developer-workspace.svg",
  },
  {
    id: "floating-islands",
    name: "Floating Islands",
    description: "Concept preview. This environment is not available to select yet.",
    category: "Fantasy",
    status: "coming-soon",
    previewImage: "/themes/floating-islands-concept.svg",
  },
  {
    id: "space-station",
    name: "Space Station",
    description: "Concept preview. This environment is not available to select yet.",
    category: "Sci-fi",
    status: "coming-soon",
    previewImage: "/themes/space-station-concept.svg",
  },
  {
    id: "futuristic-city",
    name: "Futuristic City",
    description: "Concept preview. This environment is not available to select yet.",
    category: "Sci-fi",
    status: "coming-soon",
    previewImage: "/themes/futuristic-city-concept.svg",
  },
] as const;

export const getThemeCatalog = () => themeCatalog;

export const getThemeCatalogEntry = (themeId: string) => {
  const theme = themeCatalog.find((entry) => entry.id === themeId);
  if (!theme) {
    throw new NotFoundError("Theme not found", "THEME_NOT_FOUND");
  }
  return theme;
};
