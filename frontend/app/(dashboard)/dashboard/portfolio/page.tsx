"use client";

import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import DownloadOutlinedIcon from "@mui/icons-material/DownloadOutlined";
import LaunchIcon from "@mui/icons-material/Launch";
import PublicIcon from "@mui/icons-material/Public";
import QrCode2Icon from "@mui/icons-material/QrCode2";
import SaveOutlinedIcon from "@mui/icons-material/SaveOutlined";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import Alert from "@mui/material/Alert";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Chip from "@mui/material/Chip";
import CircularProgress from "@mui/material/CircularProgress";
import FormControl from "@mui/material/FormControl";
import FormControlLabel from "@mui/material/FormControlLabel";
import InputLabel from "@mui/material/InputLabel";
import MenuItem from "@mui/material/MenuItem";
import Select from "@mui/material/Select";
import Skeleton from "@mui/material/Skeleton";
import Switch from "@mui/material/Switch";
import TextField from "@mui/material/TextField";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { useToast } from "@/context/ToastContext";
import { useAuth } from "@/hooks/useAuth";
import { portfolioService } from "@/services/portfolio.service";
import { profileService } from "@/services/profile.service";
import {
  PORTFOLIO_THEME_OPTIONS,
  resolvePortfolioTheme,
} from "@/themes/portfolio-themes";
import type { Portfolio, ProfileDetails } from "@/types/dashboard";
import { extractApiErrorMessage } from "@/utils/api-error";
import {
  downloadTextFile,
  formatPortfolioAsJson,
  formatPortfolioAsMarkdown,
} from "@/utils/export-portfolio";

