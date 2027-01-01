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
import TextField from "@mui/material/TextField";
import { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import type { UpsertSocialLinkPayload } from "@/services/social-link.service";
import type { SocialLink } from "@/types/dashboard";
import { extractApiErrorMessage } from "@/utils/api-error";
import {
  SOCIAL_PLATFORMS,
  socialLinkFormSchema,
  type SocialLinkFormValues,
} from "@/validators/dashboard.validator";

interface SocialLinkDialogProps {
  open: boolean;
  socialLink: SocialLink | null;
  onClose: () => void;
  onSave: (payload: UpsertSocialLinkPayload, socialLinkId?: string) => Promise<void>;
}

export function SocialLinkDialog({
  open,
  socialLink,
  onClose,
  onSave,
}: SocialLinkDialogProps) {
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<SocialLinkFormValues>({
    resolver: zodResolver(socialLinkFormSchema),
    defaultValues: {
      platform: "GitHub",
      url: "",
    },
  });

  useEffect(() => {
    if (open) {
      reset({
        platform:
          (socialLink?.platform as (typeof SOCIAL_PLATFORMS)[number]) ?? "GitHub",
        url: socialLink?.url ?? "",
      });
    }
  }, [open, socialLink, reset]);

  const handleClose = () => {
    setServerError(null);
    onClose();
  };

  const onSubmit = async (values: SocialLinkFormValues) => {
    setServerError(null);
    try {
      await onSave(values, socialLink?.id);
      onClose();
    } catch (err) {
      setServerError(extractApiErrorMessage(err, "Failed to save social link"));
    }
  };

  return (
    <Dialog
      open={open}
      onClose={isSubmitting ? undefined : handleClose}
      maxWidth="xs"
      fullWidth
    >
      <DialogTitle>{socialLink ? "Edit Social Link" : "Add Social Link"}</DialogTitle>
      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <DialogContent className="space-y-4">
          {serverError && <Alert severity="error">{serverError}</Alert>}

          <Controller
            name="platform"
            control={control}
            render={({ field }) => (
              <FormControl fullWidth>
                <InputLabel>Platform</InputLabel>
                <Select {...field} label="Platform">
                  {SOCIAL_PLATFORMS.map((platform) => (
                    <MenuItem key={platform} value={platform}>
                      {platform}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            )}
          />

          <Controller
            name="url"
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                label="Profile URL"
                placeholder="https://github.com/username"
                fullWidth
                required
                error={Boolean(errors.url)}
                helperText={errors.url?.message}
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
            ) : socialLink ? (
              "Update Link"
            ) : (
              "Add Link"
            )}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
