"use client";

import Button from "@mui/material/Button";
import { useEffect, useSyncExternalStore } from "react";
import { trackPortfolioEvent } from "@/services/analytics.service";

const CONSENT_KEY = "folioverse-analytics-consent";
const CONSENT_CHANGE_EVENT = "folioverse-analytics-consent-change";

const subscribeToConsent = (callback: () => void) => {
  window.addEventListener(CONSENT_CHANGE_EVENT, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(CONSENT_CHANGE_EVENT, callback);
    window.removeEventListener("storage", callback);
  };
};

const getConsentSnapshot = (): "accepted" | "rejected" | null => {
  try {
    const value = window.localStorage.getItem(CONSENT_KEY);
    return value === "accepted" || value === "rejected" ? value : null;
  } catch {
    return null;
  }
};

const getServerConsentSnapshot = (): null => null;

interface PortfolioAnalyticsConsentProps {
  username: string;
  isPreview: boolean;
}

export function PortfolioAnalyticsConsent({
  username,
  isPreview,
}: PortfolioAnalyticsConsentProps) {
  const decision = useSyncExternalStore(
    subscribeToConsent,
    getConsentSnapshot,
    getServerConsentSnapshot,
  );

  useEffect(() => {
    if (isPreview || decision !== "accepted") return;
    void trackPortfolioEvent(username, "PORTFOLIO_VIEW");
    if (new URLSearchParams(window.location.search).get("source") === "qr") {
      void trackPortfolioEvent(username, "QR_VISIT");
    }
  }, [decision, isPreview, username]);

  const choose = (choice: "accepted" | "rejected") => {
    try {
      window.localStorage.setItem(CONSENT_KEY, choice);
      window.dispatchEvent(new Event(CONSENT_CHANGE_EVENT));
    } catch {
      console.warn("Analytics consent could not be saved in this browser.");
    }
  };

  if (isPreview || decision !== null) return null;

  return (
    <aside
      aria-label="Analytics consent"
      className="fixed inset-x-3 bottom-3 z-50 mx-auto flex max-w-3xl flex-col gap-3 rounded-2xl border border-slate-700 bg-slate-950/95 p-4 text-slate-100 shadow-2xl backdrop-blur sm:flex-row sm:items-center sm:justify-between sm:px-5"
    >
      <p className="text-sm leading-relaxed text-slate-300">
        Allow anonymous portfolio analytics? A random browser ID helps count
        repeat visits. No raw IP address or fingerprint is stored.
      </p>
      <div className="flex shrink-0 gap-2">
        <Button size="small" variant="text" onClick={() => choose("rejected")}>
          No thanks
        </Button>
        <Button size="small" variant="contained" onClick={() => choose("accepted")}>
          Allow analytics
        </Button>
      </div>
    </aside>
  );
}
