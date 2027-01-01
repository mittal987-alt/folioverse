"use client";

import AutoAwesomeIcon from "@mui/icons-material/AutoAwesome";
import Button from "@mui/material/Button";
import Link from "next/link";
import { AuthProvider } from "@/context/AuthContext";
import { useAuth } from "@/hooks/useAuth";

export default function HomePage() {
  return (
    <AuthProvider>
      <HomeContent />
    </AuthProvider>
  );
}

function HomeContent() {
  const { isAuthenticated, loading } = useAuth();

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-[#070B19] px-4 py-16 text-center text-slate-50">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/4 left-1/2 h-96 w-96 -translate-x-1/2 rounded-full bg-violet-600/20 blur-3xl"
      />

      <main className="relative z-10 mx-auto max-w-2xl space-y-6">
        <div className="mx-auto inline-flex items-center gap-2 rounded-full border border-violet-500/30 bg-violet-500/10 px-4 py-1.5 text-xs font-medium text-violet-300">
          <AutoAwesomeIcon fontSize="inherit" />
          <span>FolioVerse 3D Platform</span>
        </div>

        <h1 className="text-4xl font-bold tracking-tight text-white sm:text-5xl">
          Build your developer portfolio for the 3D web.
        </h1>

        <p className="mx-auto max-w-xl text-base leading-relaxed text-slate-400">
          Manage your projects, skills, education, experience, and publishing settings
          from a unified SaaS workspace.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
          {!loading && isAuthenticated ? (
            <Button component={Link} href="/dashboard" variant="contained" size="large">
              Go to Dashboard
            </Button>
          ) : (
            <>
              <Button component={Link} href="/register" variant="contained" size="large">
                Get Started
              </Button>
              <Button component={Link} href="/login" variant="outlined" size="large">
                Sign In
              </Button>
            </>
          )}
          <Button component={Link} href="/explore" variant="text" size="large">
            Explore Portfolios
          </Button>
        </div>
      </main>
    </div>
  );
}
