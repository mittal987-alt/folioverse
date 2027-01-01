"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Alert from "@mui/material/Alert";
import Button from "@mui/material/Button";
import CircularProgress from "@mui/material/CircularProgress";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import FormControlLabel from "@mui/material/FormControlLabel";
import Switch from "@mui/material/Switch";
import TextField from "@mui/material/TextField";
import { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import type { UpsertProjectPayload } from "@/services/project.service";
import type { Project } from "@/types/dashboard";
import { extractApiErrorMessage } from "@/utils/api-error";
import {
  projectFormSchema,
  type ProjectFormValues,
} from "@/validators/dashboard.validator";

interface ProjectDialogProps {
  open: boolean;
  project: Project | null;
  onClose: () => void;
  onSave: (payload: UpsertProjectPayload, projectId?: string) => Promise<void>;
}

export function ProjectDialog({
  open,
  project,
  onClose,
  onSave,
}: ProjectDialogProps) {
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ProjectFormValues>({
    resolver: zodResolver(projectFormSchema),
    defaultValues: {
      title: "",
      description: "",
      imageUrl: "",
      githubUrl: "",
      liveUrl: "",
      techStackText: "",
      featured: false,
    },
  });

  useEffect(() => {
    if (open) {
      reset({
        title: project?.title ?? "",
        description: project?.description ?? "",
        imageUrl: project?.imageUrl ?? "",
        githubUrl: project?.githubUrl ?? "",
        liveUrl: project?.liveUrl ?? "",
        techStackText: project?.techStack.join(", ") ?? "",
        featured: project?.featured ?? false,
      });
    }
  }, [open, project, reset]);

  const handleClose = () => {
    setServerError(null);
    onClose();
  };

  const onSubmit = async (values: ProjectFormValues) => {
    setServerError(null);
    const techStack = values.techStackText
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);

    try {
      await onSave(
        {
          title: values.title,
          description: values.description || null,
          imageUrl: values.imageUrl || null,
          githubUrl: values.githubUrl || null,
          liveUrl: values.liveUrl || null,
          techStack,
          featured: values.featured,
        },
        project?.id,
      );
      onClose();
    } catch (err) {
      setServerError(extractApiErrorMessage(err, "Failed to save project"));
    }
  };

  return (
    <Dialog
      open={open}
      onClose={isSubmitting ? undefined : handleClose}
      maxWidth="sm"
      fullWidth
    >
      <DialogTitle>{project ? "Edit Project" : "Add Project"}</DialogTitle>
      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <DialogContent className="space-y-4">
          {serverError && <Alert severity="error">{serverError}</Alert>}

          <Controller
            name="title"
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                label="Project title"
                fullWidth
                required
                error={Boolean(errors.title)}
                helperText={errors.title?.message}
              />
            )}
          />

          <Controller
            name="description"
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                label="Description"
                multiline
                minRows={3}
                fullWidth
                error={Boolean(errors.description)}
                helperText={errors.description?.message}
              />
            )}
          />

          <Controller
            name="techStackText"
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                label="Technologies (comma-separated)"
                placeholder="TypeScript, Next.js, Three.js, PostgreSQL"
                fullWidth
                error={Boolean(errors.techStackText)}
                helperText={errors.techStackText?.message}
              />
            )}
          />

          <Controller
            name="imageUrl"
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                label="Thumbnail image URL"
                placeholder="https://..."
                fullWidth
                error={Boolean(errors.imageUrl)}
                helperText={errors.imageUrl?.message}
              />
            )}
          />

          <div className="grid gap-4 sm:grid-cols-2">
            <Controller
              name="githubUrl"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="GitHub URL"
                  placeholder="https://github.com/..."
                  fullWidth
                  error={Boolean(errors.githubUrl)}
                  helperText={errors.githubUrl?.message}
                />
              )}
            />

            <Controller
              name="liveUrl"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Live demo URL"
                  placeholder="https://..."
                  fullWidth
                  error={Boolean(errors.liveUrl)}
                  helperText={errors.liveUrl?.message}
                />
              )}
            />
          </div>

          <Controller
            name="featured"
            control={control}
            render={({ field }) => (
              <FormControlLabel
                control={
                  <Switch
                    checked={field.value}
                    onChange={(event) => field.onChange(event.target.checked)}
                  />
                }
                label="Feature this project on portfolio"
              />
            )}
          />
        </DialogContent>

        <DialogActions className="px-6 pb-4">
          <Button onClick={handleClose} disabled={isSubmitting} color="inherit">
            Cancel
          </Button>
          <Button type="submit" variant="contained" disabled={isSubmitting}>
            {isSubmitting ? (
              <span className="inline-flex items-center gap-2">
                <CircularProgress size={16} color="inherit" />
                Saving...
              </span>
            ) : project ? (
              "Update Project"
            ) : (
              "Create Project"
            )}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
