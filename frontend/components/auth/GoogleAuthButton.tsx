"use client";

import Button from "@mui/material/Button";
import Divider from "@mui/material/Divider";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000/api";

export function GoogleAuthButton({ label = "Continue with Google" }: { label?: string }) {
  const handleGoogleSignIn = () => {
    window.location.assign(`${API_BASE_URL}/auth/google`);
  };

  return (
    <div className="space-y-4">
      <Divider className="text-xs text-slate-500">or</Divider>
      <Button
        type="button"
        variant="outlined"
        size="large"
        fullWidth
        onClick={handleGoogleSignIn}
        startIcon={
          <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
            <path
              fill="#EA4335"
              d="M12 10.2v3.9h5.5c-.2 1.3-1.5 3.9-5.5 3.9-3.3 0-6-2.7-6-6s2.7-6 6-6c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.8 3.5 14.6 2.6 12 2.6 6.8 2.6 2.6 6.8 2.6 12s4.2 9.4 9.4 9.4c5.4 0 9-3.8 9-9.1 0-.6-.1-1.1-.2-1.6H12z"
            />
            <path
              fill="#34A853"
              d="M3.7 7.3l3.2 2.3C7.7 7.6 9.7 6.2 12 6.2c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.8 3.5 14.6 2.6 12 2.6 8.3 2.6 5.1 4.6 3.7 7.3z"
            />
            <path
              fill="#FBBC05"
              d="M12 21.4c2.5 0 4.7-.8 6.3-2.3l-2.9-2.4c-.8.6-1.9 1-3.4 1-2.6 0-4.9-1.8-5.7-4.2l-3.2 2.5c1.4 2.9 4.5 5.4 8.9 5.4z"
            />
            <path
              fill="#4285F4"
              d="M20.8 12.3c0-.6-.1-1.1-.2-1.6H12v3.9h5.5c-.3 1.4-1.1 2.4-2.1 3.1l2.9 2.4c1.7-1.6 2.5-3.9 2.5-7.8z"
            />
          </svg>
        }
      >
        {label}
      </Button>
    </div>
  );
}
