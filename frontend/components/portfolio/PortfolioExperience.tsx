"use client";

import Alert from "@mui/material/Alert";
import Avatar from "@mui/material/Avatar";
import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import FormatQuoteOutlinedIcon from "@mui/icons-material/FormatQuoteOutlined";
import ViewInArOutlinedIcon from "@mui/icons-material/ViewInArOutlined";
import dynamic from "next/dynamic";
import { Component, useEffect, useState, type ReactNode } from "react";
import { PortfolioRenderer } from "@/components/portfolio/PortfolioRenderer";
import { PortfolioAnalyticsConsent } from "@/components/portfolio/PortfolioAnalyticsConsent";
import { trackPortfolioEvent } from "@/services/analytics.service";
import { SceneLoader } from "@/components/3d/SceneLoader";
import {
  DEVELOPER_WORKSPACE_THEME_ID,
  type PortfolioThemeId,
} from "@/themes/portfolio-themes";
import type { PublicPortfolioData } from "@/types/portfolio";
import type { ThemeObjectId, ThemeSettings } from "@/types/theme-customization";
import { PortfolioTestimonialForm } from "@/components/portfolio/PortfolioTestimonialForm";

interface DeveloperWorkspaceProps {
  data: PublicPortfolioData;
  onSwitchTo2D: () => void;
  isPreview?: boolean;
  settings?: ThemeSettings;
  editorMode?: boolean;
  onObjectSelect?: (objectId: ThemeObjectId) => void;
  onTrack?: (
    eventType: "PROJECT_CLICK" | "RESUME_DOWNLOAD" | "CONTACT_CLICK" | "SOCIAL_LINK_CLICK",
    projectId?: string,
  ) => void;
}

const DeveloperWorkspace = dynamic<DeveloperWorkspaceProps>(
  () => import("@/scenes/DeveloperWorkspace/DeveloperWorkspace"),
  {
    ssr: false,
    loading: () => <SceneLoader />,
  },
);

interface PortfolioExperienceProps {
  data: PublicPortfolioData;
  overrideThemeId?: PortfolioThemeId;
  isPreview?: boolean;
  themeSettings?: ThemeSettings;
  editorMode?: boolean;
  onObjectSelect?: (objectId: ThemeObjectId) => void;
}

function supportsWebGL(): boolean {
  const canvas = document.createElement("canvas");
  try {
    return Boolean(
      canvas.getContext("webgl2") ||
        canvas.getContext("webgl") ||
        canvas.getContext("experimental-webgl"),
    );
  } catch (error) {
    console.warn("WebGL capability check failed", error);
    return false;
  }
}

function SceneFallback({
  onTryAgain,
  onReturnTo2D,
}: {
  onTryAgain: () => void;
  onReturnTo2D: () => void;
}) {
  return (
    <main className="flex min-h-[100svh] flex-col items-center justify-center gap-4 bg-[#070B19] px-4 text-center text-white">
      <Alert severity="warning" className="max-w-lg text-left">
        The interactive workspace could not start in this browser. Your portfolio
        is still available in the accessible 2D view.
      </Alert>
      <div className="flex flex-wrap justify-center gap-3">
        <Button onClick={onTryAgain} variant="outlined">
          Try 3D again
        </Button>
        <Button onClick={onReturnTo2D} variant="contained">
          Continue in 2D
        </Button>
      </div>
    </main>
  );
}

class SceneErrorBoundary extends Component<
  {
    children: ReactNode;
    onError: () => void;
  },
  { hasError: boolean }
> {
  state = { hasError: false };

  static getDerivedStateFromError(): { hasError: boolean } {
    return { hasError: true };
  }

  componentDidCatch(error: Error): void {
    console.error("Developer workspace render failed:", error);
    this.props.onError();
  }

  render() {
    return this.state.hasError ? null : this.props.children;
  }
}

