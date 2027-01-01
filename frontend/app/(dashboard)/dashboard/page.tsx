"use client";

import AutoAwesomeIcon from "@mui/icons-material/AutoAwesome";
import CodeIcon from "@mui/icons-material/Code";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import FolderOpenOutlinedIcon from "@mui/icons-material/FolderOpenOutlined";
import PublicIcon from "@mui/icons-material/Public";
import RocketLaunchOutlinedIcon from "@mui/icons-material/RocketLaunchOutlined";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import Alert from "@mui/material/Alert";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Chip from "@mui/material/Chip";
import Skeleton from "@mui/material/Skeleton";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { EmptyState } from "@/components/common/EmptyState";
import { ProfileCompletion } from "@/components/dashboard/ProfileCompletion";
import { QuickActions } from "@/components/dashboard/QuickActions";
import { StatsCard } from "@/components/dashboard/StatsCard";
import { profileService } from "@/services/profile.service";
import type { ProfileDetails } from "@/types/dashboard";
import { extractApiErrorMessage } from "@/utils/api-error";

export default function DashboardOverviewPage() {
  const router = useRouter();
  const [profile, setProfile] = useState<ProfileDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadOverview = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await profileService.getProfile();
      setProfile(data);
    } catch (err) {
      setError(extractApiErrorMessage(err, "Failed to load dashboard overview"));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    profileService
      .getProfile()
      .then((data) => {
        if (active) {
          setProfile(data);
          setError(null);
        }
      })
      .catch((err) => {
        if (active) {
          setError(extractApiErrorMessage(err, "Failed to load dashboard overview"));
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton variant="rounded" height={124} />
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[1, 2, 3, 4].map((item) => (
            <Skeleton key={item} variant="rounded" height={112} />
          ))}
        </div>
        <div className="grid gap-6 lg:grid-cols-3">
          <Skeleton variant="rounded" height={300} className="lg:col-span-2" />
          <Skeleton variant="rounded" height={300} />
        </div>
      </div>
    );
  }

  if (error || !profile) {
    return (
      <Alert
        severity="error"
        action={
          <Button color="inherit" size="small" onClick={() => void loadOverview()}>
            Retry
          </Button>
        }
      >
        {error ?? "Unable to load profile overview."}
      </Alert>
    );
  }

  const recentProjects = profile.projects.slice(0, 4);
  const isPublished = Boolean(profile.portfolio?.isPublished);
  const portfolioSlug = profile.portfolio?.slug ?? profile.username;

  return (
    <div className="space-y-6">
      {/* Welcome section */}
      <Card elevation={0} className="overflow-hidden">
        <CardContent className="relative flex flex-col justify-between gap-6 p-6 sm:flex-row sm:items-center">
          <div className="space-y-1.5">
            <p className="text-xs font-semibold uppercase tracking-wider text-violet-300">
              Developer Workspace
            </p>
            <h1 className="text-2xl font-bold tracking-tight text-slate-50 sm:text-3xl">
              Welcome back, {profile.user.name}
            </h1>
            <p className="text-sm text-slate-400">
              {profile.headline ??
                "Add a professional headline in My Profile to introduce your work."}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Button
              component={Link}
              href="/dashboard/portfolio"
              variant="contained"
              startIcon={<RocketLaunchOutlinedIcon fontSize="small" />}
            >
              {isPublished ? "Manage Portfolio" : "Create Portfolio"}
            </Button>
            <Button
              component={Link}
              href="/dashboard/portfolio"
              variant="outlined"
              startIcon={<VisibilityOutlinedIcon fontSize="small" />}
            >
              Preview Portfolio
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Statistics cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatsCard
          label="Profile Completion"
          value={`${profile.completion.completionPercentage}%`}
          subtitle={`${profile.completion.completedSections.length} of 10 sections`}
          icon={<AutoAwesomeIcon fontSize="small" />}
          accent="violet"
        />
        <StatsCard
          label="Total Projects"
          value={profile.projects.length}
          subtitle={`${profile.projects.filter((p) => p.featured).length} featured`}
          icon={<FolderOpenOutlinedIcon fontSize="small" />}
          accent="sky"
        />
        <StatsCard
          label="Skills Listed"
          value={profile.skills.length}
          subtitle={`${profile.experience.length} experience · ${profile.education.length} education`}
          icon={<CodeIcon fontSize="small" />}
          accent="amber"
        />
        <StatsCard
          label="Portfolio Status"
          value={isPublished ? "Published" : "Draft"}
          subtitle={`Theme: ${profile.portfolio?.theme ?? "default"}`}
          icon={<PublicIcon fontSize="small" />}
          accent={isPublished ? "emerald" : "amber"}
        />
      </div>

      {/* Completion + Quick Actions & Portfolio Preview */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <ProfileCompletion completion={profile.completion} />
        </div>

        <div className="space-y-6 lg:col-span-5">
          <QuickActions />

          <Card elevation={0}>
            <CardContent className="space-y-4 p-6">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-base font-semibold text-slate-100">
                  Portfolio Preview
                </h3>
                <Chip
                  size="small"
                  label={isPublished ? "Published" : "Unpublished"}
                  color={isPublished ? "success" : "warning"}
                  variant="outlined"
                />
              </div>

              <div className="space-y-2 rounded-xl border border-slate-800/80 bg-[#070B19]/70 p-4 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Selected Theme</span>
                  <span className="font-medium capitalize text-slate-100">
                    {profile.portfolio?.theme ?? "default"}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-slate-400">Public URL</span>
                  <span className="truncate font-mono text-violet-300">
                    {isPublished
                      ? `folioverse.dev/${portfolioSlug}`
                      : "Publish to activate URL"}
                  </span>
                </div>
              </div>

              <Button
                component={Link}
                href="/dashboard/portfolio"
                variant="outlined"
                fullWidth
                size="small"
              >
                Open Portfolio Editor
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Recent Projects */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-slate-100">Recent Projects</h2>
          <Button component={Link} href="/dashboard/projects" size="small">
            View all
          </Button>
        </div>

        {recentProjects.length === 0 ? (
          <EmptyState
            icon={<FolderOpenOutlinedIcon />}
            title="No projects added yet"
            description="Showcase your best engineering work with tech tags, GitHub links, and live demos."
            actionLabel="Add your first project"
            onAction={() => {
              router.push("/dashboard/projects");
            }}
          />
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {recentProjects.map((project) => (
              <Card key={project.id} elevation={0}>
                <CardContent className="flex items-start gap-4 p-5">
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-slate-800 bg-slate-900">
                    {project.imageUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={project.imageUrl}
                        alt={project.title}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <FolderOpenOutlinedIcon className="text-violet-400" />
                    )}
                  </div>

                  <div className="min-w-0 flex-1 space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="truncate text-sm font-semibold text-slate-100">
                        {project.title}
                      </h3>
                      <Button
                        component={Link}
                        href="/dashboard/projects"
                        size="small"
                        startIcon={<EditOutlinedIcon fontSize="inherit" />}
                        className="shrink-0"
                      >
                        Edit
                      </Button>
                    </div>
                    {project.description && (
                      <p className="line-clamp-2 text-xs text-slate-400">
                        {project.description}
                      </p>
                    )}
                    {project.techStack.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {project.techStack.slice(0, 4).map((tech) => (
                          <Chip
                            key={tech}
                            label={tech}
                            size="small"
                            variant="outlined"
                            sx={{ fontSize: "0.7rem", height: 22 }}
                          />
                        ))}
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
