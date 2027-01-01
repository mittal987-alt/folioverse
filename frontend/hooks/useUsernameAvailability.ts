"use client";

import { useEffect, useState } from "react";
import { profileService } from "@/services/profile.service";

export type UsernameAvailabilityStatus =
  | "idle"
  | "checking"
  | "available"
  | "taken"
  | "current";

const USERNAME_REGEX = /^[a-z0-9](?:[a-z0-9_-]*[a-z0-9])?$/;

export function useUsernameAvailability(
  rawUsername: string | undefined,
  currentUsername?: string,
): UsernameAvailabilityStatus {
  const normalized = (rawUsername ?? "").trim().toLowerCase();
  const normalizedCurrent = (currentUsername ?? "").trim().toLowerCase();

  const isFormatValid =
    normalized.length >= 3 &&
    normalized.length <= 30 &&
    USERNAME_REGEX.test(normalized);

  const [remoteResult, setRemoteResult] = useState<{
    username: string;
    status: "available" | "taken";
  } | null>(null);
  const [checkingUsername, setCheckingUsername] = useState<string | null>(null);

  useEffect(() => {
    if (!isFormatValid || (normalizedCurrent && normalized === normalizedCurrent)) {
      return;
    }

    let active = true;
    const timer = setTimeout(() => {
      setCheckingUsername(normalized);
      profileService
        .checkUsername(normalized)
        .then((res) => {
          if (active) {
            setRemoteResult({
              username: normalized,
              status: res.available ? "available" : "taken",
            });
          }
        })
        .catch(() => {
          if (active) {
            setRemoteResult(null);
          }
        })
        .finally(() => {
          if (active) {
            setCheckingUsername((prev) => (prev === normalized ? null : prev));
          }
        });
    }, 350);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [normalized, normalizedCurrent, isFormatValid]);

  if (!isFormatValid) return "idle";
  if (normalizedCurrent && normalized === normalizedCurrent) return "current";
  if (checkingUsername === normalized) return "checking";
  if (remoteResult?.username === normalized) return remoteResult.status;
  return "idle";
}
