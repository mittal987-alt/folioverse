"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import CancelOutlinedIcon from "@mui/icons-material/CancelOutlined";
import CheckCircleOutlinedIcon from "@mui/icons-material/CheckCircleOutlined";
import DescriptionOutlinedIcon from "@mui/icons-material/DescriptionOutlined";
import SaveOutlinedIcon from "@mui/icons-material/SaveOutlined";
import Alert from "@mui/material/Alert";
import Avatar from "@mui/material/Avatar";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import CircularProgress from "@mui/material/CircularProgress";
import InputAdornment from "@mui/material/InputAdornment";
import Skeleton from "@mui/material/Skeleton";
import TextField from "@mui/material/TextField";
import { useCallback, useEffect, useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { ProfileCompletion } from "@/components/dashboard/ProfileCompletion";
import { useToast } from "@/context/ToastContext";
import { useAuth } from "@/hooks/useAuth";
import { useUsernameAvailability } from "@/hooks/useUsernameAvailability";
import { profileService } from "@/services/profile.service";
import type { ProfileDetails } from "@/types/dashboard";
import { extractApiErrorMessage } from "@/utils/api-error";
import { publishProfilePreviewDraft } from "@/utils/preview-sync";
import {
  profileFormSchema,
  type ProfileFormValues,
} from "@/validators/dashboard.validator";

export default function ProfilePage() {
  const { refreshSession } = useAuth();
  const { showToast } = useToast();

  const [profile, setProfile] = useState<ProfileDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<ProfileFormValues>({
    resolver: zodResolver(profileFormSchema),
    defaultValues: {
      name: "",
      username: "",
      headline: "",
      bio: "",
      location: "",
      avatar: "",
      resumeUrl: "",
      publicContactEmail: "",
    },
  });

  const watchedAvatar = useWatch({ control, name: "avatar" });
  const watchedName = useWatch({ control, name: "name" });
  const watchedResumeUrl = useWatch({ control, name: "resumeUrl" });
  const watchedUsername = useWatch({ control, name: "username" });
  const usernameStatus = useUsernameAvailability(watchedUsername, profile?.username);
  const watchedHeadline = useWatch({ control, name: "headline" });
  const watchedBio = useWatch({ control, name: "bio" });
  const watchedLocation = useWatch({ control, name: "location" });
  const watchedPublicContactEmail = useWatch({ control, name: "publicContactEmail" });

  useEffect(() => {
    publishProfilePreviewDraft({
      name: watchedName || "Your Name",
      username: watchedUsername,
      headline: watchedHeadline || null,
      bio: watchedBio || null,
      location: watchedLocation || null,
      avatar: watchedAvatar || null,
      resumeUrl: watchedResumeUrl || null,
      publicContactEmail: watchedPublicContactEmail || null,
    });
  }, [
    watchedName,
    watchedUsername,
    watchedHeadline,
    watchedBio,
    watchedLocation,
    watchedAvatar,
    watchedResumeUrl,
    watchedPublicContactEmail,
  ]);

  const loadProfile = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const data = await profileService.getProfile();
      setProfile(data);
      reset({
        name: data.user.name,
        username: data.username,
        headline: data.headline ?? "",
        bio: data.bio ?? "",
        location: data.location ?? "",
        avatar: data.avatar ?? "",
        resumeUrl: data.resumeUrl ?? "",
        publicContactEmail: data.publicContactEmail ?? "",
      });
    } catch (err) {
      setLoadError(extractApiErrorMessage(err, "Failed to load profile"));
    } finally {
      setLoading(false);
    }
  }, [reset]);

  useEffect(() => {
    let active = true;
    profileService
      .getProfile()
      .then((data) => {
        if (active) {
          setProfile(data);
          setLoadError(null);
          reset({
            name: data.user.name,
            username: data.username,
            headline: data.headline ?? "",
            bio: data.bio ?? "",
            location: data.location ?? "",
            avatar: data.avatar ?? "",
            resumeUrl: data.resumeUrl ?? "",
            publicContactEmail: data.publicContactEmail ?? "",
          });
        }
      })
      .catch((err) => {
        if (active) {
          setLoadError(extractApiErrorMessage(err, "Failed to load profile"));
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [reset]);

  const onSubmit = async (values: ProfileFormValues) => {
    setSubmitError(null);
    try {
      const updated = await profileService.updateProfile({
        name: values.name,
        username: values.username,
        headline: values.headline || null,
        bio: values.bio || null,
        location: values.location || null,
        avatar: values.avatar || null,
        resumeUrl: values.resumeUrl || null,
        publicContactEmail: values.publicContactEmail || null,
      });
      setProfile(updated);
      reset({
        name: updated.user.name,
        username: updated.username,
        headline: updated.headline ?? "",
        bio: updated.bio ?? "",
        location: updated.location ?? "",
        avatar: updated.avatar ?? "",
        resumeUrl: updated.resumeUrl ?? "",
        publicContactEmail: updated.publicContactEmail ?? "",
      });
      await refreshSession();
      showToast("Profile updated successfully", "success");
    } catch (err) {
      setSubmitError(extractApiErrorMessage(err, "Failed to update profile"));
    }
  };

  if (loading) {
    return (
      <div className="grid gap-6 lg:grid-cols-12">
        <Skeleton variant="rounded" height={540} className="lg:col-span-8" />
        <Skeleton variant="rounded" height={340} className="lg:col-span-4" />
      </div>
    );
  }

  if (loadError || !profile) {
    return (
      <Alert
        severity="error"
        action={
          <Button color="inherit" size="small" onClick={() => void loadProfile()}>
            Retry
          </Button>
        }
      >
        {loadError ?? "Unable to load profile."}
      </Alert>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-50">My Profile</h1>
        <p className="text-sm text-slate-400">
          Update your personal details, username, avatar, and resume link.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <Card elevation={0} className="lg:col-span-8">
          <CardContent className="p-6">
            <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
              {submitError && (
                <Alert severity="error" role="alert">
                  {submitError}
                </Alert>
              )}

              {/* Avatar Preview Header */}
              <div className="flex flex-wrap items-center gap-4 rounded-xl border border-slate-800/80 bg-[#070B19]/60 p-4">
                <Avatar
                  src={watchedAvatar || undefined}
                  alt={watchedName || "Profile avatar"}
                  sx={{ width: 64, height: 64, bgcolor: "#7C3AED", fontSize: "1.25rem" }}
                >
                  {(watchedName || "U").slice(0, 2).toUpperCase()}
                </Avatar>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-slate-100">
                    {watchedName || "Your Name"}
                  </p>
                  <p className="truncate text-xs text-slate-400">
                    {profile.user.email}
                  </p>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <Controller
                  name="name"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      label="Full name"
                      fullWidth
                      required
                      error={Boolean(errors.name)}
                      helperText={errors.name?.message}
                    />
                  )}
                />

                <Controller
                  name="username"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      label="Username"
                      fullWidth
                      required
                      error={Boolean(errors.username) || usernameStatus === "taken"}
                      helperText={
                        errors.username?.message ??
                        (usernameStatus === "taken"
                          ? "This username is already taken"
                          : usernameStatus === "available"
                            ? "Username is available"
                            : "Unique handle for your portfolio")
                      }
                      slotProps={{
                        input: {
                          endAdornment: (
                            <InputAdornment position="end">
                              {usernameStatus === "checking" && (
                                <CircularProgress size={16} />
                              )}
                              {usernameStatus === "available" && (
                                <CheckCircleOutlinedIcon
                                  fontSize="small"
                                  color="success"
                                />
                              )}
                              {usernameStatus === "taken" && (
                                <CancelOutlinedIcon fontSize="small" color="error" />
                              )}
                            </InputAdornment>
                          ),
                        },
                      }}
                    />
                  )}
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <Controller
                  name="headline"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      label="Professional headline"
                      placeholder="e.g. Full-Stack & 3D Web Engineer"
                      fullWidth
                      error={Boolean(errors.headline)}
                      helperText={errors.headline?.message}
                    />
                  )}
                />

                <Controller
                  name="location"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      label="Location"
                      placeholder="e.g. Bengaluru, India"
                      fullWidth
                      error={Boolean(errors.location)}
                      helperText={errors.location?.message}
                    />
                  )}
                />
              </div>

              <Controller
                name="bio"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="Bio"
                    multiline
                    minRows={4}
                    placeholder="Share your engineering focus, experience, and what you build."
                    fullWidth
                    error={Boolean(errors.bio)}
                    helperText={errors.bio?.message}
                  />
                )}
              />

              <div id="resume" className="grid gap-4 sm:grid-cols-2">
                <Controller
                  name="avatar"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      label="Profile picture URL"
                      placeholder="https://..."
                      fullWidth
                      error={Boolean(errors.avatar)}
                      helperText={errors.avatar?.message}
                    />
                  )}
                />

                <Controller
                  name="resumeUrl"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      label="Resume URL"
                      placeholder="https://..."
                      fullWidth
                      error={Boolean(errors.resumeUrl)}
                      helperText={errors.resumeUrl?.message}
                    />
                  )}
                />
              </div>

              <Controller
                name="publicContactEmail"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="Public contact email"
                    type="email"
                    placeholder="hello@example.com"
                    fullWidth
                    error={Boolean(errors.publicContactEmail)}
                    helperText={
                      errors.publicContactEmail?.message ??
                      "Optional. This address appears on published portfolios; your sign-in email stays private."
                    }
                  />
                )}
              />

              {watchedResumeUrl && !errors.resumeUrl && (
                <div className="flex items-center justify-between rounded-xl border border-slate-800 bg-[#070B19]/60 px-4 py-2.5 text-xs">
                  <span className="inline-flex items-center gap-2 text-slate-300">
                    <DescriptionOutlinedIcon fontSize="small" className="text-violet-400" />
                    Resume link configured
                  </span>
                  <a
                    href={watchedResumeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-medium text-violet-400 hover:text-violet-300"
                  >
                    Open resume
                  </a>
                </div>
              )}

              <div className="flex justify-end pt-2">
                <Button
                  type="submit"
                  variant="contained"
                  disabled={isSubmitting || !isDirty}
                  startIcon={
                    isSubmitting ? (
                      <CircularProgress size={16} color="inherit" />
                    ) : (
                      <SaveOutlinedIcon fontSize="small" />
                    )
                  }
                >
                  {isSubmitting ? "Saving..." : "Save Changes"}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        <div className="lg:col-span-4">
          <div className="space-y-6">
            <Card elevation={0} className="overflow-hidden">
              <CardContent className="p-4">
                <div className="mb-3 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-slate-100">Live portfolio preview</p>
                    <p className="text-xs text-slate-400">Updates while you edit</p>
                  </div>
                  <Button
                    component="a"
                    href="/dashboard/portfolio/preview"
                    target="_blank"
                    rel="noopener noreferrer"
                    size="small"
                    variant="outlined"
                  >
                    Open
                  </Button>
                </div>
                <iframe
                  src="/dashboard/portfolio/preview?embed=1"
                  title="Live portfolio preview"
                  className="h-[520px] w-full rounded-xl border border-slate-800 bg-slate-950"
                />
              </CardContent>
            </Card>
            <ProfileCompletion completion={profile.completion} />
          </div>
        </div>
      </div>
    </div>
  );
}
