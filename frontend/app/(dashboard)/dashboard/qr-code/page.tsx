"use client";

import ContentCopyOutlinedIcon from "@mui/icons-material/ContentCopyOutlined";
import DownloadOutlinedIcon from "@mui/icons-material/DownloadOutlined";
import QrCode2OutlinedIcon from "@mui/icons-material/QrCode2Outlined";
import Alert from "@mui/material/Alert";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import CircularProgress from "@mui/material/CircularProgress";
import Slider from "@mui/material/Slider";
import TextField from "@mui/material/TextField";
import { useCallback, useEffect, useRef, useState } from "react";
import { qrService, type PortfolioQRCode, type QRSettings } from "@/services/qr.service";
import { extractApiErrorMessage } from "@/utils/api-error";

const INITIAL_SETTINGS: QRSettings = {
  foregroundColor: "#111827",
  backgroundColor: "#FFFFFF",
  size: 384,
};

export default function QRCodePage() {
  const [settings, setSettings] = useState(INITIAL_SETTINGS);
  const [qr, setQr] = useState<PortfolioQRCode | null>(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const generationId = useRef(0);

  const generate = useCallback(async (nextSettings: QRSettings) => {
    const requestId = generationId.current + 1;
    generationId.current = requestId;
    setGenerating(true);
    setError(null);
    try {
      const generated = await qrService.generate(nextSettings);
      if (requestId === generationId.current) setQr(generated);
    } catch (reason) {
      if (requestId === generationId.current) {
        setError(extractApiErrorMessage(reason, "Could not generate the QR code."));
      }
    } finally {
      if (requestId === generationId.current) setGenerating(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    qrService.getPortfolio()
      .then(async () => {
        if (active) await generate(INITIAL_SETTINGS);
      })
      .catch((reason: unknown) => {
        if (active) setError(extractApiErrorMessage(reason, "Publish your portfolio before generating a QR code."));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [generate]);

  const updateSetting = <K extends keyof QRSettings>(key: K, value: QRSettings[K]) => {
    const updated = { ...settings, [key]: value };
    setSettings(updated);
    void generate(updated);
  };

  const copyUrl = async () => {
    if (!qr) return;
    try {
      await navigator.clipboard.writeText(qr.url);
      setNotice("Portfolio URL copied.");
    } catch {
      setError("Clipboard access is unavailable. Select and copy the portfolio URL instead.");
    }
  };

  const downloadSvg = () => {
    if (!qr) return;
    const url = URL.createObjectURL(new Blob([qr.svg], { type: "image/svg+xml" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `${qr.username}-portfolio-qr.svg`;
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const downloadPng = () => {
    if (!qr) return;
    const link = document.createElement("a");
    link.href = qr.pngDataUrl;
    link.download = `${qr.username}-portfolio-qr.png`;
    link.click();
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <header>
        <p className="text-sm font-medium text-violet-300">Share your work</p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-50">Portfolio QR code</h1>
        <p className="mt-2 text-sm text-slate-400">
          Generate a high-contrast QR code for your published public portfolio.
        </p>
      </header>
      {error && <Alert severity="error">{error}</Alert>}
      {notice && <Alert severity="success">{notice}</Alert>}
      {loading ? (
        <div className="flex min-h-60 items-center justify-center"><CircularProgress /></div>
      ) : (
        <div className="grid gap-5 lg:grid-cols-[1fr_1.2fr]">
          <Card elevation={0}>
            <CardContent className="space-y-5 p-5 sm:p-6">
              <h2 className="font-semibold text-slate-100">Customize</h2>
              <TextField
                label="QR foreground"
                type="color"
                value={settings.foregroundColor}
                onChange={(event) => updateSetting("foregroundColor", event.target.value)}
                fullWidth
                slotProps={{ inputLabel: { shrink: true } }}
              />
              <TextField
                label="QR background"
                type="color"
                value={settings.backgroundColor}
                onChange={(event) => updateSetting("backgroundColor", event.target.value)}
                fullWidth
                slotProps={{ inputLabel: { shrink: true } }}
              />
              <div>
                <div className="mb-2 flex justify-between text-sm text-slate-300">
                  <span>Image size</span><span>{settings.size}px</span>
                </div>
                <Slider
                  min={128}
                  max={1024}
                  step={64}
                  value={settings.size}
                  onChange={(_event, value) => {
                    if (typeof value === "number") setSettings((current) => ({ ...current, size: value }));
                  }}
                  onChangeCommitted={(_event, value) => {
                    if (typeof value === "number") void generate({ ...settings, size: value });
                  }}
                  aria-label="QR image size"
                />
              </div>
              {generating && <div className="flex items-center gap-2 text-xs text-slate-400"><CircularProgress size={14} />Updating preview</div>}
            </CardContent>
          </Card>

          <Card elevation={0}>
            <CardContent className="flex flex-col items-center gap-5 p-5 sm:p-6">
              <h2 className="self-start font-semibold text-slate-100">Preview and download</h2>
              {qr ? (
                <>
                  <div className="rounded-2xl bg-white p-4 shadow-xl">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={qr.pngDataUrl} alt={`QR code for ${qr.username}'s portfolio`} className="h-64 w-64 sm:h-72 sm:w-72" />
                  </div>
                  <div className="flex w-full gap-2">
                    <TextField label="Public portfolio URL" value={qr.url} fullWidth slotProps={{ input: { readOnly: true } }} />
                    <Button aria-label="Copy portfolio URL" variant="outlined" onClick={() => void copyUrl}><ContentCopyOutlinedIcon /></Button>
                  </div>
                  <div className="flex flex-wrap justify-center gap-2">
                    <Button variant="contained" startIcon={<DownloadOutlinedIcon />} onClick={downloadPng}>Download PNG</Button>
                    <Button variant="outlined" startIcon={<DownloadOutlinedIcon />} onClick={downloadSvg}>Download SVG</Button>
                  </div>
                </>
              ) : (
                <div className="flex min-h-72 flex-col items-center justify-center gap-3 text-center text-slate-400">
                  <QrCode2OutlinedIcon fontSize="large" />
                  <p className="text-sm">A QR preview appears once your portfolio is published.</p>
                  <Button disabled={generating} onClick={() => void generate(settings)}>Try again</Button>
                </div>
              )}
              {qr && <p className="break-all text-center text-xs text-slate-500">Share the URL directly if QR scanning is unavailable: {qr.url}</p>}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
