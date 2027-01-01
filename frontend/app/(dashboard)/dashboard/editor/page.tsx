"use client";

import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import CheckIcon from "@mui/icons-material/Check";
import CloseIcon from "@mui/icons-material/Close";
import RedoIcon from "@mui/icons-material/Redo";
import RestartAltIcon from "@mui/icons-material/RestartAlt";
import SaveIcon from "@mui/icons-material/Save";
import UndoIcon from "@mui/icons-material/Undo";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import Alert from "@mui/material/Alert";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import CircularProgress from "@mui/material/CircularProgress";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import Divider from "@mui/material/Divider";
import FormControl from "@mui/material/FormControl";
import FormControlLabel from "@mui/material/FormControlLabel";
import IconButton from "@mui/material/IconButton";
import InputLabel from "@mui/material/InputLabel";
import MenuItem from "@mui/material/MenuItem";
import Select from "@mui/material/Select";
import Slider from "@mui/material/Slider";
import Switch from "@mui/material/Switch";
import Tab from "@mui/material/Tab";
import Tabs from "@mui/material/Tabs";
import Tooltip from "@mui/material/Tooltip";
import Typography from "@mui/material/Typography";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { PortfolioExperience } from "@/components/portfolio/PortfolioExperience";
import { useToast } from "@/context/ToastContext";
import { useThemeSettingsHistory } from "@/hooks/useThemeSettingsHistory";
import { portfolioService } from "@/services/portfolio.service";
import { themeService } from "@/services/theme.service";
import {
  COLOR_PALETTES,
  DEFAULT_THEME_SETTINGS,
  ENVIRONMENT_PRESETS,
} from "@/themes/developer-workspace-settings";
import type { PublicPortfolioData } from "@/types/portfolio";
import type {
  ThemeObjectId,
  ThemeSettings,
  ThemeSettingsSnapshot,
  WorkspaceObjectSettings,
} from "@/types/theme-customization";
import { themeSettingsSchema } from "@/validators/theme-settings";
import { extractApiErrorMessage } from "@/utils/api-error";

type EditorTab = "environment" | "lighting" | "colors" | "objects" | "animation" | "camera";
type VectorAxis = 0 | 1 | 2;

const EDITOR_TABS: { id: EditorTab; label: string }[] = [
  { id: "environment", label: "Environment" },
  { id: "lighting", label: "Lighting" },
  { id: "colors", label: "Colors" },
  { id: "objects", label: "Objects" },
  { id: "animation", label: "Animation" },
  { id: "camera", label: "Camera" },
];

const OBJECT_LABELS: Record<ThemeObjectId, string> = {
  desk: "Desk",
  laptop: "Laptop",
  monitor: "Monitor",
  bookshelf: "Bookshelf",
  plants: "Plants",
  decorations: "Decorative objects",
  wallFrames: "Wall frames",
};

function ColorInput({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <label className="flex items-center justify-between gap-3 text-xs text-slate-300">
      <span>{label}</span>
      <span className="flex items-center gap-2">
        <input
          aria-label={label}
          type="color"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className="h-8 w-10 cursor-pointer rounded border-0 bg-transparent p-0"
        />
        <span className="w-[4.5rem] font-mono text-[10px] uppercase text-slate-400">
          {value}
        </span>
      </span>
    </label>
  );
}

function RangeControl({
  label,
  value,
  min,
  max,
  step,
  onChange,
  valueLabel,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (value: number) => void;
  valueLabel?: (value: number) => string;
}) {
  return (
    <div className="space-y-1">
      <div className="flex justify-between gap-2 text-xs text-slate-300">
        <span>{label}</span>
        <span className="font-mono text-slate-400">
          {valueLabel ? valueLabel(value) : value.toFixed(2)}
        </span>
      </div>
      <Slider
        size="small"
        value={value}
        min={min}
        max={max}
        step={step ?? 0.01}
        onChange={(_event, nextValue) => {
          if (typeof nextValue === "number") onChange(nextValue);
        }}
        aria-label={label}
      />
    </div>
  );
}

function SectionTitle({ children }: { children: string }) {
  return (
    <Typography variant="subtitle2" className="font-semibold text-slate-100">
      {children}
    </Typography>
  );
}

