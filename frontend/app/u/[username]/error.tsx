"use client";

import Button from "@mui/material/Button";
import Link from "next/link";

export default function PublicPortfolioError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-[#070B19] px-4 text-center text-slate-50">
      <h1 className="text-2xl font-bold">Portfolio temporarily unavailable</h1>
      <p className="max-w-md text-sm text-slate-400">
        We couldn&apos;t load this portfolio right now. Please try again shortly.
      </p>
      <div className="flex flex-wrap justify-center gap-3">
        <Button variant="contained" onClick={reset}>
          Try again
        </Button>
        <Button component={Link} href="/" variant="outlined">
          Back to FolioVerse
        </Button>
      </div>
    </main>
  );
}
