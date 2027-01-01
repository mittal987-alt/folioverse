"use client";

import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import Brightness4OutlinedIcon from "@mui/icons-material/Brightness4Outlined";
import Brightness7OutlinedIcon from "@mui/icons-material/Brightness7Outlined";
import ExploreOutlinedIcon from "@mui/icons-material/ExploreOutlined";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import IconButton from "@mui/material/IconButton";
import Tooltip from "@mui/material/Tooltip";
import { Canvas } from "@react-three/fiber";
import { PerspectiveCamera } from "@react-three/drei";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { WorkspacePanels } from "@/components/portfolio/WorkspacePanels";
import { useSceneInteraction } from "@/hooks/useSceneInteraction";
import { CameraController } from "@/scenes/DeveloperWorkspace/CameraController";
import { WorkspaceEnvironment } from "@/scenes/DeveloperWorkspace/WorkspaceEnvironment";
import type { PublicPortfolioData } from "@/types/portfolio";
import { SCENE_INTERACTIONS } from "@/types/scene";
import { DEFAULT_THEME_SETTINGS } from "@/themes/developer-workspace-settings";
import type {
  ThemeObjectId,
  ThemeSettings,
} from "@/types/theme-customization";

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

function getRenderQuality() {
  if (typeof window === "undefined") {
    return { pixelRatio: 1, shadowsEnabled: false };
  }

  const isCompact = window.matchMedia("(max-width: 700px)").matches;
  const lowCoreCount =
    navigator.hardwareConcurrency > 0 && navigator.hardwareConcurrency <= 4;
  const ratio = window.devicePixelRatio || 1;
  return {
    pixelRatio: Math.min(ratio, isCompact || lowCoreCount ? 1 : 1.5),
    shadowsEnabled: !isCompact && !lowCoreCount,
  };
}

