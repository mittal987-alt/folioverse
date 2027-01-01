"use client";

import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import Alert from "@mui/material/Alert";
import Button from "@mui/material/Button";
import ToggleButton from "@mui/material/ToggleButton";
import ToggleButtonGroup from "@mui/material/ToggleButtonGroup";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { FullPageLoader } from "@/components/common/FullPageLoader";
import { PortfolioExperience } from "@/components/portfolio/PortfolioExperience";
import { portfolioService } from "@/services/portfolio.service";
import {
  PORTFOLIO_THEME_OPTIONS,
  type PortfolioThemeId,
} from "@/themes/portfolio-themes";
import type { PublicPortfolioData } from "@/types/portfolio";
import { extractApiErrorMessage } from "@/utils/api-error";
import {
  subscribeToPortfolioPreview,
  type PortfolioPreviewDraft,
} from "@/utils/preview-sync";

export default function PortfolioPreviewPage() {
  const searchParams = useSearchParams();
  const requestedTheme = searchParams.get("theme");
  const themeParam: PortfolioThemeId | null =
    PORTFOLIO_THEME_OPTIONS.find((theme) => theme.id === requestedTheme)?.id ?? null;

  const [data, setData] = useState<PublicPortfolioData | null>(null);
  const [viewport, setViewport] = useState<"desktop" | "mobile">("desktop");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const isEmbed = searchParams.get("embed") === "1";

  const applyProfileDraft = (draft: PortfolioPreviewDraft) => {
    setData((current) =>
      current
        ? {
            ...current,
            name: draft.name ?? current.name,
            username: draft.username ?? current.username,
            headline: draft.headline === undefined ? current.headline : draft.headline,
            bio: draft.bio === undefined ? current.bio : draft.bio,
            location: draft.location === undefined ? current.location : draft.location,
            avatar: draft.avatar === undefined ? current.avatar : draft.avatar,
            resumeUrl: draft.resumeUrl === undefined ? current.resumeUrl : draft.resumeUrl,
            publicContactEmail:
              draft.publicContactEmail === undefined
                ? current.publicContactEmail
                : draft.publicContactEmail,
          }
        : current,
    );
  };

  useEffect(() => {
    let active = true;
    portfolioService
      .getPreview()
      .then((preview) => {
        if (active) {
          setData(preview);
          setError(null);
        }
      })
      .catch((err) => {
        if (active) {
          setError(extractApiErrorMessage(err, "Failed to load portfolio preview"));
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(
    () =>
      subscribeToPortfolioPreview((message) => {
        if (message.type === "profile-draft") {
          applyProfileDraft(message.draft);
        } else if (message.type === "portfolio-refresh") {
          setLoading(true);
          portfolioService
            .getPreview()
            .then((preview) => {
              setData(preview);
              setError(null);
            })
            .catch((err) => {
              setError(extractApiErrorMessage(err, "Failed to refresh portfolio preview"));
            })
            .finally(() => setLoading(false));
        }
      }),
    [],
  );

  if (loading) {
    return <FullPageLoader label="Loading portfolio preview..." />;
  }

  if (error || !data) {
    return (
      <div className="space-y-4">
        <Button
          component={Link}
          href="/dashboard/portfolio"
          startIcon={<ArrowBackIcon />}
          size="small"
        >
          Back to Portfolio Editor
        </Button>
        <Alert severity="error">{error ?? "Unable to load preview."}</Alert>
      </div>
    );
  }

  return (
    <div className={isEmbed ? "h-full" : "space-y-4"}>
      {!isEmbed && (
        <div className="flex flex-wrap items-center justify-between gap-3">
        <Button
          component={Link}
          href="/dashboard/portfolio"
          startIcon={<ArrowBackIcon />}
          size="small"
          variant="outlined"
        >
          Back to Portfolio Editor
        </Button>
        <ToggleButtonGroup
          exclusive
          size="small"
          value={viewport}
          aria-label="Preview viewport size"
          onChange={(_event, value: "desktop" | "mobile" | null) => {
            if (value) setViewport(value);
          }}
        >
          <ToggleButton value="desktop">Desktop</ToggleButton>
          <ToggleButton value="mobile">Mobile</ToggleButton>
        </ToggleButtonGroup>
        </div>
      )}

      <div className={isEmbed ? "h-full overflow-hidden rounded-xl border border-slate-800" : "overflow-x-auto rounded-2xl border border-slate-800 bg-slate-950/40 p-2 sm:p-4"}>
        <div
          className={`mx-auto overflow-hidden rounded-xl border border-slate-700 transition-[width] duration-300 ${
            viewport === "mobile" ? "w-[390px] max-w-full" : "w-full"
          }`}
        >
          <PortfolioExperience
            data={data}
            {...(themeParam ? { overrideThemeId: themeParam } : {})}
            isPreview
          />
        </div>
      </div>
    </div>
  );
}
