"use client";

import AutoAwesomeIcon from "@mui/icons-material/AutoAwesome";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import { motion } from "framer-motion";
import Link from "next/link";
import type { ReactNode } from "react";

interface AuthLayoutProps {
  title: string;
  subtitle: string;
  children: ReactNode;
}

export function AuthLayout({ title, subtitle, children }: AuthLayoutProps) {
  return (
    <div className="relative flex min-h-screen w-full items-center justify-center overflow-hidden bg-[#070B19] px-4 py-10 sm:px-6 lg:px-8">
      {/* Subtle ambient background accents */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 left-1/2 h-96 w-96 -translate-x-1/2 rounded-full bg-violet-600/20 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-40 right-10 h-80 w-80 rounded-full bg-sky-500/10 blur-3xl"
      />

      <div className="relative z-10 grid w-full max-w-5xl items-center gap-10 lg:grid-cols-12">
        {/* Brand column */}
        <div className="hidden flex-col gap-6 lg:col-span-5 lg:flex">
          <Link
            href="/"
            className="inline-flex w-fit items-center gap-2.5 text-lg font-bold tracking-tight text-white"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-600/25 text-violet-300 ring-1 ring-violet-500/40">
              <AutoAwesomeIcon fontSize="small" />
            </span>
            <span>FolioVerse 3D</span>
          </Link>

          <div className="space-y-3">
            <h1 className="text-3xl font-bold leading-tight tracking-tight text-slate-50">
              Your engineering story, staged in interactive 3D.
            </h1>
            <p className="text-sm leading-relaxed text-slate-400">
              Manage your projects, skills, experience, and published portfolio from one
              unified workspace backed by secure session authentication.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-2">
            <div className="rounded-xl border border-slate-800/80 bg-[#0E152B]/70 p-3.5">
              <p className="text-xs font-medium text-violet-300">Profile Engine</p>
              <p className="mt-1 text-xs text-slate-400">
                Real-time completion tracking &amp; structured CRUD
              </p>
            </div>
            <div className="rounded-xl border border-slate-800/80 bg-[#0E152B]/70 p-3.5">
              <p className="text-xs font-medium text-sky-300">HTTP-Only Security</p>
              <p className="mt-1 text-xs text-slate-400">
                Rotating refresh tokens with zero browser-storage secrets
              </p>
            </div>
          </div>
        </div>

        {/* Form card column */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, ease: "easeOut" }}
          className="mx-auto w-full max-w-md lg:col-span-7"
        >
          <div className="mb-6 flex justify-center lg:hidden">
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-lg font-bold tracking-tight text-white"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-violet-600/25 text-violet-300 ring-1 ring-violet-500/40">
                <AutoAwesomeIcon fontSize="small" />
              </span>
              <span>FolioVerse 3D</span>
            </Link>
          </div>

          <Card elevation={0} className="shadow-2xl shadow-black/40">
            <CardContent className="p-6 sm:p-8">
              <div className="mb-6 space-y-1.5">
                <h2 className="text-2xl font-semibold tracking-tight text-slate-50">
                  {title}
                </h2>
                <p className="text-sm text-slate-400">{subtitle}</p>
              </div>
              {children}
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}
