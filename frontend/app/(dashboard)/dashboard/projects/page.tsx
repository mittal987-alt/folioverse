"use client";

import AddIcon from "@mui/icons-material/Add";
import DeleteOutlinedIcon from "@mui/icons-material/DeleteOutlined";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import FolderOpenOutlinedIcon from "@mui/icons-material/FolderOpenOutlined";
import GitHubIcon from "@mui/icons-material/GitHub";
import LaunchIcon from "@mui/icons-material/Launch";
import SearchIcon from "@mui/icons-material/Search";
import StarIcon from "@mui/icons-material/Star";
import StarBorderIcon from "@mui/icons-material/StarBorder";
import Alert from "@mui/material/Alert";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Chip from "@mui/material/Chip";
import FormControl from "@mui/material/FormControl";
import IconButton from "@mui/material/IconButton";
import InputAdornment from "@mui/material/InputAdornment";
import InputLabel from "@mui/material/InputLabel";
import MenuItem from "@mui/material/MenuItem";
import Pagination from "@mui/material/Pagination";
import Select from "@mui/material/Select";
import Skeleton from "@mui/material/Skeleton";
import TextField from "@mui/material/TextField";
import Tooltip from "@mui/material/Tooltip";
import { useCallback, useEffect, useState } from "react";
import { ConfirmDialog } from "@/components/common/ConfirmDialog";
import { EmptyState } from "@/components/common/EmptyState";
import { ProjectDialog } from "@/components/projects/ProjectDialog";
import { useToast } from "@/context/ToastContext";
import { useDebounce } from "@/hooks/useDebounce";
import {
  projectService,
  type UpsertProjectPayload,
} from "@/services/project.service";
import type { PaginatedProjectsData, Project } from "@/types/dashboard";
import { extractApiErrorMessage } from "@/utils/api-error";