export default function ThemeEditorPage() {
  const { showToast } = useToast();
  const history = useThemeSettingsHistory(DEFAULT_THEME_SETTINGS);
  const {
    settings,
    update: updateHistory,
    replace: replaceHistory,
    undo,
    redo,
    canUndo,
    canRedo,
  } = history;
  const [snapshot, setSnapshot] = useState<ThemeSettingsSnapshot | null>(null);
  const [portfolio, setPortfolio] = useState<PublicPortfolioData | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [tab, setTab] = useState<EditorTab>("environment");
  const [selectedObject, setSelectedObject] = useState<ThemeObjectId>("desk");
  const [previewMode, setPreviewMode] = useState(false);
  const [mobileViewport, setMobileViewport] = useState(false);
  const [resetDialogOpen, setResetDialogOpen] = useState(false);

  useEffect(() => {
    let active = true;
    Promise.all([themeService.getSettings(), portfolioService.getPreview()])
      .then(([settings, preview]) => {
        if (!active) return;
        replaceHistory(settings.draft);
        setSnapshot(settings);
        setPortfolio(preview);
      })
      .catch((err: unknown) => {
        if (active) {
          setError(extractApiErrorMessage(err, "Unable to load the theme editor"));
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [replaceHistory]);

  const isDirty = useMemo(
    () => JSON.stringify(settings) !== JSON.stringify(snapshot?.draft),
    [settings, snapshot?.draft],
  );
  const updateEnvironment = useCallback(
    (patch: Partial<ThemeSettings["environment"]>) =>
      updateHistory((current) => ({
        ...current,
        environment: { ...current.environment, ...patch },
      })),
    [updateHistory],
  );
  const updateLighting = useCallback(
    (patch: Partial<ThemeSettings["lighting"]>) =>
      updateHistory((current) => ({
        ...current,
        lighting: { ...current.lighting, ...patch },
      })),
    [updateHistory],
  );
  const updateColors = useCallback(
    (patch: Partial<ThemeSettings["colors"]>) =>
      updateHistory((current) => ({
        ...current,
        colors: { ...current.colors, ...patch },
      })),
    [updateHistory],
  );
  const updateObject = useCallback(
    (objectId: ThemeObjectId, patch: Partial<WorkspaceObjectSettings>) =>
      updateHistory((current) => ({
        ...current,
        objects: {
          ...current.objects,
          [objectId]: { ...current.objects[objectId], ...patch },
        },
      })),
    [updateHistory],
  );
  const updateAnimations = useCallback(
    (patch: Partial<ThemeSettings["animations"]>) =>
      updateHistory((current) => ({
        ...current,
        animations: { ...current.animations, ...patch },
      })),
    [updateHistory],
  );
  const updateCamera = useCallback(
    (patch: Partial<ThemeSettings["camera"]>) =>
      updateHistory((current) => ({
        ...current,
        camera: { ...current.camera, ...patch },
      })),
    [updateHistory],
  );

  const saveDraft = async () => {
    setSaving(true);
    setError(null);
    try {
      const validated = themeSettingsSchema.parse(settings) as ThemeSettings;
      const updated = await themeService.updateSettings(validated);
      setSnapshot(updated);
      replaceHistory(updated.draft);
      showToast("Draft saved", "success");
    } catch (err) {
      const message = extractApiErrorMessage(err, "Failed to save theme draft");
      setError(message);
      showToast(message, "error");
    } finally {
      setSaving(false);
    }
  };

  const publishChanges = async () => {
    setPublishing(true);
    setError(null);
    try {
      if (isDirty) {
        const validated = themeSettingsSchema.parse(settings) as ThemeSettings;
        const saved = await themeService.updateSettings(validated);
        setSnapshot(saved);
      }
      const published = await themeService.publishSettings();
      setSnapshot(published);
      replaceHistory(published.draft);
      setPortfolio((current) =>
        current
          ? {
              ...current,
              portfolio: { ...current.portfolio, theme: published.draft.themeId },
            }
          : current,
      );
      showToast("Theme changes published", "success");
    } catch (err) {
      const message = extractApiErrorMessage(err, "Failed to publish theme changes");
      setError(message);
      showToast(message, "error");
    } finally {
      setPublishing(false);
    }
  };

  const resetSettings = async () => {
    setResetDialogOpen(false);
    setSaving(true);
    setError(null);
    try {
      const reset = await themeService.resetSettings();
      setSnapshot(reset);
      replaceHistory(reset.draft);
      showToast("Draft reset to default settings", "success");
    } catch (err) {
      const message = extractApiErrorMessage(err, "Failed to reset theme settings");
      setError(message);
      showToast(message, "error");
    } finally {
      setSaving(false);
    }
  };

  const restoreSavedDraft = () => {
    if (snapshot) replaceHistory(snapshot.draft);
  };

  const updateVectorAxis = (
    key: "position" | "rotation",
    axis: VectorAxis,
    value: number,
  ) => {
    const vector: [number, number, number] = [
      ...settings.objects[selectedObject][key],
    ];
    vector[axis] = value;
    updateObject(selectedObject, { [key]: vector });
  };

  const updateCameraVector = (
    key: "defaultPosition" | "lookAt",
    axis: VectorAxis,
    value: number,
  ) => {
    const vector: [number, number, number] = [...settings.camera[key]];
    vector[axis] = value;
    updateCamera({ [key]: vector });
  };

  const handleSelectObjectFromScene = useCallback((objectId: ThemeObjectId) => {
    setSelectedObject(objectId);
    setTab("objects");
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <CircularProgress />
      </div>
    );
  }

  if (!portfolio) {
    return (
      <div className="space-y-4">
        <Button component={Link} href="/dashboard/themes" startIcon={<ArrowBackIcon />}>
          Theme gallery
        </Button>
        <Alert severity="error">{error ?? "Portfolio preview data is unavailable."}</Alert>
      </div>
    );
  }

  const objectSettings = settings.objects[selectedObject];

  return (
    <div className="space-y-4 text-slate-100">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            {!previewMode && (
              <Button
                component={Link}
                href="/dashboard/themes"
                size="small"
                startIcon={<ArrowBackIcon />}
                className="text-slate-300"
              >
                Themes
              </Button>
            )}
            <h1 className="text-xl font-bold tracking-tight sm:text-2xl">
              Theme Studio
            </h1>
          </div>
          <p className="mt-1 text-xs text-slate-400">
            Developer Workspace · Changes preview instantly and save as a draft.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <Chip
            size="small"
            color={
              isDirty
                ? "warning"
                : snapshot?.publishedAt &&
                    portfolio.portfolio.theme === "developer-workspace-3d"
                  ? "success"
                  : "default"
            }
            label={
              isDirty
                ? "Unsaved draft"
                : snapshot?.publishedAt &&
                    portfolio.portfolio.theme === "developer-workspace-3d"
                  ? "Published"
                  : "Draft"
            }
          />
          <Tooltip title="Undo">
            <span>
              <IconButton
                aria-label="Undo"
                disabled={!canUndo || saving || publishing}
                onClick={undo}
                color="inherit"
                size="small"
              >
                <UndoIcon fontSize="small" />
              </IconButton>
            </span>
          </Tooltip>
          <Tooltip title="Redo">
            <span>
              <IconButton
                aria-label="Redo"
                disabled={!canRedo || saving || publishing}
                onClick={redo}
                color="inherit"
                size="small"
              >
                <RedoIcon fontSize="small" />
              </IconButton>
            </span>
          </Tooltip>
          {previewMode ? (
            <Button
              size="small"
              variant="outlined"
              startIcon={<CloseIcon />}
              onClick={() => setPreviewMode(false)}
            >
              Return to editor
            </Button>
          ) : (
            <>
              <Button
                size="small"
                variant="outlined"
                startIcon={<RestartAltIcon />}
                disabled={!snapshot || saving || publishing || !isDirty}
                onClick={restoreSavedDraft}
              >
                Restore saved
              </Button>
              <Button
                size="small"
                variant="outlined"
                startIcon={<VisibilityOutlinedIcon />}
                onClick={() => setPreviewMode(true)}
              >
                Preview
              </Button>
              <Button
                size="small"
                variant="outlined"
                startIcon={<SaveIcon />}
                disabled={saving || publishing || !isDirty}
                onClick={() => void saveDraft()}
              >
                Save draft
              </Button>
              <Button
                size="small"
                variant="contained"
                startIcon={<CheckIcon />}
                disabled={saving || publishing}
                onClick={() => void publishChanges()}
              >
                {publishing ? "Publishing..." : "Publish"}
              </Button>
              <Tooltip title="Reset draft settings">
                <span>
                  <IconButton
                    aria-label="Reset theme settings"
                    disabled={saving || publishing}
                    onClick={() => setResetDialogOpen(true)}
                    color="inherit"
                    size="small"
                  >
                    <RestartAltIcon fontSize="small" />
                  </IconButton>
                </span>
              </Tooltip>
            </>
          )}
        </div>
      </header>

      {error && <Alert severity="error">{error}</Alert>}
      {!portfolio.portfolio.isPublished && (
        <Alert severity="info" className="text-sm">
          Your portfolio is currently unpublished. Theme changes will be ready to
          display when you publish the portfolio from the Portfolio dashboard.
        </Alert>
      )}

      <div
        className={`grid items-start gap-4 ${
          previewMode
            ? "grid-cols-1"
            : "grid-cols-1 xl:grid-cols-[minmax(0,1fr)_360px]"
        }`}
      >
        <section
          className={`overflow-hidden rounded-2xl border border-slate-800/80 bg-[#090d1c] shadow-xl ${
            previewMode ? "min-h-[72vh]" : ""
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 bg-[#0B1124]/80 px-4 py-2.5">
            <div className="flex items-center gap-2.5">
              <p className="text-xs font-semibold text-slate-200">3D Live Stage</p>
              {!previewMode && (
                <Chip
                  size="small"
                  variant="outlined"
                  label={`Inspecting: ${OBJECT_LABELS[selectedObject]}`}
                  sx={{ height: 22, fontSize: "0.7rem" }}
                />
              )}
            </div>
            <div className="flex items-center gap-1.5">
              <Button
                size="small"
                variant={!mobileViewport ? "contained" : "text"}
                onClick={() => setMobileViewport(false)}
                className="min-w-0 px-2.5 py-1 text-[11px]"
              >
                Desktop
              </Button>
              <Button
                size="small"
                variant={mobileViewport ? "contained" : "text"}
                onClick={() => setMobileViewport(true)}
                className="min-w-0 px-2.5 py-1 text-[11px]"
              >
                Mobile
              </Button>
            </div>
          </div>

          <div className="overflow-x-auto p-3">
            <div
              className={`mx-auto h-[640px] overflow-hidden rounded-xl border border-slate-700/70 transition-[width] ${
                mobileViewport ? "w-[390px] max-w-full" : "w-full"
              }`}
            >
              <PortfolioExperience
                data={portfolio}
                overrideThemeId="developer-workspace-3d"
                themeSettings={settings}
                isPreview
                editorMode
                onObjectSelect={handleSelectObjectFromScene}
              />
            </div>
          </div>
        </section>

        {!previewMode && (
          <aside className="space-y-3">
            <section className="overflow-hidden rounded-2xl border border-slate-800/80 bg-[#0B1124]/90 backdrop-blur-md">
              <Tabs
                value={tab}
                onChange={(_event, value: EditorTab) => setTab(value)}
                variant="scrollable"
                scrollButtons="auto"
                allowScrollButtonsMobile
                aria-label="Theme settings categories"
                className="border-b border-slate-800/80"
              >
                {EDITOR_TABS.map((item) => (
                  <Tab
                    key={item.id}
                    value={item.id}
                    label={item.label}
                    className="min-w-max text-xs"
                  />
                ))}
              </Tabs>
              <div className="max-h-[620px] space-y-5 overflow-y-auto p-4">
                {tab === "environment" && (
                  <>
                    <SectionTitle>Environment presets</SectionTitle>
                    <div className="grid grid-cols-2 gap-2">
                      {ENVIRONMENT_PRESETS.map(({ id, name, environment }) => (
                        <Button
                          key={id}
                          size="small"
                          variant={settings.environment.preset === id ? "contained" : "outlined"}
                          onClick={() => {
                            updateEnvironment(environment);
                            updateColors({ environment: environment.backgroundColor });
                          }}
                          className="min-h-12 text-[10px]"
                        >
                          {name}
                        </Button>
                      ))}
                    </div>
                    <Divider />
                    <SectionTitle>Room appearance</SectionTitle>
                    <ColorInput
                      label="Background"
                      value={settings.environment.backgroundColor}
                      onChange={(backgroundColor) => {
                        updateEnvironment({ backgroundColor });
                        updateColors({ environment: backgroundColor });
                      }}
                    />
                    <ColorInput
                      label="Wall"
                      value={settings.environment.wallColor}
                      onChange={(wallColor) => updateEnvironment({ wallColor })}
                    />
                    <ColorInput
                      label="Floor"
                      value={settings.environment.floorColor}
                      onChange={(floorColor) => updateEnvironment({ floorColor })}
                    />
                    <FormControl fullWidth size="small">
                      <InputLabel id="floor-material-label">Floor material</InputLabel>
                      <Select
                        labelId="floor-material-label"
                        label="Floor material"
                        value={settings.environment.floorMaterial}
                        onChange={(event) =>
                          updateEnvironment({
                            floorMaterial: event.target.value as ThemeSettings["environment"]["floorMaterial"],
                          })
                        }
                      >
                        <MenuItem value="wood">Wood</MenuItem>
                        <MenuItem value="stone">Stone</MenuItem>
                        <MenuItem value="concrete">Concrete</MenuItem>
                      </Select>
                    </FormControl>
                    <RangeControl
                      label="Environment brightness"
                      min={0.3}
                      max={1.6}
                      value={settings.environment.brightness}
                      onChange={(brightness) => updateEnvironment({ brightness })}
                    />
                  </>
                )}

                {tab === "lighting" && (
                  <>
                    <SectionTitle>Lighting mode</SectionTitle>
                    <FormControl fullWidth size="small">
                      <InputLabel id="lighting-mode-label">Mode</InputLabel>
                      <Select
                        labelId="lighting-mode-label"
                        label="Mode"
                        value={settings.lighting.mode}
                        onChange={(event) =>
                          updateLighting({
                            mode: event.target.value as ThemeSettings["lighting"]["mode"],
                          })
                        }
                      >
                        <MenuItem value="day">Day</MenuItem>
                        <MenuItem value="night">Night</MenuItem>
                        <MenuItem value="sunset">Sunset</MenuItem>
                      </Select>
                    </FormControl>
                    <RangeControl
                      label="Ambient intensity"
                      min={0}
                      max={2}
                      value={settings.lighting.ambientIntensity}
                      onChange={(ambientIntensity) => updateLighting({ ambientIntensity })}
                    />
                    <RangeControl
                      label="Directional intensity"
                      min={0}
                      max={2}
                      value={settings.lighting.directionalIntensity}
                      onChange={(directionalIntensity) => updateLighting({ directionalIntensity })}
                    />
                    <RangeControl
                      label="Accent lighting"
                      min={0}
                      max={2}
                      value={settings.lighting.accentIntensity}
                      onChange={(accentIntensity) => updateLighting({ accentIntensity })}
                    />
                    <FormControl fullWidth size="small">
                      <InputLabel id="shadow-quality-label">Shadow quality</InputLabel>
                      <Select
                        labelId="shadow-quality-label"
                        label="Shadow quality"
                        value={settings.lighting.shadowQuality}
                        onChange={(event) =>
                          updateLighting({
                            shadowQuality: event.target.value as ThemeSettings["lighting"]["shadowQuality"],
                          })
                        }
                      >
                        <MenuItem value="low">Low (mobile friendly)</MenuItem>
                        <MenuItem value="medium">Medium</MenuItem>
                        <MenuItem value="high">High</MenuItem>
                      </Select>
                    </FormControl>
                  </>
                )}

                {tab === "colors" && (
                  <>
                    <SectionTitle>Color palettes</SectionTitle>
                    <div className="space-y-2">
                      {COLOR_PALETTES.map((palette) => (
                        <Button
                          key={palette.name}
                          fullWidth
                          size="small"
                          variant="outlined"
                          onClick={() => {
                            updateColors(palette.colors);
                            updateEnvironment({
                              backgroundColor: palette.colors.environment,
                            });
                          }}
                          className="justify-between text-xs"
                        >
                          {palette.name}
                          <span className="flex gap-1">
                            {[palette.colors.primary, palette.colors.secondary, palette.colors.accent].map((color) => (
                              <span
                                key={color}
                                className="h-3 w-3 rounded-full"
                                style={{ backgroundColor: color }}
                              />
                            ))}
                          </span>
                        </Button>
                      ))}
                    </div>
                    <Divider />
                    <ColorInput label="Primary" value={settings.colors.primary} onChange={(primary) => updateColors({ primary })} />
                    <ColorInput label="Secondary" value={settings.colors.secondary} onChange={(secondary) => updateColors({ secondary })} />
                    <ColorInput label="Accent" value={settings.colors.accent} onChange={(accent) => updateColors({ accent })} />
                    <ColorInput
                      label="Environment"
                      value={settings.colors.environment}
                      onChange={(environment) => {
                        updateColors({ environment });
                        updateEnvironment({ backgroundColor: environment });
                      }}
                    />
                    <ColorInput label="Object highlight" value={settings.colors.objectHighlight} onChange={(objectHighlight) => updateColors({ objectHighlight })} />
                  </>
                )}

                {tab === "objects" && (
                  <>
                    <SectionTitle>Choose an object to edit</SectionTitle>
                    <div className="grid grid-cols-2 gap-2">
                      {(Object.keys(OBJECT_LABELS) as ThemeObjectId[]).map((objectId) => (
                        <Button
                          key={objectId}
                          size="small"
                          variant={selectedObject === objectId ? "contained" : "outlined"}
                          onClick={() => setSelectedObject(objectId)}
                          className="text-[10px]"
                        >
                          {OBJECT_LABELS[objectId]}
                        </Button>
                      ))}
                    </div>
                    <p className="text-xs leading-relaxed text-slate-400">
                      Fine-tune the selected object in the properties panel.
                    </p>
                  </>
                )}

                {tab === "animation" && (
                  <>
                    <SectionTitle>Motion preferences</SectionTitle>
                    <FormControlLabel
                      control={
                        <Switch
                          checked={settings.animations.floatingObjects}
                          onChange={(_event, floatingObjects) => updateAnimations({ floatingObjects })}
                        />
                      }
                      label={<span className="text-xs">Floating details</span>}
                    />
                    <FormControlLabel
                      control={
                        <Switch
                          checked={settings.animations.rotatingDecorations}
                          onChange={(_event, rotatingDecorations) => updateAnimations({ rotatingDecorations })}
                        />
                      }
                      label={<span className="text-xs">Rotate decorations</span>}
                    />
                    <FormControlLabel
                      control={
                        <Switch
                          checked={settings.animations.hoverEffects}
                          onChange={(_event, hoverEffects) => updateAnimations({ hoverEffects })}
                        />
                      }
                      label={<span className="text-xs">Hover highlights</span>}
                    />
                    <RangeControl
                      label="Ambient animation"
                      min={0}
                      max={1}
                      value={settings.animations.ambientIntensity}
                      onChange={(ambientIntensity) => updateAnimations({ ambientIntensity })}
                    />
                    <FormControlLabel
                      control={
                        <Switch
                          checked={settings.animations.reducedMotion}
                          onChange={(_event, reducedMotion) => updateAnimations({ reducedMotion })}
                        />
                      }
                      label={<span className="text-xs">Reduce motion</span>}
                    />
                  </>
                )}

                {tab === "camera" && (
                  <>
                    <SectionTitle>Starting camera position</SectionTitle>
                    <Button
                      size="small"
                      variant="outlined"
                      onClick={() => updateCamera(DEFAULT_THEME_SETTINGS.camera)}
                    >
                      Restore default camera
                    </Button>
                    {(["defaultPosition", "lookAt"] as const).map((key) =>
                      settings.camera[key].map((value, axis) => (
                        <RangeControl
                          key={`${key}-${axis}`}
                          label={`${key === "lookAt" ? "Look at" : "Position"} ${["X", "Y", "Z"][axis]}`}
                          min={key === "lookAt" ? (axis === 1 ? 0 : -3) : axis === 1 ? 3 : 4}
                          max={key === "lookAt" ? (axis === 1 ? 3 : 3) : axis === 1 ? 9 : axis === 0 ? 11 : 12}
                          value={value}
                          onChange={(next) => updateCameraVector(key, axis as VectorAxis, next)}
                        />
                      )),
                    )}
                    <RangeControl
                      label="Field of view"
                      min={25}
                      max={65}
                      value={settings.camera.fieldOfView}
                      onChange={(fieldOfView) => updateCamera({ fieldOfView })}
                      valueLabel={(value) => `${Math.round(value)}°`}
                    />
                    <RangeControl
                      label="Transition speed"
                      min={0.1}
                      max={2}
                      value={settings.camera.transitionDuration}
                      onChange={(transitionDuration) => updateCamera({ transitionDuration })}
                    />
                    <RangeControl
                      label="Minimum orbit distance"
                      min={2.4}
                      max={5}
                      value={settings.camera.minDistance}
                      onChange={(minDistance) =>
                        updateCamera({
                          minDistance: Math.min(minDistance, settings.camera.maxDistance - 1),
                        })
                      }
                    />
                    <RangeControl
                      label="Maximum orbit distance"
                      min={6}
                      max={14}
                      value={settings.camera.maxDistance}
                      onChange={(maxDistance) =>
                        updateCamera({
                          maxDistance: Math.max(maxDistance, settings.camera.minDistance + 1),
                        })
                      }
                    />
                    <RangeControl
                      label="Minimum orbit angle"
                      min={0.35}
                      max={1.2}
                      value={settings.camera.minPolarAngle}
                      onChange={(minPolarAngle) =>
                        updateCamera({
                          minPolarAngle: Math.min(
                            minPolarAngle,
                            settings.camera.maxPolarAngle - 0.05,
                          ),
                        })
                      }
                    />
                    <RangeControl
                      label="Maximum orbit angle"
                      min={1.25}
                      max={1.57}
                      value={settings.camera.maxPolarAngle}
                      onChange={(maxPolarAngle) =>
                        updateCamera({
                          maxPolarAngle: Math.max(
                            maxPolarAngle,
                            settings.camera.minPolarAngle + 0.05,
                          ),
                        })
                      }
                    />
                  </>
                )}
              </div>
            </section>

            <section className="space-y-4 rounded-2xl border border-slate-800/80 bg-[#0B1124]/90 p-4 backdrop-blur-md">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-violet-300">
                  Selected object
                </p>
                <FormControl fullWidth size="small" className="mt-2">
                  <InputLabel id="selected-object-label">Object</InputLabel>
                  <Select
                    labelId="selected-object-label"
                    label="Object"
                    value={selectedObject}
                    onChange={(event) => setSelectedObject(event.target.value as ThemeObjectId)}
                  >
                    {(Object.keys(OBJECT_LABELS) as ThemeObjectId[]).map((objectId) => (
                      <MenuItem key={objectId} value={objectId}>
                        {OBJECT_LABELS[objectId]}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </div>

              <Divider />
              <SectionTitle>Appearance</SectionTitle>
              <FormControlLabel
                control={
                  <Switch
                    checked={objectSettings.visible}
                    onChange={(_event, visible) => updateObject(selectedObject, { visible })}
                  />
                }
                label={<span className="text-xs">Visible in scene</span>}
              />
              <ColorInput
                label="Material color"
                value={objectSettings.color}
                onChange={(color) => updateObject(selectedObject, { color })}
              />
              <RangeControl
                label="Scale"
                min={0.75}
                max={1.25}
                value={objectSettings.scale}
                onChange={(scale) => updateObject(selectedObject, { scale })}
              />
              <Divider />
              <SectionTitle>Position offset</SectionTitle>
              {objectSettings.position.map((value, axis) => (
                <RangeControl
                  key={`position-${axis}`}
                  label={["X", "Y", "Z"][axis]!}
                  min={axis === 1 ? -0.75 : -1}
                  max={axis === 1 ? 0.75 : 1}
                  value={value}
                  onChange={(next) => updateVectorAxis("position", axis as VectorAxis, next)}
                />
              ))}
              <Divider />
              <SectionTitle>Rotation</SectionTitle>
              {objectSettings.rotation.map((value, axis) => (
                <RangeControl
                  key={`rotation-${axis}`}
                  label={`${["X", "Y", "Z"][axis]} axis`}
                  min={-0.5}
                  max={0.5}
                  value={value}
                  onChange={(next) => updateVectorAxis("rotation", axis as VectorAxis, next)}
                />
              ))}
            </section>
            <Alert severity="info" className="text-xs">
              Object transforms are constrained to safe scene bounds.
            </Alert>
          </aside>
        )}
      </div>

      <Dialog open={resetDialogOpen} onClose={() => setResetDialogOpen(false)}>
        <DialogTitle>Reset theme draft?</DialogTitle>
        <DialogContent>
          <Typography variant="body2">
            This restores the saved draft to the default Developer Workspace
            settings. Previously published settings remain unchanged.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setResetDialogOpen(false)}>Cancel</Button>
          <Button
            onClick={() => void resetSettings()}
            color="error"
            variant="contained"
            disabled={saving}
          >
            Reset draft
          </Button>
        </DialogActions>
      </Dialog>
    </div>
  );
}
