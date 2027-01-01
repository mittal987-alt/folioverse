"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import EmailOutlinedIcon from "@mui/icons-material/EmailOutlined";
import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
import Visibility from "@mui/icons-material/Visibility";
import VisibilityOff from "@mui/icons-material/VisibilityOff";
import Alert from "@mui/material/Alert";
import Button from "@mui/material/Button";
import CircularProgress from "@mui/material/CircularProgress";
import IconButton from "@mui/material/IconButton";
import InputAdornment from "@mui/material/InputAdornment";
import TextField from "@mui/material/TextField";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { GoogleAuthButton } from "@/components/auth/GoogleAuthButton";
import { useToast } from "@/context/ToastContext";
import { useAuth } from "@/hooks/useAuth";
import { extractApiErrorMessage } from "@/utils/api-error";
import { loginFormSchema, type LoginFormValues } from "@/validators/auth.validator";
import { authService } from "@/services/auth.service";

const GOOGLE_ERROR_MESSAGES: Record<string, string> = {
  google_not_configured:
    "Google sign-in is not configured yet. Add GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET in backend/.env.",
  google_auth_failed: "Google sign-in failed. Please try again.",
  google_email_unverified: "Your Google account email must be verified.",
};

export function LoginForm() {
  const { login } = useAuth();
  const { showToast } = useToast();
  const router = useRouter();
  const searchParams = useSearchParams();
  const oauthErrorKey = searchParams.get("error");
  const oauthError = oauthErrorKey ? GOOGLE_ERROR_MESSAGES[oauthErrorKey] ?? null : null;

  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [magicSent, setMagicSent] = useState(false);
  const [sendingMagicLink, setSendingMagicLink] = useState(false);

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginFormSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const onSubmit = async (values: LoginFormValues) => {
    setServerError(null);
    try {
      const authenticatedUser = await login(values);
      showToast(`Welcome back, ${authenticatedUser.name}`, "success");
      router.replace("/dashboard");
    } catch (error) {
      setServerError(extractApiErrorMessage(error, "Invalid email or password"));
    }
  };

  const email = useWatch({ control, name: "email" }) ?? "";
  const requestMagicLink = async () => {
    setServerError(null);
    setMagicSent(false);
    setSendingMagicLink(true);
    try {
      await authService.requestMagicLink(email);
      setMagicSent(true);
    } catch (error) {
      setServerError(extractApiErrorMessage(error, "Could not send a sign-in link"));
    } finally {
      setSendingMagicLink(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-5">
      {(serverError || oauthError) && (
        <Alert severity="error" role="alert">
          {serverError ?? oauthError}
        </Alert>
      )}
      {magicSent && (
        <Alert severity="success" role="status">
          If an account exists for this email, a sign-in link has been sent.
        </Alert>
      )}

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

      <Button
        type="button"
        variant="outlined"
        size="large"
        fullWidth
        disabled={sendingMagicLink || !email}
        onClick={() => void requestMagicLink()}
      >
        {sendingMagicLink ? "Sending sign-in link..." : "Email me a sign-in link"}
      </Button>

      <div className="flex items-center gap-3 text-xs text-slate-500">
        <span className="h-px flex-1 bg-slate-800" />
        <span>or use your password</span>
        <span className="h-px flex-1 bg-slate-800" />
      </div>

      <Controller
        name="password"
        control={control}
        render={({ field }) => (
          <TextField
            {...field}
            label="Password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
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
            Signing in...
          </span>
        ) : (
          "Sign in"
        )}
      </Button>

      <GoogleAuthButton label="Continue with Google" />

      <p className="text-center text-sm text-slate-400">
        Don&apos;t have an account?{" "}
        <Link
          href="/register"
          className="font-medium text-violet-400 transition-colors hover:text-violet-300"
        >
          Create one
        </Link>
      </p>
    </form>
  );
}
