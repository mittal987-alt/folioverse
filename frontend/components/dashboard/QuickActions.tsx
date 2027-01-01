"use client";

import AddIcon from "@mui/icons-material/Add";
import CodeIcon from "@mui/icons-material/Code";
import DescriptionOutlinedIcon from "@mui/icons-material/DescriptionOutlined";
import PersonOutlinedIcon from "@mui/icons-material/PersonOutlined";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Link from "next/link";

const ACTIONS = [
  {
    label: "Add Project",
    href: "/dashboard/projects",
    icon: <AddIcon fontSize="small" />,
  },
  {
    label: "Add Skills",
    href: "/dashboard/skills",
    icon: <CodeIcon fontSize="small" />,
  },
  {
    label: "Update Profile",
    href: "/dashboard/profile",
    icon: <PersonOutlinedIcon fontSize="small" />,
  },
  {
    label: "Upload Resume",
    href: "/dashboard/profile#resume",
    icon: <DescriptionOutlinedIcon fontSize="small" />,
  },
] as const;

export function QuickActions() {
  return (
    <Card elevation={0}>
      <CardContent className="space-y-4 p-6">
        <div>
          <h3 className="text-base font-semibold text-slate-100">Quick Actions</h3>
          <p className="text-xs text-slate-400">
            Jump straight to updating your portfolio content.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {ACTIONS.map((action) => (
            <Button
              key={action.label}
              component={Link}
              href={action.href}
              variant="outlined"
              startIcon={action.icon}
              className="justify-start border-slate-700/80 text-slate-200 hover:border-violet-500/60 hover:bg-violet-500/10"
            >
              {action.label}
            </Button>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
