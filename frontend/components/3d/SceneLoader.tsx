"use client";

import CircularProgress from "@mui/material/CircularProgress";

export function SceneLoader() {
  return (
    <div
      aria-live="polite"
      className="absolute inset-0 z-10 flex items-center justify-center bg-[#080b16] text-slate-200"
    >
      <div className="flex items-center gap-3 rounded-xl border border-slate-700/70 bg-slate-950/85 px-5 py-4 shadow-xl">
        <CircularProgress size={20} aria-label="Loading 3D workspace" />
        <span className="text-sm">Preparing your workspace…</span>
      </div>
    </div>
  );
}
