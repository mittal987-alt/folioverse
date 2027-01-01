"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
import LogoutOutlinedIcon from "@mui/icons-material/LogoutOutlined";
import Alert from "@mui/material/Alert";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import CircularProgress from "@mui/material/CircularProgress";
import FormControlLabel from "@mui/material/FormControlLabel";
import Switch from "@mui/material/Switch";
import TextField from "@mui/material/TextField";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { useToast } from "@/context/ToastContext";
import { useAuth } from "@/hooks/useAuth";
import { authService } from "@/services/auth.service";
import { portfolioService } from "@/services/portfolio.service";
import { extractApiErrorMessage } from "@/utils/api-error";
import {
  changePasswordFormSchema,
  type ChangePasswordFormValues,
} from "@/validators/dashboard.validator";

export default function SettingsPage() {
  const { user, logout, refreshSession } = useAuth();
  const { showToast } = useToast();
  const router = useRouter();

  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [togglingVisibility, setTogglingVisibility] = useState(false);

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ChangePasswordFormValues>({
    resolver: zodResolver(changePasswordFormSchema),
    defaultValues: {
      currentPassword: "",
      newPassword: "",
      confirmNewPassword: "",
    },
  });

  const onSubmitPassword = async (values: ChangePasswordFormValues) => {
    setPasswordError(null);
    try {
      await authService.changePassword({
        currentPassword: values.currentPassword,
        newPassword: values.newPassword,
      });
      reset();
      showToast("Password updated successfully", "success");
    } catch (err) {
      setPasswordError(extractApiErrorMessage(err, "Failed to update password"));
    }
  };

  const handleToggleVisibility = async (isPublished: boolean) => {
    setTogglingVisibility(true);
    try {
      await portfolioService.update({ isPublished });
      await refreshSession();
      showToast(
        isPublished ? "Portfolio is now public" : "Portfolio set to private draft",
        "success",
      );
    } catch (err) {
      showToast(extractApiErrorMessage(err, "Failed to update visibility"), "error");
    } finally {
      setTogglingVisibility(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    showToast("Signed out successfully", "info");
    router.replace("/login");
  };

  const isPublished = Boolean(user?.profile?.portfolio?.isPublished);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-50">Settings</h1>
        <p className="text-sm text-slate-400">
          Manage your account security, portfolio visibility, and session.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Account Info + Visibility + Logout */}
        <div className="space-y-6 lg:col-span-5">
          <Card elevation={0}>
            <CardContent className="space-y-4 p-6">
              <h2 className="text-base font-semibold text-slate-100">
                Account Information
              </h2>
              <div className="space-y-2.5 text-sm">
                <div>
                  <p className="text-xs text-slate-400">Name</p>
                  <p className="font-medium text-slate-100">{user?.name}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-400">Email</p>
                  <p className="font-medium text-slate-100">{user?.email}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-400">Username</p>
                  <p className="font-mono text-xs text-violet-300">
                    @{user?.profile?.username ?? "—"}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card elevation={0}>
            <CardContent className="space-y-4 p-6">
              <h2 className="text-base font-semibold text-slate-100">
                Profile Visibility
              </h2>
              <p className="text-xs text-slate-400">
                Control whether your portfolio is publicly accessible.
              </p>
              <FormControlLabel
                control={
                  <Switch
                    checked={isPublished}
                    disabled={togglingVisibility}
                    onChange={(e) => void handleToggleVisibility(e.target.checked)}
                  />
                }
                label={isPublished ? "Publicly Published" : "Private Draft"}
              />
            </CardContent>
          </Card>

          <Card elevation={0}>
            <CardContent className="flex items-center justify-between gap-4 p-6">
              <div>
                <h2 className="text-base font-semibold text-slate-100">Session</h2>
                <p className="text-xs text-slate-400">
                  Revoke your current refresh token and sign out.
                </p>
              </div>
              <Button
                variant="outlined"
                color="error"
                startIcon={<LogoutOutlinedIcon fontSize="small" />}
                onClick={() => void handleLogout()}
              >
                Log out
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Change Password */}
        <Card elevation={0} className="lg:col-span-7">
          <CardContent className="p-6">
            <div className="mb-5 flex items-center gap-2">
              <LockOutlinedIcon fontSize="small" className="text-violet-400" />
              <h2 className="text-base font-semibold text-slate-100">
                Change Password
              </h2>
            </div>

            <form
              onSubmit={handleSubmit(onSubmitPassword)}
              noValidate
              className="space-y-4"
            >
              {passwordError && <Alert severity="error">{passwordError}</Alert>}

              <Controller
                name="currentPassword"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="Current password"
                    type="password"
                    autoComplete="current-password"
                    fullWidth
                    required
                    error={Boolean(errors.currentPassword)}
                    helperText={errors.currentPassword?.message}
                  />
                )}
              />

              <Controller
                name="newPassword"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="New password"
                    type="password"
                    autoComplete="new-password"
                    fullWidth
                    required
                    error={Boolean(errors.newPassword)}
                    helperText={errors.newPassword?.message}
                  />
                )}
              />

              <Controller
                name="confirmNewPassword"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="Confirm new password"
                    type="password"
                    autoComplete="new-password"
                    fullWidth
                    required
                    error={Boolean(errors.confirmNewPassword)}
                    helperText={errors.confirmNewPassword?.message}
                  />
                )}
              />

              <div className="flex justify-end pt-2">
                <Button type="submit" variant="contained" disabled={isSubmitting}>
                  {isSubmitting ? (
                    <span className="inline-flex items-center gap-2">
                      <CircularProgress size={16} color="inherit" />
                      Updating...
                    </span>
                  ) : (
                    "Update Password"
                  )}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