export default function DeveloperWorkspace({
  data,
  onSwitchTo2D,
  isPreview = false,
  settings = data.themeSettings ?? DEFAULT_THEME_SETTINGS,
  editorMode = false,
  onObjectSelect,
  onTrack,
}: DeveloperWorkspaceProps) {
  const reducedMotion = (useReducedMotion() ?? false) || settings.animations.reducedMotion;
  const [lightingModeOverride, setLightingModeOverride] =
    useState<ThemeSettings["lighting"]["mode"] | null>(null);
  const [welcomeVisible, setWelcomeVisible] = useState(true);
  const [pageVisible, setPageVisible] = useState(true);
  const [{ pixelRatio, shadowsEnabled }] = useState(getRenderQuality);
  const lastWheelTime = useRef(0);
  const overviewTarget = useMemo(
    () => ({
      position: settings.camera.defaultPosition,
      lookAt: settings.camera.lookAt,
    }),
    [settings.camera.defaultPosition, settings.camera.lookAt],
  );
  const {
    selectedSection,
    selectSection,
    returnToOverview,
    cameraTarget,
  } = useSceneInteraction(overviewTarget);
  const lightingMode = lightingModeOverride ?? settings.lighting.mode;
  const track = useCallback<NonNullable<DeveloperWorkspaceProps["onTrack"]>>(
    (eventType, projectId) => {
      onTrack?.(eventType, projectId);
    },
    [onTrack],
  );
  const sceneSettings =
    lightingMode === settings.lighting.mode
      ? settings
      : { ...settings, lighting: { ...settings.lighting, mode: lightingMode } };

  useEffect(() => {
    const updateVisibility = () => setPageVisible(document.visibilityState === "visible");
    const frame = window.requestAnimationFrame(updateVisibility);
    document.addEventListener("visibilitychange", updateVisibility);
    return () => {
      window.cancelAnimationFrame(frame);
      document.removeEventListener("visibilitychange", updateVisibility);
    };
  }, []);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") returnToOverview();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [returnToOverview]);

  const handleSceneWheel = useCallback(
    (event: React.WheelEvent<HTMLDivElement>) => {
      if (
        event.target instanceof HTMLElement &&
        event.target.closest("[data-panel-scroll]")
      ) {
        return;
      }

      if (Math.abs(event.deltaY) < 24 || performance.now() - lastWheelTime.current < 650) {
        return;
      }

      event.preventDefault();
      lastWheelTime.current = performance.now();
      const currentIndex = SCENE_INTERACTIONS.findIndex(
        ({ id }) => id === selectedSection,
      );
      const direction = event.deltaY > 0 ? 1 : -1;
      const nextIndex =
        currentIndex < 0
          ? direction > 0
            ? 0
            : SCENE_INTERACTIONS.length - 1
          : (currentIndex + direction + SCENE_INTERACTIONS.length) %
            SCENE_INTERACTIONS.length;
      selectSection(SCENE_INTERACTIONS[nextIndex]!.id);
    },
    [selectSection, selectedSection],
  );

  return (
    <main
      aria-label={`${data.name}'s interactive developer workspace`}
      onWheel={handleSceneWheel}
      className={`relative isolate overflow-hidden bg-[#101426] text-white ${
        editorMode ? "h-full min-h-[500px]" : "min-h-[100svh]"
      }`}
    >
      <div className="absolute inset-0">
        <Canvas
          camera={{
            position: settings.camera.defaultPosition,
            fov: settings.camera.fieldOfView,
            near: 0.1,
            far: 50,
          }}
          dpr={pixelRatio}
          shadows={shadowsEnabled}
          frameloop={
            pageVisible ? (reducedMotion ? "demand" : "always") : "never"
          }
          gl={{
            antialias: shadowsEnabled,
            powerPreference: "high-performance",
            alpha: false,
          }}
          onPointerMissed={returnToOverview}
        >
          <Suspense fallback={null}>
            <PerspectiveCamera
              makeDefault
              position={settings.camera.defaultPosition}
              fov={settings.camera.fieldOfView}
              near={0.1}
              far={50}
            />
            <WorkspaceEnvironment
              selectedSection={selectedSection}
              reducedMotion={reducedMotion}
              settings={sceneSettings}
              onSelect={selectSection}
              onObjectSelect={onObjectSelect}
            />
            <CameraController
              target={cameraTarget}
              reducedMotion={reducedMotion}
              settings={settings.camera}
            />
          </Suspense>
        </Canvas>
      </div>

      {!editorMode && (
        <header className="pointer-events-none absolute inset-x-0 top-0 z-10 flex items-start justify-between gap-3 p-3 sm:p-6">
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className="pointer-events-auto max-w-[min(70vw,28rem)] rounded-2xl border border-white/10 bg-slate-950/75 px-4 py-3 shadow-xl backdrop-blur-md"
        >
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-violet-300">
            FolioVerse · Developer Workspace
          </p>
          <h1 className="mt-1 truncate text-base font-bold sm:text-xl">{data.name}</h1>
          {data.headline && (
            <p className="mt-0.5 truncate text-xs text-slate-300 sm:text-sm">{data.headline}</p>
          )}
          {isPreview && (
            <Chip
              size="small"
              label="Owner preview"
              color="warning"
              variant="outlined"
              className="mt-2"
            />
          )}
        </motion.div>

        <div className="pointer-events-auto flex shrink-0 items-center gap-1.5 rounded-2xl border border-white/10 bg-slate-950/75 p-1.5 shadow-xl backdrop-blur-md">
          <Tooltip
            title={
              lightingMode === "day"
                ? "Switch to night lighting"
                : "Switch to day lighting"
            }
          >
            <IconButton
              aria-label={
                lightingMode === "day"
                  ? "Switch to night lighting"
                  : "Switch to day lighting"
              }
              onClick={() =>
                setLightingModeOverride(lightingMode === "day" ? "night" : "day")
              }
              color="inherit"
              size="small"
            >
              {lightingMode === "day" ? (
                <Brightness4OutlinedIcon fontSize="small" />
              ) : (
                <Brightness7OutlinedIcon fontSize="small" />
              )}
            </IconButton>
          </Tooltip>
          <Button
            onClick={onSwitchTo2D}
            size="small"
            variant="outlined"
            className="whitespace-nowrap border-slate-500 px-2 text-[11px] text-slate-100 sm:px-3 sm:text-xs"
          >
            View 2D
          </Button>
        </div>
        </header>
      )}

      {!editorMode && welcomeVisible && !selectedSection && (
        <motion.section
          initial={reducedMotion ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="pointer-events-none absolute left-3 top-32 z-10 max-w-xs sm:left-6 sm:top-36"
        >
          <div className="pointer-events-auto rounded-2xl border border-violet-300/20 bg-slate-950/70 p-4 shadow-xl backdrop-blur-md">
            <div className="flex items-center gap-2 text-violet-200">
              <ExploreOutlinedIcon fontSize="small" />
              <h2 className="text-sm font-semibold">Explore the workspace</h2>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-slate-300">
              Select an object or use the section controls. Scroll to move between
              highlights; press Escape to return to the overview.
            </p>
            <Button
              onClick={() => setWelcomeVisible(false)}
              size="small"
              className="mt-2 text-violet-200"
            >
              Got it
            </Button>
          </div>
        </motion.section>
      )}

      <nav
        aria-label="Workspace sections"
        className="pointer-events-none absolute inset-x-0 bottom-3 z-10 flex justify-center px-2 sm:bottom-6"
      >
        <div className="pointer-events-auto flex max-w-full gap-1.5 overflow-x-auto rounded-2xl border border-white/10 bg-slate-950/80 p-2 shadow-2xl backdrop-blur-md">
          {SCENE_INTERACTIONS.map(({ id, label }) => (
            <Button
              key={id}
              onClick={() => {
                selectSection(id);
                setWelcomeVisible(false);
              }}
              aria-pressed={selectedSection === id}
              variant={selectedSection === id ? "contained" : "text"}
              size="small"
              className="min-w-max text-[11px] text-slate-100 sm:text-xs"
            >
              {label}
            </Button>
          ))}
          {selectedSection && (
            <Button
              onClick={returnToOverview}
              startIcon={<ArrowBackIcon fontSize="small" />}
              size="small"
              variant="outlined"
              className="min-w-max border-slate-500 text-[11px] text-slate-100"
            >
              Overview
            </Button>
          )}
        </div>
      </nav>

      <AnimatePresence>
        {!editorMode && selectedSection && (
          <WorkspacePanels
            key={selectedSection}
            data={data}
            section={selectedSection}
            reducedMotion={reducedMotion}
            isPreview={isPreview}
            onClose={returnToOverview}
            onTrack={track}
          />
        )}
      </AnimatePresence>
      <p className="sr-only" aria-live="polite">
        {selectedSection
          ? `${SCENE_INTERACTIONS.find(({ id }) => id === selectedSection)?.label} panel open`
          : "Workspace overview"}
      </p>
    </main>
  );
}