export default function ProjectsPage() {
  const { showToast } = useToast();

  const [data, setData] = useState<PaginatedProjectsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 350);
  const [featuredFilter, setFeaturedFilter] = useState<"all" | "featured" | "standard">(
    "all",
  );
  const [sortBy, setSortBy] = useState<"createdAt" | "updatedAt" | "title">(
    "createdAt",
  );
  const [page, setPage] = useState(1);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [deletingProject, setDeletingProject] = useState<Project | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadProjects = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await projectService.list({
        page,
        limit: 6,
        sortBy,
        sortOrder: sortBy === "title" ? "asc" : "desc",
        ...(featuredFilter !== "all"
          ? { featured: featuredFilter === "featured" }
          : {}),
        ...(debouncedSearch ? { search: debouncedSearch } : {}),
      });
      setData(result);
    } catch (err) {
      setError(extractApiErrorMessage(err, "Failed to load projects"));
    } finally {
      setLoading(false);
    }
  }, [page, sortBy, featuredFilter, debouncedSearch]);

  useEffect(() => {
    let active = true;
    projectService
      .list({
        page,
        limit: 6,
        sortBy,
        sortOrder: sortBy === "title" ? "asc" : "desc",
        ...(featuredFilter !== "all"
          ? { featured: featuredFilter === "featured" }
          : {}),
        ...(debouncedSearch ? { search: debouncedSearch } : {}),
      })
      .then((result) => {
        if (active) {
          setData(result);
          setError(null);
        }
      })
      .catch((err) => {
        if (active) {
          setError(extractApiErrorMessage(err, "Failed to load projects"));
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [page, sortBy, featuredFilter, debouncedSearch]);

  const handleSaveProject = async (
    payload: UpsertProjectPayload,
    projectId?: string,
  ) => {
    if (projectId) {
      await projectService.update(projectId, payload);
      showToast("Project updated successfully", "success");
    } else {
      await projectService.create(payload);
      showToast("Project created successfully", "success");
    }
    await loadProjects();
  };

  const handleToggleFeatured = async (project: Project) => {
    try {
      await projectService.update(project.id, { featured: !project.featured });
      showToast(
        project.featured ? "Removed from featured" : "Marked as featured",
        "success",
      );
      await loadProjects();
    } catch (err) {
      showToast(extractApiErrorMessage(err, "Failed to update project"), "error");
    }
  };

  const handleDeleteProject = async () => {
    if (!deletingProject) return;
    setDeleting(true);
    try {
      await projectService.remove(deletingProject.id);
      showToast("Project deleted", "success");
      setDeletingProject(null);
      await loadProjects();
    } catch (err) {
      showToast(extractApiErrorMessage(err, "Failed to delete project"), "error");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-50">Projects</h1>
          <p className="text-sm text-slate-400">
            {data
              ? `${data.counts.total} total · ${data.counts.featured} featured`
              : "Manage the projects showcased on your portfolio."}
          </p>
        </div>

        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => {
            setEditingProject(null);
            setDialogOpen(true);
          }}
        >
          Add Project
        </Button>
      </div>

      {/* Filters & Search */}
      <Card elevation={0}>
        <CardContent className="grid gap-4 p-4 sm:grid-cols-12">
          <TextField
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search projects by title or description..."
            size="small"
            className="sm:col-span-6"
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon fontSize="small" className="text-slate-400" />
                  </InputAdornment>
                ),
              },
            }}
          />

          <FormControl size="small" className="sm:col-span-3">
            <InputLabel>Filter</InputLabel>
            <Select
              label="Filter"
              value={featuredFilter}
              onChange={(e) => {
                setFeaturedFilter(e.target.value as "all" | "featured" | "standard");
                setPage(1);
              }}
            >
              <MenuItem value="all">All Projects</MenuItem>
              <MenuItem value="featured">Featured Only</MenuItem>
              <MenuItem value="standard">Standard Only</MenuItem>
            </Select>
          </FormControl>

          <FormControl size="small" className="sm:col-span-3">
            <InputLabel>Sort By</InputLabel>
            <Select
              label="Sort By"
              value={sortBy}
              onChange={(e) => {
                setSortBy(e.target.value as "createdAt" | "updatedAt" | "title");
                setPage(1);
              }}
            >
              <MenuItem value="createdAt">Newest First</MenuItem>
              <MenuItem value="updatedAt">Recently Updated</MenuItem>
              <MenuItem value="title">Title (A–Z)</MenuItem>
            </Select>
          </FormControl>
        </CardContent>
      </Card>

      {error && (
        <Alert
          severity="error"
          action={
            <Button color="inherit" size="small" onClick={() => void loadProjects()}>
              Retry
            </Button>
          }
        >
          {error}
        </Alert>
      )}

      {loading ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((item) => (
            <Skeleton key={item} variant="rounded" height={240} />
          ))}
        </div>
      ) : !data || data.projects.length === 0 ? (
        <EmptyState
          icon={<FolderOpenOutlinedIcon />}
          title={
            debouncedSearch || featuredFilter !== "all"
              ? "No matching projects"
              : "No projects yet"
          }
          description={
            debouncedSearch || featuredFilter !== "all"
              ? "Try adjusting your search query or filter."
              : "Add your first project with tech tags, GitHub links, and live demos."
          }
          actionLabel="Add Project"
          onAction={() => {
            setEditingProject(null);
            setDialogOpen(true);
          }}
        />
      ) : (
        <>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {data.projects.map((project) => (
              <Card key={project.id} elevation={0} className="flex flex-col">
                <CardContent className="flex flex-1 flex-col justify-between gap-4 p-5">
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="line-clamp-1 text-base font-semibold text-slate-100">
                        {project.title}
                      </h3>
                      <Tooltip
                        title={
                          project.featured ? "Unfeature project" : "Feature project"
                        }
                      >
                        <IconButton
                          size="small"
                          aria-label="Toggle featured"
                          onClick={() => void handleToggleFeatured(project)}
                          className={
                            project.featured ? "text-amber-400" : "text-slate-500"
                          }
                        >
                          {project.featured ? (
                            <StarIcon fontSize="small" />
                          ) : (
                            <StarBorderIcon fontSize="small" />
                          )}
                        </IconButton>
                      </Tooltip>
                    </div>

                    {project.description && (
                      <p className="line-clamp-3 text-xs leading-relaxed text-slate-400">
                        {project.description}
                      </p>
                    )}

                    {project.techStack.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {project.techStack.map((tech) => (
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

                  <div className="flex items-center justify-between border-t border-slate-800/80 pt-3">
                    <div className="flex items-center gap-1">
                      {project.githubUrl && (
                        <Tooltip title="GitHub Repository">
                          <IconButton
                            component="a"
                            href={project.githubUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            size="small"
                          >
                            <GitHubIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      )}
                      {project.liveUrl && (
                        <Tooltip title="Live Demo">
                          <IconButton
                            component="a"
                            href={project.liveUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            size="small"
                          >
                            <LaunchIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      )}
                    </div>

                    <div className="flex items-center gap-1">
                      <IconButton
                        size="small"
                        aria-label={`Edit ${project.title}`}
                        onClick={() => {
                          setEditingProject(project);
                          setDialogOpen(true);
                        }}
                      >
                        <EditOutlinedIcon fontSize="small" />
                      </IconButton>
                      <IconButton
                        size="small"
                        color="error"
                        aria-label={`Delete ${project.title}`}
                        onClick={() => setDeletingProject(project)}
                      >
                        <DeleteOutlinedIcon fontSize="small" />
                      </IconButton>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {data.pagination.totalPages > 1 && (
            <div className="flex justify-center pt-2">
              <Pagination
                count={data.pagination.totalPages}
                page={page}
                onChange={(_event, value) => setPage(value)}
                color="primary"
              />
            </div>
          )}
        </>
      )}

      <ProjectDialog
        open={dialogOpen}
        project={editingProject}
        onClose={() => setDialogOpen(false)}
        onSave={handleSaveProject}
      />

      <ConfirmDialog
        open={Boolean(deletingProject)}
        title="Delete Project"
        description={`Are you sure you want to delete "${deletingProject?.title ?? ""}"? This action cannot be undone.`}
        loading={deleting}
        onClose={() => setDeletingProject(null)}
        onConfirm={handleDeleteProject}
      />
    </div>
  );
}