export default function PortfolioPage() {
  const { refreshSession } = useAuth();
  const { showToast } = useToast();

  const [portfolio, setPortfolio] = useState<Portfolio | null>(null);
  const [profile, setProfile] = useState<ProfileDetails | null>(null);
  const [slug, setSlug] = useState("");
  const [theme, setTheme] = useState("default");
  const [seoTitle, setSeoTitle] = useState("");
  const [seoDescription, setSeoDescription] = useState("");
  const [socialImageUrl, setSocialImageUrl] = useState("");
  const [customDomain, setCustomDomain] = useState("");
  const [verifyingDomain, setVerifyingDomain] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [togglingPublish, setTogglingPublish] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [portfolioData, profileData] = await Promise.all([
        portfolioService.get(),
        profileService.getProfile(),
      ]);
      setPortfolio(portfolioData);
      setProfile(profileData);
      setSlug(portfolioData.slug);
      setTheme(portfolioData.theme);
      setSeoTitle(portfolioData.seoTitle ?? "");
      setSeoDescription(portfolioData.seoDescription ?? "");
      setSocialImageUrl(portfolioData.socialImageUrl ?? "");
      setCustomDomain(portfolioData.customDomain ?? "");
    } catch (err) {
      setError(extractApiErrorMessage(err, "Failed to load portfolio settings"));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    Promise.all([portfolioService.get(), profileService.getProfile()])
      .then(([portfolioData, profileData]) => {
        if (active) {
          setPortfolio(portfolioData);
          setProfile(profileData);
          setSlug(portfolioData.slug);
          setTheme(
            PORTFOLIO_THEME_OPTIONS.some((item) => item.id === portfolioData.theme)
              ? portfolioData.theme
              : resolvePortfolioTheme(portfolioData.theme).id,
          );
          setSeoTitle(portfolioData.seoTitle ?? "");
          setSeoDescription(portfolioData.seoDescription ?? "");
          setSocialImageUrl(portfolioData.socialImageUrl ?? "");
          setCustomDomain(portfolioData.customDomain ?? "");
          setError(null);
        }
      })
      .catch((err) => {
        if (active) {
          setError(extractApiErrorMessage(err, "Failed to load portfolio settings"));
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleTogglePublish = async (nextPublished: boolean) => {
    setTogglingPublish(true);
    try {
      const updated = nextPublished
        ? await portfolioService.publish()
        : await portfolioService.unpublish();
      setPortfolio(updated);
      await refreshSession();
      showToast(
        nextPublished ? "Portfolio published!" : "Portfolio unpublished",
        "success",
      );
    } catch (err) {
      showToast(extractApiErrorMessage(err, "Failed to update publish status"), "error");
    } finally {
      setTogglingPublish(false);
    }
  };

  const handleSaveSettings = async () => {
    setSaving(true);
    try {
      const updated = await portfolioService.update({
        slug: slug.trim().toLowerCase(),
        theme,
        seoTitle: seoTitle.trim() || null,
        seoDescription: seoDescription.trim() || null,
        socialImageUrl: socialImageUrl.trim() || null,
        customDomain: customDomain.trim().toLowerCase() || null,
      });
      setPortfolio(updated);
      setSlug(updated.slug);
      setSeoTitle(updated.seoTitle ?? "");
      setSeoDescription(updated.seoDescription ?? "");
      setSocialImageUrl(updated.socialImageUrl ?? "");
      setCustomDomain(updated.customDomain ?? "");
      await refreshSession();
      showToast("Portfolio settings saved", "success");
    } catch (err) {
      showToast(extractApiErrorMessage(err, "Failed to save portfolio settings"), "error");
    } finally {
      setSaving(false);
    }
  };

  const handleVerifyDomain = async () => {
    setVerifyingDomain(true);
    try {
      const updated = await portfolioService.verifyCustomDomain();
      setPortfolio(updated);
      showToast("Custom domain verified", "success");
    } catch (err) {
      showToast(extractApiErrorMessage(err, "DNS verification failed"), "error");
    } finally {
      setVerifyingDomain(false);
    }
  };

  const publicUrl =
    typeof window !== "undefined"
      ? portfolio?.customDomainVerified
        ? `https://${portfolio.customDomain}`
        : `${window.location.origin}/u/${portfolio?.slug ?? slug}`
      : `https://folioverse.dev/u/${portfolio?.slug ?? slug}`;

  const handleCopyUrl = async () => {
    if (!portfolio?.isPublished) return;
    await navigator.clipboard.writeText(publicUrl);
    showToast("Public URL copied to clipboard", "success");
  };

  if (loading) {
    return (
      <div className="grid gap-6 lg:grid-cols-12">
        <Skeleton variant="rounded" height={360} className="lg:col-span-7" />
        <Skeleton variant="rounded" height={360} className="lg:col-span-5" />
      </div>
    );
  }

  if (error || !portfolio || !profile) {
    return (
      <Alert
        severity="error"
        action={
          <Button color="inherit" size="small" onClick={() => void loadData()}>
            Retry
          </Button>
        }
      >
        {error ?? "Unable to load portfolio."}
      </Alert>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-50">
            Portfolio Editor
          </h1>
          <p className="text-sm text-slate-400">
            Configure your public URL, theme, and publishing visibility.
          </p>
        </div>

        <Chip
          icon={<PublicIcon fontSize="small" />}
          label={portfolio.isPublished ? "Published" : "Private Draft"}
          color={portfolio.isPublished ? "success" : "warning"}
          variant="outlined"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Controls */}
        <Card elevation={0} className="lg:col-span-7">
          <CardContent className="space-y-5 p-6">
            <div className="flex items-center justify-between rounded-xl border border-slate-800/80 bg-[#070B19]/60 p-4">
              <div>
                <p className="text-sm font-semibold text-slate-100">
                  Portfolio Visibility
                </p>
                <p className="text-xs text-slate-400">
                  {portfolio.isPublished
                    ? "Your portfolio is live and shareable."
                    : "Unpublished portfolios are hidden from public access."}
                </p>
              </div>
              <FormControlLabel
                control={
                  <Switch
                    checked={portfolio.isPublished}
                    disabled={togglingPublish}
                    onChange={(e) => void handleTogglePublish(e.target.checked)}
                  />
                }
                label={portfolio.isPublished ? "Live" : "Draft"}
              />
            </div>

            <TextField
              label="Portfolio URL Slug"
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              fullWidth
              helperText={`Public path: /u/${slug.trim().toLowerCase() || "your-slug"}`}
            />

            <FormControl fullWidth>
              <InputLabel>Selected Theme</InputLabel>
              <Select
                label="Selected Theme"
                value={theme}
                onChange={(e) => setTheme(e.target.value)}
              >
                {PORTFOLIO_THEME_OPTIONS.map((item) => (
                  <MenuItem key={item.id} value={item.id}>
                    {item.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <div className="space-y-4 rounded-xl border border-slate-800/80 bg-[#070B19]/60 p-4">
              <div>
                <p className="text-sm font-semibold text-slate-100">
                  SEO &amp; Social Sharing
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  Customize how your portfolio appears in search results and social previews.
                </p>
              </div>

              <TextField
                label="SEO Title"
                value={seoTitle}
                onChange={(e) => setSeoTitle(e.target.value)}
                fullWidth
                slotProps={{ htmlInput: { maxLength: 70 } }}
                helperText={`${seoTitle.length}/70 characters · Leave blank to use your name and headline`}
              />

              <TextField
                label="SEO Description"
                value={seoDescription}
                onChange={(e) => setSeoDescription(e.target.value)}
                fullWidth
                multiline
                minRows={3}
                slotProps={{ htmlInput: { maxLength: 160 } }}
                helperText={`${seoDescription.length}/160 characters · Leave blank to use your biography`}
              />

              <TextField
                label="Social Preview Image URL"
                value={socialImageUrl}
                onChange={(e) => setSocialImageUrl(e.target.value)}
                fullWidth
                placeholder="https://example.com/preview.png"
                helperText="Recommended: 1200 × 630 px, using a public HTTPS image URL"
              />
            </div>

            <div className="space-y-4 rounded-xl border border-slate-800/80 bg-[#070B19]/60 p-4">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-slate-100">Custom Domain</p>
                  <p className="mt-1 text-xs text-slate-400">
                    Point a subdomain to your FolioVerse portfolio.
                  </p>
                </div>
                {portfolio.customDomain && (
                  <Chip
                    size="small"
                    label={portfolio.customDomainVerified ? "Verified" : "Needs verification"}
                    color={portfolio.customDomainVerified ? "success" : "warning"}
                    variant="outlined"
                  />
                )}
              </div>

              <TextField
                label="Domain"
                value={customDomain}
                onChange={(event) => setCustomDomain(event.target.value)}
                placeholder="portfolio.example.com"
                fullWidth
                helperText="Save the domain first, then add the DNS records below."
              />

              {customDomain.trim() && (
                <div className="space-y-2 rounded-lg border border-slate-800 bg-slate-950/50 p-3 text-xs">
                  <p className="font-medium text-slate-200">DNS setup</p>
                  <p className="text-slate-400">
                    CNAME <span className="font-mono text-violet-300">{customDomain.trim().toLowerCase()}</span>
                    {" "}→ <span className="font-mono text-violet-300">folioverse.dev</span>
                  </p>
                  {portfolio.customDomainVerificationToken && (
                    <p className="break-all text-slate-400">
                      TXT <span className="font-mono text-violet-300">_folioverse-verification.{customDomain.trim().toLowerCase()}</span>
                      {" "}→ <span className="font-mono text-violet-300">{portfolio.customDomainVerificationToken}</span>
                    </p>
                  )}
                </div>
              )}

              {portfolio.customDomain && (
                <Button
                  variant="outlined"
                  size="small"
                  disabled={verifyingDomain}
                  onClick={() => void handleVerifyDomain()}
                >
                  {verifyingDomain ? "Verifying DNS..." : "Verify DNS"}
                </Button>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-800/80 bg-[#070B19]/60 p-4">
              <div className="min-w-0 flex-1">
                <p className="text-xs font-medium text-slate-400">Public URL</p>
                <p className="truncate font-mono text-xs text-violet-300">
                  {portfolio.isPublished
                    ? publicUrl
                    : "Publish your portfolio to activate public URL"}
                </p>
              </div>
              <Button
                variant="outlined"
                size="small"
                disabled={!portfolio.isPublished}
                startIcon={<ContentCopyIcon fontSize="small" />}
                onClick={() => void handleCopyUrl()}
              >
                Copy URL
              </Button>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-3">
              <Button
                component={Link}
                href="/dashboard/portfolio/preview"
                variant="outlined"
                startIcon={<VisibilityOutlinedIcon fontSize="small" />}
              >
                Preview Portfolio
              </Button>
              {portfolio.isPublished && (
                <Button
                  component={Link}
                  href={`/u/${portfolio.slug}`}
                  target="_blank"
                  variant="outlined"
                  endIcon={<LaunchIcon fontSize="small" />}
                >
                  Open Live
                </Button>
              )}
              <Button
                variant="contained"
                disabled={saving}
                startIcon={
                  saving ? (
                    <CircularProgress size={16} color="inherit" />
                  ) : (
                    <SaveOutlinedIcon fontSize="small" />
                  )
                }
                onClick={() => void handleSaveSettings()}
              >
                {saving ? "Saving..." : "Save Portfolio Settings"}
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Preview & QR Share */}
        <div className="space-y-6 lg:col-span-5">
          <Card elevation={0}>
            <CardContent className="space-y-4 p-6">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-semibold text-slate-100">
                  Private Preview
                </h3>
                <Chip
                  size="small"
                  label={theme}
                  variant="outlined"
                  sx={{ textTransform: "capitalize" }}
                />
              </div>

              <div className="space-y-3 rounded-xl border border-slate-800 bg-[#070B19]/80 p-4">
                <div>
                  <p className="text-base font-bold text-slate-50">
                    {profile.user.name}
                  </p>
                  <p className="text-xs text-violet-300">
                    {profile.headline ?? "No headline set"}
                  </p>
                </div>
                {profile.bio && (
                  <p className="line-clamp-3 text-xs text-slate-400">{profile.bio}</p>
                )}
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {profile.skills.slice(0, 5).map((s) => (
                    <Chip
                      key={s.id}
                      label={s.name}
                      size="small"
                      variant="outlined"
                      sx={{ fontSize: "0.7rem", height: 22 }}
                    />
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          <Card elevation={0}>
            <CardContent className="flex flex-col items-center justify-center gap-3 p-6 text-center">
              <QrCode2Icon sx={{ fontSize: 44 }} className="text-violet-400" />
              <div>
                <p className="text-sm font-medium text-slate-200">
                  Share with a QR code
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  Generate and download a QR code for your published portfolio.
                </p>
              </div>
              <Button
                component={Link}
                href="/dashboard/qr-code"
                variant="outlined"
                size="small"
              >
                Open QR Studio
              </Button>
            </CardContent>
          </Card>

          <Card elevation={0}>
            <CardContent className="space-y-3 p-6">
              <div>
                <p className="text-sm font-medium text-slate-200">
                  Export Portfolio Data
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  Download your portfolio as a portable Markdown resume or JSON backup.
                </p>
              </div>
              <div className="flex flex-wrap gap-2.5">
                <Button
                  variant="outlined"
                  size="small"
                  startIcon={<DownloadOutlinedIcon fontSize="small" />}
                  onClick={() => {
                    downloadTextFile(
                      `${profile.username}-portfolio.md`,
                      formatPortfolioAsMarkdown(profile),
                      "text/markdown;charset=utf-8",
                    );
                    showToast("Exported portfolio as Markdown", "success");
                  }}
                >
                  Export Markdown
                </Button>
                <Button
                  variant="outlined"
                  size="small"
                  startIcon={<DownloadOutlinedIcon fontSize="small" />}
                  onClick={() => {
                    downloadTextFile(
                      `${profile.username}-portfolio.json`,
                      formatPortfolioAsJson(profile),
                      "application/json;charset=utf-8",
                    );
                    showToast("Exported portfolio as JSON", "success");
                  }}
                >
                  Export JSON
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
