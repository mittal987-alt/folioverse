"use client";

import CircularProgress from "@mui/material/CircularProgress";

export function FullPageLoader({ label = "Loading FolioVerse..." }: { label?: string }) {
  return (
    <div className="flex min-h-screen w-full flex-col items-center justify-center gap-4 bg-[#070B19] text-slate-200">
      <div className="relative flex items-center justify-center">
        <div className="absolute h-16 w-16 rounded-full bg-violet-600/20 blur-xl" />
        <CircularProgress size={40} thickness={4} color="primary" />
      </div>
      <p className="text-sm font-medium tracking-wide text-slate-400">{label}</p>
    </div>
  );
}
