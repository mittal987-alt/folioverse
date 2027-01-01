"use client";

import CheckCircleOutlinedIcon from "@mui/icons-material/CheckCircleOutlined";
import RadioButtonUncheckedIcon from "@mui/icons-material/RadioButtonUnchecked";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import LinearProgress from "@mui/material/LinearProgress";
import Link from "next/link";
import type { ProfileCompletion as ProfileCompletionData } from "@/types/dashboard";

export function ProfileCompletion({
  completion,
}: {
  completion: ProfileCompletionData;
}) {
  return (
    <Card elevation={0}>
      <CardContent className="space-y-5 p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-semibold text-slate-100">
              Profile Completion
            </h3>
            <p className="text-xs text-slate-400">
              Complete all sections to unlock a stronger 3D portfolio.
            </p>
          </div>
          <span className="rounded-full bg-violet-500/15 px-3 py-1 text-sm font-semibold text-violet-300 ring-1 ring-violet-500/30">
            {completion.completionPercentage}%
          </span>
        </div>

        <LinearProgress
          variant="determinate"
          value={completion.completionPercentage}
          color={completion.completionPercentage === 100 ? "success" : "primary"}
          sx={{ height: 8, borderRadius: 999 }}
        />

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <p className="text-xs font-medium uppercase tracking-wider text-emerald-300">
              Completed ({completion.completedSections.length})
            </p>
            {completion.completedSections.length === 0 ? (
              <p className="text-xs text-slate-500">No sections completed yet.</p>
            ) : (
              <ul className="space-y-1.5">
                {completion.completedSections.map((section) => (
                  <li
                    key={section}
                    className="flex items-center gap-2 text-xs text-slate-300"
                  >
                    <CheckCircleOutlinedIcon
                      fontSize="inherit"
                      className="text-emerald-400"
                    />
                    <span>{section}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="space-y-2">
            <p className="text-xs font-medium uppercase tracking-wider text-amber-300">
              Missing ({completion.missingSections.length})
            </p>
            {completion.missingSections.length === 0 ? (
              <p className="text-xs text-emerald-400">All sections complete!</p>
            ) : (
              <ul className="space-y-1.5">
                {completion.missingSections.map((section) => (
                  <li
                    key={section}
                    className="flex items-center gap-2 text-xs text-slate-400"
                  >
                    <RadioButtonUncheckedIcon
                      fontSize="inherit"
                      className="text-slate-500"
                    />
                    <span>{section}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {completion.completionPercentage < 100 && (
          <div className="pt-1">
            <Button
              component={Link}
              href="/dashboard/profile"
              variant="outlined"
              size="small"
            >
              Complete Profile
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
