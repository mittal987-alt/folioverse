"use client";

import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import type { ReactNode } from "react";

interface StatsCardProps {
  label: string;
  value: string | number;
  subtitle?: string;
  icon: ReactNode;
  accent?: "violet" | "sky" | "emerald" | "amber";
}

const ACCENT_STYLES = {
  violet: "bg-violet-500/15 text-violet-300 ring-violet-500/30",
  sky: "bg-sky-500/15 text-sky-300 ring-sky-500/30",
  emerald: "bg-emerald-500/15 text-emerald-300 ring-emerald-500/30",
  amber: "bg-amber-500/15 text-amber-300 ring-amber-500/30",
} as const;

export function StatsCard({
  label,
  value,
  subtitle,
  icon,
  accent = "violet",
}: StatsCardProps) {
  return (
    <Card
      elevation={0}
      className="transition-colors duration-200 hover:border-violet-500/35"
    >
      <CardContent className="flex items-start justify-between gap-4 p-5">
        <div className="min-w-0 space-y-1">
          <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
            {label}
          </p>
          <p className="truncate text-2xl font-bold text-slate-50">{value}</p>
          {subtitle && <p className="truncate text-xs text-slate-400">{subtitle}</p>}
        </div>
        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ring-1 ${ACCENT_STYLES[accent]}`}
        >
          {icon}
        </div>
      </CardContent>
    </Card>
  );
}