export function PortfolioExperience({
  data,
  overrideThemeId,
  isPreview = false,
  themeSettings,
  editorMode = false,
  onObjectSelect,
}: PortfolioExperienceProps) {
  const requestedTheme = overrideThemeId ?? data.portfolio.theme;
  const is3DTheme = requestedTheme === DEVELOPER_WORKSPACE_THEME_ID;
  const [force3D, setForce3D] = useState(false);
  const [use2D, setUse2D] = useState(false);
  const [webglAvailable, setWebglAvailable] = useState<boolean | null>(null);
  const [sceneFailed, setSceneFailed] = useState(false);
  const [testimonialsOpen, setTestimonialsOpen] = useState(false);
  const show3D = is3DTheme || force3D;

  useEffect(() => {
    if (!show3D) return;
    const frame = window.requestAnimationFrame(() => {
      setWebglAvailable(supportsWebGL());
    });
    return () => window.cancelAnimationFrame(frame);
  }, [show3D]);

  const switchTo2D = () => {
    if (force3D && !is3DTheme) {
      setForce3D(false);
    } else {
      setUse2D(true);
    }
  };
  const try3DAgain = () => {
    setSceneFailed(false);
    setUse2D(false);
  };
  const track = (
    eventType: "PROJECT_CLICK" | "RESUME_DOWNLOAD" | "CONTACT_CLICK" | "SOCIAL_LINK_CLICK",
    projectId?: string,
  ) => {
    if (!isPreview) void trackPortfolioEvent(data.username, eventType, projectId);
  };

  if (!show3D) {
    return (
      <>
        <PortfolioAnalyticsConsent username={data.username} isPreview={isPreview} />
        <PortfolioRenderer
          data={data}
          {...(overrideThemeId ? { overrideThemeId } : {})}
          isPreview={isPreview}
        />
        {!editorMode && (
          <Button
            variant="contained"
            startIcon={<ViewInArOutlinedIcon />}
            onClick={() => {
              setSceneFailed(false);
              setUse2D(false);
              setForce3D(true);
            }}
            sx={{ position: "fixed", right: 20, bottom: 20, zIndex: 1200 }}
          >
            3D View
          </Button>
        )}
      </>
    );
  }

  if (use2D) {
    return (
      <div>
        <PortfolioAnalyticsConsent username={data.username} isPreview={isPreview} />
        <div className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-violet-500/30 bg-slate-950 px-4 py-2 text-sm text-slate-100">
          <span>Viewing the 2D fallback</span>
          <Button size="small" variant="outlined" onClick={try3DAgain}>
            Return to 3D
          </Button>
        </div>
        <PortfolioRenderer
          data={data}
          overrideThemeId="modern-developer"
          isPreview={isPreview}
        />
      </div>
    );
  }

  if (webglAvailable === null) return <SceneLoader />;
  if (!webglAvailable || sceneFailed) {
    return (
      <SceneFallback
        onTryAgain={() => {
          setWebglAvailable(supportsWebGL());
          try3DAgain();
        }}
        onReturnTo2D={switchTo2D}
      />
    );
  }

  return (
    <>
      <PortfolioAnalyticsConsent username={data.username} isPreview={isPreview} />
      <SceneErrorBoundary onError={() => setSceneFailed(true)}>
        <div className="relative">
          <DeveloperWorkspace
            data={data}
            onSwitchTo2D={switchTo2D}
            isPreview={isPreview}
            {...(themeSettings ? { settings: themeSettings } : {})}
            editorMode={editorMode}
            {...(onObjectSelect ? { onObjectSelect } : {})}
            onTrack={track}
          />
          <Button
            variant="contained"
            startIcon={<FormatQuoteOutlinedIcon />}
            onClick={() => setTestimonialsOpen(true)}
            sx={{ position: "fixed", right: 20, bottom: 20, zIndex: 1200 }}
          >
            Testimonials
          </Button>
        </div>
      </SceneErrorBoundary>
      <Dialog open={testimonialsOpen} onClose={() => setTestimonialsOpen(false)} fullWidth maxWidth="md">
        <DialogTitle>Testimonials</DialogTitle>
        <DialogContent className="space-y-5">
          {data.testimonials.length > 0 ? (
            <div className="grid gap-3 md:grid-cols-2">
              {data.testimonials.map((testimonial) => (
                <div key={testimonial.id} className="space-y-3 rounded-xl border border-slate-700 p-4">
                  <div className="flex items-center gap-3">
                    <Avatar src={testimonial.avatarUrl ?? undefined} sx={{ width: 40, height: 40, bgcolor: "#7C3AED" }}>
                      {testimonial.authorName[0]}
                    </Avatar>
                    <div>
                      <p className="font-semibold">{testimonial.authorName}</p>
                      {(testimonial.authorRole || testimonial.authorCompany) && (
                        <p className="text-xs text-slate-400">
                          {[testimonial.authorRole, testimonial.authorCompany].filter(Boolean).join(" · ")}
                        </p>
                      )}
                    </div>
                  </div>
                  <blockquote className="text-sm leading-relaxed text-slate-300">“{testimonial.message}”</blockquote>
                </div>
              ))}
            </div>
          ) : (
            <Alert severity="info">No approved testimonials yet.</Alert>
          )}
          <PortfolioTestimonialForm username={data.username} isPreview={isPreview} />
        </DialogContent>
      </Dialog>
    </>
  );
}
