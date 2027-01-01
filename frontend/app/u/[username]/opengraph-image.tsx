import { ImageResponse } from "next/og";
import { portfolioService } from "@/services/portfolio.service";
import { resolvePortfolioTheme } from "@/themes/portfolio-themes";

export const size = {
  width: 1200,
  height: 630,
};

export const contentType = "image/png";

export default async function PortfolioOpenGraphImage({
  params,
}: {
  params: Promise<{ username: string }>;
}) {
  const { username } = await params;

  let name = `@${username}`;
  let headline = "Interactive Developer Portfolio";
  let skills: string[] = [];
  let accent = "#8B5CF6";
  let background = "#070B19";

  try {
    const data = await portfolioService.getPublicByUsername(username);
    if (data) {
      name = data.name;
      headline = data.headline ?? headline;
      skills = data.skills.slice(0, 4).map((s) => s.name);
      const theme = resolvePortfolioTheme(data.portfolio.theme);
      background = theme.swatches[0];
      accent = theme.swatches[1];
    }
  } catch {
    // Use fallback branding when API is unavailable during build/render.
  }

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px",
          backgroundColor: background,
          color: "#F8FAFC",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "14px",
            fontSize: "24px",
            fontWeight: 700,
            color: accent,
          }}
        >
          <span>FolioVerse 3D</span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          <div style={{ fontSize: "64px", fontWeight: 800, lineHeight: 1.1 }}>
            {name}
          </div>
          <div style={{ fontSize: "30px", color: "#CBD5E1", maxWidth: "960px" }}>
            {headline}
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", gap: "12px" }}>
            {skills.map((skill) => (
              <div
                key={skill}
                style={{
                  padding: "8px 18px",
                  borderRadius: "999px",
                  border: `1px solid ${accent}`,
                  fontSize: "20px",
                  color: "#E2E8F0",
                }}
              >
                {skill}
              </div>
            ))}
          </div>

          <div style={{ fontSize: "22px", color: "#94A3B8" }}>
            folioverse.dev/u/{username}
          </div>
        </div>
      </div>
    ),
    size,
  );
}
