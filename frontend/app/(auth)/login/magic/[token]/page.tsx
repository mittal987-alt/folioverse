"use client";

import Alert from "@mui/material/Alert";
import CircularProgress from "@mui/material/CircularProgress";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { useAuth } from "@/hooks/useAuth";
import { authService } from "@/services/auth.service";
import { extractApiErrorMessage } from "@/utils/api-error";

export default function MagicLinkVerifyPage() {
  const params = useParams<{ token: string }>();
  const router = useRouter();
  const { refreshSession } = useAuth();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const verify = async () => {
      try {
        await authService.verifyMagicLink(decodeURIComponent(params.token));
        await refreshSession();
        if (active) router.replace("/dashboard");
      } catch (reason) {
        if (active) {
          setError(extractApiErrorMessage(reason, "This sign-in link is invalid or has expired."));
        }
      }
    };
    void verify();
    return () => {
      active = false;
    };
  }, [params.token, refreshSession, router]);

  return (
    <AuthLayout title="Signing you in" subtitle="Verifying your secure FolioVerse sign-in link.">
      {error ? (
        <Alert severity="error" action={
          <button
            type="button"
            className="text-xs font-semibold underline"
            onClick={() => router.replace("/login")}
          >
            Back to login
          </button>
        }>
          {error}
        </Alert>
      ) : (
        <div className="flex items-center justify-center gap-3 text-sm text-slate-300">
          <CircularProgress size={20} />
          Verifying...
        </div>
      )}
    </AuthLayout>
  );
}
