"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import AlternateEmailIcon from "@mui/icons-material/AlternateEmail";
import CancelOutlinedIcon from "@mui/icons-material/CancelOutlined";
import CheckCircleOutlinedIcon from "@mui/icons-material/CheckCircleOutlined";
import EmailOutlinedIcon from "@mui/icons-material/EmailOutlined";
import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
import PersonOutlinedIcon from "@mui/icons-material/PersonOutlined";
import Visibility from "@mui/icons-material/Visibility";
import VisibilityOff from "@mui/icons-material/VisibilityOff";
import Alert from "@mui/material/Alert";
import Button from "@mui/material/Button";
import CircularProgress from "@mui/material/CircularProgress";
import IconButton from "@mui/material/IconButton";
import InputAdornment from "@mui/material/InputAdornment";
import LinearProgress from "@mui/material/LinearProgress";
import TextField from "@mui/material/TextField";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { GoogleAuthButton } from "@/components/auth/GoogleAuthButton";
import { useToast } from "@/context/ToastContext";
import { useAuth } from "@/hooks/useAuth";
import { useUsernameAvailability } from "@/hooks/useUsernameAvailability";
import { extractApiErrorMessage } from "@/utils/api-error";
import {
  getPasswordStrength,
  registerFormSchema,
  type RegisterFormValues,
} from "@/validators/auth.validator";

export function RegisterForm() {
  const { register } = useAuth();
  const { showToast } = useToast();
  const router = useRouter();

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerFormSchema),
    defaultValues: {
      name: "",
      email: "",
      username: "",
      password: "",
      confirmPassword: "",
    },
  });

  const watchedPassword = useWatch({ control, name: "password" });
  const watchedUsername = useWatch({ control, name: "username" });
  const usernameStatus = useUsernameAvailability(watchedUsername);
  const passwordStrength = getPasswordStrength(watchedPassword ?? "");

  const onSubmit = async (values: RegisterFormValues) => {
    setServerError(null);
    try {
      const createdUser = await register({
        name: values.name,
        email: values.email,
        username: values.username,
        password: values.password,
      });
      showToast(`Account created! Welcome, ${createdUser.name}`, "success");
      router.replace("/dashboard");
    } catch (error) {
      setServerError(extractApiErrorMessage(error, "Registration failed"));
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-4">
      {serverError && (
        <Alert severity="error" role="alert">
          {serverError}
        </Alert>
      )}

      <Controller
        name="name"
        control={control}
        render={({ field }) => (
          <TextField
            {...field}
            label="Full name"
            autoComplete="name"
            fullWidth
            required
            error={Boolean(errors.name)}
            helperText={errors.name?.message}
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <PersonOutlinedIcon fontSize="small" className="text-slate-400" />
                  </InputAdornment>
                ),
              },
            }}
          />
        )}
      />

      <Controller
        name="email"
        control={control}
        render={({ field }) => (
          <TextField
            {...field}
            label="Email address"
            type="email"
            autoComplete="email"
            fullWidth
            required
            error={Boolean(errors.email)}
            helperText={errors.email?.message}
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <EmailOutlinedIcon fontSize="small" className="text-slate-400" />
                  </InputAdornment>
                ),
              },
            }}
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
            autoComplete="username"
            fullWidth
            required
            error={Boolean(errors.username) || usernameStatus === "taken"}
            helperText={
              errors.username?.message ??
              (usernameStatus === "taken"
                ? "This username is already taken"
                : usernameStatus === "available"
                  ? `Available! Portfolio URL slug: /${watchedUsername.trim().toLowerCase()}`
                  : watchedUsername
                    ? `Portfolio URL slug: /${watchedUsername.trim().toLowerCase()}`
                    : "Lowercase letters, numbers, hyphens, or underscores")
            }
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <AlternateEmailIcon fontSize="small" className="text-slate-400" />
                  </InputAdornment>
                ),
                endAdornment: (
                  <InputAdornment position="end">
                    {usernameStatus === "checking" && <CircularProgress size={16} />}
                    {usernameStatus === "available" && (
                      <CheckCircleOutlinedIcon fontSize="small" color="success" />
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

      <div className="space-y-2">
        <Controller
          name="password"
          control={control}
          render={({ field }) => (
            <TextField
              {...field}
              label="Password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              fullWidth
              required
              error={Boolean(errors.password)}
              helperText={errors.password?.message}
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <LockOutlinedIcon fontSize="small" className="text-slate-400" />
                    </InputAdornment>
                  ),
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        aria-label={showPassword ? "Hide password" : "Show password"}
                        onClick={() => setShowPassword((prev) => !prev)}
                        edge="end"
                        size="small"
                      >
                        {showPassword ? (
                          <VisibilityOff fontSize="small" />
                        ) : (
                          <Visibility fontSize="small" />
                        )}
                      </IconButton>
                    </InputAdornment>
                  ),
                },
              }}
            />
          )}
        />

        {watchedPassword && (
          <div className="space-y-1 px-0.5">
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-400">Password strength</span>
              <span className="font-medium text-slate-200">
                {passwordStrength.label}
              </span>
            </div>
            <LinearProgress
              variant="determinate"
              value={passwordStrength.score}
              color={passwordStrength.color}
              sx={{ height: 6, borderRadius: 999 }}
            />
          </div>
        )}
      </div>

      <Controller
        name="confirmPassword"
        control={control}
        render={({ field }) => (
          <TextField
            {...field}
            label="Confirm password"
            type={showConfirmPassword ? "text" : "password"}
            autoComplete="new-password"
            fullWidth
            required
            error={Boolean(errors.confirmPassword)}
            helperText={errors.confirmPassword?.message}
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <LockOutlinedIcon fontSize="small" className="text-slate-400" />
                  </InputAdornment>
                ),
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      aria-label={
                        showConfirmPassword
                          ? "Hide confirm password"
                          : "Show confirm password"
                      }
                      onClick={() => setShowConfirmPassword((prev) => !prev)}
                      edge="end"
                      size="small"
                    >
                      {showConfirmPassword ? (
                        <VisibilityOff fontSize="small" />
                      ) : (
                        <Visibility fontSize="small" />
                      )}
                    </IconButton>
                  </InputAdornment>
                ),
              },
            }}
          />
        )}
      />

      <Button
        type="submit"
        variant="contained"
        color="primary"
        size="large"
        fullWidth
        disabled={isSubmitting}
        className="mt-1"
      >
        {isSubmitting ? (
          <span className="inline-flex items-center gap-2">
            <CircularProgress size={18} color="inherit" />
            Creating account...
          </span>
        ) : (
          "Create account"
        )}
      </Button>

      <GoogleAuthButton label="Sign up with Google" />

      <p className="text-center text-sm text-slate-400">
        Already have an account?{" "}
        <Link
          href="/login"
          className="font-medium text-violet-400 transition-colors hover:text-violet-300"
        >
          Sign in
        </Link>
      </p>
    </form>
  );
}
