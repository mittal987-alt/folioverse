"use client";

export type PortfolioPreviewDraft = Partial<{
  name: string;
  username: string;
  headline: string | null;
  bio: string | null;
  location: string | null;
  avatar: string | null;
  resumeUrl: string | null;
  publicContactEmail: string | null;
}>;

export type PortfolioPreviewMessage =
  | { type: "profile-draft"; draft: PortfolioPreviewDraft }
  | { type: "portfolio-refresh" };

const CHANNEL_NAME = "folioverse-live-preview";

export function publishProfilePreviewDraft(draft: PortfolioPreviewDraft): void {
  if (typeof window === "undefined" || typeof BroadcastChannel === "undefined") {
    return;
  }

  const channel = new BroadcastChannel(CHANNEL_NAME);
  channel.postMessage({ type: "profile-draft", draft } satisfies PortfolioPreviewMessage);
  channel.close();
}

export function publishPortfolioPreviewRefresh(): void {
  if (typeof window === "undefined" || typeof BroadcastChannel === "undefined") {
    return;
  }

  const channel = new BroadcastChannel(CHANNEL_NAME);
  channel.postMessage({ type: "portfolio-refresh" } satisfies PortfolioPreviewMessage);
  channel.close();
}

export function subscribeToPortfolioPreview(
  handler: (message: PortfolioPreviewMessage) => void,
): () => void {
  if (typeof window === "undefined" || typeof BroadcastChannel === "undefined") {
    return () => undefined;
  }

  const channel = new BroadcastChannel(CHANNEL_NAME);
  const listener = (event: MessageEvent<PortfolioPreviewMessage>) => handler(event.data);
  channel.addEventListener("message", listener);

  return () => {
    channel.removeEventListener("message", listener);
    channel.close();
  };
}
