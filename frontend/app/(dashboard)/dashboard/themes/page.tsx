"use client";

import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import Alert from "@mui/material/Alert";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Chip from "@mui/material/Chip";
import Skeleton from "@mui/material/Skeleton";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { useToast } from "@/context/ToastContext";
import { useAuth } from "@/hooks/useAuth";
import { portfolioService } from "@/services/portfolio.service";
import { themeService } from "@/services/theme.service";
import {
  PORTFOLIO_THEME_OPTIONS,
  DEVELOPER_WORKSPACE_THEME_ID,
  resolvePortfolioTheme,
} from "@/themes/portfolio-themes";
import type { Portfolio } from "@/types/dashboard";
import type { ThemeCatalogEntry } from "@/types/theme-customization";
import { extractApiErrorMessage } from "@/utils/api-error";

export default function ThemesPage() {
  const { refreshSession } = useAuth();
  const { showToast } = useToast();
  const [portfolio, setPortfolio] = useState<Portfolio | null>(null);
  const [themes, setThemes] = useState<ThemeCatalogEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [applyingId, setApplyingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [portfolioData, catalog] = await Promise.all([
        portfolioService.get(),
        themeService.getCatalog(),
      ]);
      setPortfolio(portfolioData);
      setThemes(catalog);
    } catch (err) {
      setError(extractApiErrorMessage(err, "Failed to load theme gallery"));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    Promise.all([portfolioService.get(), themeService.getCatalog()])
      .then(([portfolioData, catalog]) => {
        if (!active) return;
        setPortfolio(portfolioData);
        setThemes(catalog);
      })
      .catch((err: unknown) => {
        if (active) {
          setError(extractApiErrorMessage(err, "Failed to load theme gallery"));
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleApplyTheme = async (themeId: string) => {
    setApplyingId(themeId);
    try {
      const updated = await portfolioService.update({ theme: themeId });
      setPortfolio(updated);
      await refreshSession();
      showToast("Theme updated successfully", "success");
    } catch (err) {
      showToast(extractApiErrorMessage(err, "Failed to apply theme"), "error");
    } finally {
      setApplyingId(null);
    }
  };

  const activeThemeId =
    portfolio?.theme === DEVELOPER_WORKSPACE_THEME_ID
      ? DEVELOPER_WORKSPACE_THEME_ID
      : resolvePortfolioTheme(portfolio?.theme).id;
  const twoDimensionalThemes = PORTFOLIO_THEME_OPTIONS.filter(
    ({ id }) => id !== DEVELOPER_WORKSPACE_THEME_ID,
  );

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-2xl font-bold tracking-tight text-slate-50">
          Theme Gallery
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          Explore portfolio layouts and immersive environments. Only finished
          themes can be previewed or selected.
        </p>
      </header>

      {error && (
        <Alert
          severity="error"
          action={
            <Button color="inherit" size="small" onClick={() => void loadData()}>
              Retry
            </Button>
          }
        >
          {error}
        </Alert>
      )}

      <section className="space-y-4">
        <div>
          <h2 className="text-lg font-semibold text-slate-100">3D environments</h2>
          <p className="text-xs text-slate-400">
            Customize and publish the Developer Workspace in the visual editor.
            Other environments are concept previews only.
          </p>
        </div>
        {loading ? (
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
            {[1, 2, 3, 4].map((item) => (
              <Skeleton key={item} variant="rounded" height={330} />
            ))}
          </div>
        ) : (
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
            {themes.map((theme) => {
              const isActive = activeThemeId === theme.id;
              const available = theme.status === "available";
              return (
                <Card key={theme.id} elevation={0} className="overflow-hidden">
                  <div className="relative aspect-[5/3] bg-slate-900">
                    <Image
                      src={theme.previewImage}
                      alt={`${theme.name} ${available ? "environment preview" : "concept artwork"}`}
                      fill
                      sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 25vw"
                      className="object-cover"
                    />
                    {!available && (
                      <Chip
                        label="Concept · coming soon"
                        size="small"
                        className="absolute left-3 top-3 bg-slate-950/85 text-white"
                      />
                    )}
                  </div>
                  <CardContent className="flex h-full flex-col gap-3 p-5">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="font-semibold text-slate-100">{theme.name}</h3>
                        <p className="mt-0.5 text-xs text-violet-300">
                          {theme.category}
                        </p>
                      </div>
                      {isActive && (
                        <Chip
                          icon={<CheckCircleIcon fontSize="small" />}
                          label="Active"
                          size="small"
                          color="primary"
                          variant="outlined"
                        />
                      )}
                    </div>
                    <p className="min-h-12 text-xs leading-relaxed text-slate-400">
                      {theme.description}
                    </p>
                    <div className="mt-auto flex flex-wrap gap-2">
                      {available ? (
                        <>
                          <Button
                            component={Link}
                            href="/dashboard/portfolio/preview?theme=developer-workspace-3d"
                            variant="outlined"
                            size="small"
                            startIcon={<VisibilityOutlinedIcon fontSize="small" />}
                          >
                            Preview
                          </Button>
                          <Button
                            component={Link}
                            href="/dashboard/editor"
                            variant="contained"
                            size="small"
                          >
                            {isActive ? "Customize" : "Select & customize"}
                          </Button>
                        </>
                      ) : (
                        <Button size="small" variant="outlined" disabled>
                          Preview unavailable
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </section>

      <section className="space-y-4">
        <div>
          <h2 className="text-lg font-semibold text-slate-100">2D portfolio layouts</h2>
          <p className="text-xs text-slate-400">
            Existing 2D themes remain available and continue using your profile
            content.
          </p>
        </div>
        <div className="grid gap-5 md:grid-cols-3">
          {twoDimensionalThemes.map((theme) => {
            const isActive = activeThemeId === theme.id;
            return (
              <Card key={theme.id} elevation={0}>
                <CardContent className="flex h-full flex-col gap-4 p-5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5">
                      {theme.swatches.map((hex) => (
                        <span
                          key={hex}
                          className="h-5 w-5 rounded-full ring-1 ring-white/25"
                          style={{ backgroundColor: hex }}
                        />
                      ))}
                    </div>
                    {isActive && (
                      <Chip label="Active" size="small" color="primary" variant="outlined" />
                    )}
                  </div>
                  <div>
                    <h3 className="font-semibold text-slate-100">{theme.name}</h3>
                    <p className="text-xs text-violet-300">{theme.tagline}</p>
                  </div>
                  <p className="text-xs leading-relaxed text-slate-400">
                    {theme.description}
                  </p>
                  <div className="mt-auto flex flex-wrap gap-2">
                    <Button
                      variant={isActive ? "outlined" : "contained"}
                      size="small"
                      disabled={isActive || applyingId === theme.id}
                      onClick={() => void handleApplyTheme(theme.id)}
                    >
                      {isActive
                        ? "Selected"
                        : applyingId === theme.id
                          ? "Applying..."
                          : "Select theme"}
                    </Button>
                    <Button
                      component={Link}
                      href={`/dashboard/portfolio/preview?theme=${theme.id}`}
                      variant="outlined"
                      size="small"
                      startIcon={<VisibilityOutlinedIcon fontSize="small" />}
                    >
                      Preview
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </section>
    </div>
  );
}
