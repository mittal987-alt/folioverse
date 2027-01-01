"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Alert from "@mui/material/Alert";
import Button from "@mui/material/Button";
import CircularProgress from "@mui/material/CircularProgress";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import TextField from "@mui/material/TextField";
import { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import type { UpsertEducationPayload } from "@/services/education.service";
import type { Education } from "@/types/dashboard";
import { extractApiErrorMessage } from "@/utils/api-error";
import {
  educationFormSchema,
  type EducationFormValues,
} from "@/validators/dashboard.validator";

interface EducationDialogProps {
  open: boolean;
  education: Education | null;
  onClose: () => void;
  onSave: (payload: UpsertEducationPayload, educationId?: string) => Promise<void>;
}

const toDateInput = (iso: string | null | undefined): string =>
  iso ? iso.slice(0, 10) : "";

export function EducationDialog({
  open,
  education,
  onClose,
  onSave,
}: EducationDialogProps) {
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<EducationFormValues>({
    resolver: zodResolver(educationFormSchema),
    defaultValues: {
      institution: "",
      degree: "",
      field: "",
      startDate: "",
      endDate: "",
      description: "",
    },
  });

  useEffect(() => {
    if (open) {
      reset({
        institution: education?.institution ?? "",
        degree: education?.degree ?? "",
        field: education?.field ?? "",
        startDate: toDateInput(education?.startDate),
        endDate: toDateInput(education?.endDate),
        description: education?.description ?? "",
      });
    }
  }, [open, education, reset]);

  const handleClose = () => {
    setServerError(null);
    onClose();
  };

  const onSubmit = async (values: EducationFormValues) => {
    setServerError(null);
    try {
      await onSave(
        {
          institution: values.institution,
          degree: values.degree,
          field: values.field,
          startDate: values.startDate,
          endDate: values.endDate || null,
          description: values.description || null,
        },
        education?.id,
      );
      onClose();
    } catch (err) {
      setServerError(extractApiErrorMessage(err, "Failed to save education"));
    }
  };

  return (
    <Dialog
      open={open}
      onClose={isSubmitting ? undefined : handleClose}
      maxWidth="sm"
      fullWidth
    >
      <DialogTitle>{education ? "Edit Education" : "Add Education"}</DialogTitle>
      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <DialogContent className="space-y-4">
          {serverError && <Alert severity="error">{serverError}</Alert>}

          <Controller
            name="institution"
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                label="Institution"
                placeholder="e.g. IIT Delhi"
                fullWidth
                required
                error={Boolean(errors.institution)}
                helperText={errors.institution?.message}
              />
            )}
          />

          <div className="grid gap-4 sm:grid-cols-2">
            <Controller
              name="degree"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Degree"
                  placeholder="e.g. B.Tech"
                  fullWidth
                  required
                  error={Boolean(errors.degree)}
                  helperText={errors.degree?.message}
                />
              )}
            />

            <Controller
              name="field"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Field of study"
                  placeholder="e.g. Computer Science"
                  fullWidth
                  required
                  error={Boolean(errors.field)}
                  helperText={errors.field?.message}
                />
              )}
            />
          </div>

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
                  label="End date (optional)"
                  type="date"
                  fullWidth
                  slotProps={{ inputLabel: { shrink: true } }}
                  error={Boolean(errors.endDate)}
                  helperText={errors.endDate?.message}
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
                label="Description"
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
            ) : education ? (
              "Update Education"
            ) : (
              "Add Education"
            )}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
