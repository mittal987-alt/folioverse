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
import { Controller, useForm, useWatch } from "react-hook-form";
import type { UpsertExperiencePayload } from "@/services/experience.service";
import type { Experience } from "@/types/dashboard";
import { extractApiErrorMessage } from "@/utils/api-error";
import {
  experienceFormSchema,
  type ExperienceFormValues,
} from "@/validators/dashboard.validator";

interface ExperienceDialogProps {
  open: boolean;
  experience: Experience | null;
  onClose: () => void;
  onSave: (payload: UpsertExperiencePayload, experienceId?: string) => Promise<void>;
}

const toDateInput = (iso: string | null | undefined): string =>
  iso ? iso.slice(0, 10) : "";

export function ExperienceDialog({
  open,
  experience,
  onClose,
  onSave,
}: ExperienceDialogProps) {
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    reset,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<ExperienceFormValues>({
    resolver: zodResolver(experienceFormSchema),
    defaultValues: {
      company: "",
      position: "",
      description: "",
      startDate: "",
      endDate: "",
      current: false,
    },
  });

  const isCurrent = useWatch({ control, name: "current" });

  useEffect(() => {
    if (open) {
      reset({
        company: experience?.company ?? "",
        position: experience?.position ?? "",
        description: experience?.description ?? "",
        startDate: toDateInput(experience?.startDate),
        endDate: toDateInput(experience?.endDate),
        current: experience?.current ?? false,
      });
    }
  }, [open, experience, reset]);

  const handleClose = () => {
    setServerError(null);
    onClose();
  };

  const onSubmit = async (values: ExperienceFormValues) => {
    setServerError(null);
    try {
      await onSave(
        {
          company: values.company,
          position: values.position,
          description: values.description || null,
          startDate: values.startDate,
          endDate: values.current ? null : values.endDate || null,
          current: values.current,
        },
        experience?.id,
      );
      onClose();
    } catch (err) {
      setServerError(extractApiErrorMessage(err, "Failed to save experience"));
    }
  };

  return (
    <Dialog
      open={open}
      onClose={isSubmitting ? undefined : handleClose}
      maxWidth="sm"
      fullWidth
    >
      <DialogTitle>{experience ? "Edit Experience" : "Add Experience"}</DialogTitle>
      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <DialogContent className="space-y-4">
          {serverError && <Alert severity="error">{serverError}</Alert>}

          <div className="grid gap-4 sm:grid-cols-2">
            <Controller
              name="company"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Company"
                  placeholder="e.g. FolioVerse Labs"
                  fullWidth
                  required
                  error={Boolean(errors.company)}
                  helperText={errors.company?.message}
                />
              )}
            />

            <Controller
              name="position"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Position / Role"
                  placeholder="e.g. Backend Engineer Intern"
                  fullWidth
                  required
                  error={Boolean(errors.position)}
                  helperText={errors.position?.message}
                />
              )}
            />
          </div>

          <Controller
            name="current"
            control={control}
            render={({ field }) => (
              <FormControlLabel
                control={
                  <Switch
                    checked={field.value}
                    onChange={(event) => {
                      const checked = event.target.checked;
                      field.onChange(checked);
                      if (checked) {
                        setValue("endDate", "", { shouldValidate: true });
                      }
                    }}
                  />
                }
                label="I currently work here"
              />
            )}
          />

          <div className="grid gap-4 sm:grid-cols-2">
            <Controller
              name="startDate"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Start date"
                  type="date"
                  fullWidth
                  required
                  slotProps={{ inputLabel: { shrink: true } }}
                  error={Boolean(errors.startDate)}
                  helperText={errors.startDate?.message}
                />
              )}
            />

            <Controller
              name="endDate"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="End date"
                  type="date"
                  fullWidth
                  disabled={isCurrent}
                  slotProps={{ inputLabel: { shrink: true } }}
                  error={Boolean(errors.endDate)}
                  helperText={
                    isCurrent ? "Disabled for current role" : errors.endDate?.message
                  }
                />
              )}
            />
          </div>

          <Controller
            name="description"
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                label="Responsibilities & impact"
                multiline
                minRows={3}
                fullWidth
                error={Boolean(errors.description)}
                helperText={errors.description?.message}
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
            ) : experience ? (
              "Update Experience"
            ) : (
              "Add Experience"
            )}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
