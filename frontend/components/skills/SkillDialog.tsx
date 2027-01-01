"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Alert from "@mui/material/Alert";
import Button from "@mui/material/Button";
import CircularProgress from "@mui/material/CircularProgress";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import FormControl from "@mui/material/FormControl";
import InputLabel from "@mui/material/InputLabel";
import MenuItem from "@mui/material/MenuItem";
import Select from "@mui/material/Select";
import Slider from "@mui/material/Slider";
import TextField from "@mui/material/TextField";
import { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import type { UpsertSkillPayload } from "@/services/skill.service";
import type { Skill } from "@/types/dashboard";
import { extractApiErrorMessage } from "@/utils/api-error";
import {
  SKILL_CATEGORIES,
  skillFormSchema,
  type SkillFormValues,
} from "@/validators/dashboard.validator";

interface SkillDialogProps {
  open: boolean;
  skill: Skill | null;
  onClose: () => void;
  onSave: (payload: UpsertSkillPayload, skillId?: string) => Promise<void>;
}

export function SkillDialog({ open, skill, onClose, onSave }: SkillDialogProps) {
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<SkillFormValues>({
    resolver: zodResolver(skillFormSchema),
    defaultValues: {
      name: "",
      category: "Programming Languages",
      proficiency: 80,
    },
  });

  useEffect(() => {
    if (open) {
      reset({
        name: skill?.name ?? "",
        category:
          (skill?.category as (typeof SKILL_CATEGORIES)[number]) ??
          "Programming Languages",
        proficiency: skill?.proficiency ?? 80,
      });
    }
  }, [open, skill, reset]);

  const handleClose = () => {
    setServerError(null);
    onClose();
  };

  const onSubmit = async (values: SkillFormValues) => {
    setServerError(null);
    try {
      await onSave(values, skill?.id);
      onClose();
    } catch (err) {
      setServerError(extractApiErrorMessage(err, "Failed to save skill"));
    }
  };

  return (
    <Dialog
      open={open}
      onClose={isSubmitting ? undefined : handleClose}
      maxWidth="xs"
      fullWidth
    >
      <DialogTitle>{skill ? "Edit Skill" : "Add Skill"}</DialogTitle>
      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <DialogContent className="space-y-5">
          {serverError && <Alert severity="error">{serverError}</Alert>}

          <Controller
            name="name"
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                label="Skill name"
                placeholder="e.g. TypeScript"
                fullWidth
                required
                error={Boolean(errors.name)}
                helperText={errors.name?.message}
              />
            )}
          />

          <Controller
            name="category"
            control={control}
            render={({ field }) => (
              <FormControl fullWidth>
                <InputLabel>Category</InputLabel>
                <Select {...field} label="Category">
                  {SKILL_CATEGORIES.map((category) => (
                    <MenuItem key={category} value={category}>
                      {category}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            )}
          />

          <Controller
            name="proficiency"
            control={control}
            render={({ field }) => (
              <div className="space-y-1">
                <div className="flex items-center justify-between text-xs text-slate-300">
                  <span>Proficiency</span>
                  <span className="font-semibold text-violet-300">
                    {field.value}%
                  </span>
                </div>
                <Slider
                  value={field.value}
                  onChange={(_e, val) =>
                    field.onChange(Array.isArray(val) ? val[0] : val)
                  }
                  min={1}
                  max={100}
                  valueLabelDisplay="auto"
                />
              </div>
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
            ) : skill ? (
              "Update Skill"
            ) : (
              "Add Skill"
            )}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
