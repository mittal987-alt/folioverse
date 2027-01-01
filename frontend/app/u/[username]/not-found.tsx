"use client";

import Button from "@mui/material/Button";
import Link from "next/link";

export default function PortfolioNotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#070B19] px-4 text-center text-slate-50">
      <p className="text-xs font-semibold uppercase tracking-widest text-violet-400">
        404 — Not Found
      </p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight">
        Portfolio not available
      </h1>
      <p className="mt-2 max-w-md text-sm text-slate-400">
        This portfolio does not exist or is currently unpublished by its owner.
      </p>
      <Button component={Link} href="/" variant="contained" className="mt-6">
        Back to FolioVerse
      </Button>
    </div>
  );
}
