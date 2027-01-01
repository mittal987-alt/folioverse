"use client";

import DeleteOutlinedIcon from "@mui/icons-material/DeleteOutlined";
import DescriptionOutlinedIcon from "@mui/icons-material/DescriptionOutlined";
import UploadFileOutlinedIcon from "@mui/icons-material/UploadFileOutlined";
import Alert from "@mui/material/Alert";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Checkbox from "@mui/material/Checkbox";
import CircularProgress from "@mui/material/CircularProgress";
import FormControlLabel from "@mui/material/FormControlLabel";
import TextField from "@mui/material/TextField";
import { useEffect, useRef, useState } from "react";
import { resumeService, type ResumeRecord, type ResumeSummary } from "@/services/resume.service";
import { resumeExtractionSchema } from "@/validators/resume.validator";
import { extractApiErrorMessage } from "@/utils/api-error";

const MAX_FILE_BYTES = 10 * 1024 * 1024;

export default function ResumePage() {
  const fileInput = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [record, setRecord] = useState<ResumeRecord | null>(null);
  const [resumes, setResumes] = useState<ResumeSummary[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(true);
  const [extractionText, setExtractionText] = useState("");
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [consentToAI, setConsentToAI] = useState(false);
  const [busy, setBusy] = useState<"upload" | "parse" | "save" | "apply" | "delete" | "load" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
  }, [previewUrl]);

  useEffect(() => {
    let active = true;
    resumeService.list()
      .then(async (items) => {
        if (!active) return;
        setResumes(items);
        const latest = items[0];
        if (!latest) return;
        const [detail, blob] = await Promise.all([
          resumeService.get(latest.id),
          resumeService.downloadPreview(latest.id),
        ]);
        if (!active) return;
        setRecord(detail);
        if (detail.extractedData) {
          setExtractionText(JSON.stringify(detail.extractedData, null, 2));
        }
        setPreviewUrl(URL.createObjectURL(blob));
      })
      .catch((reason: unknown) => {
        if (active) setError(extractApiErrorMessage(reason, "Could not load saved resumes."));
      })
      .finally(() => {
        if (active) setLoadingHistory(false);
      });
    return () => { active = false; };
  }, []);

  const selectFile = (selected: File | undefined) => {
    setError(null);
    setNotice(null);
    setFile(null);
    if (!selected) return;
    if (selected.type !== "application/pdf" || !selected.name.toLowerCase().endsWith(".pdf")) {
      setError("Choose a PDF file.");
      return;
    }
    if (selected.size > MAX_FILE_BYTES) {
      setError("The PDF must be 10 MB or smaller.");
      return;
    }
    setFile(selected);
  };

  const upload = async () => {
    if (!file) return;
    setBusy("upload");
    setError(null);
    try {
      const uploaded = await resumeService.upload(file);
      const blob = await resumeService.downloadPreview(uploaded.id);
      const newRecord: ResumeRecord = {
        ...uploaded,
        extractedData: null,
        parseError: null,
        parsedAt: null,
        approvedAt: null,
      };
      setRecord(newRecord);
      setResumes((current) => [
        {
          ...uploaded,
          parsedAt: null,
          approvedAt: null,
        },
        ...current.filter(({ id }) => id !== uploaded.id),
      ].slice(0, 20));
      setPreviewUrl(URL.createObjectURL(blob));
      setFile(null);
      if (fileInput.current) fileInput.current.value = "";
      setNotice("Resume stored privately. It is not part of your public portfolio.");
    } catch (reason) {
      setError(extractApiErrorMessage(reason, "Resume upload failed."));
    } finally {
      setBusy(null);
    }
  };

  const parse = async () => {
    if (!record || !consentToAI) return;
    setBusy("parse");
    setError(null);
    try {
      const extraction = await resumeService.parse(record.id);
      setExtractionText(JSON.stringify(extraction, null, 2));
      setRecord({ ...record, processingStatus: "PARSED", extractedData: extraction, parseError: null });
      setResumes((current) => current.map((item) =>
        item.id === record.id ? { ...item, processingStatus: "PARSED", parsedAt: new Date().toISOString() } : item,
      ));
      setNotice("Extraction ready. Review and edit every field before approving it.");
    } catch (reason) {
      setError(extractApiErrorMessage(reason, "Resume parsing failed."));
      try {
        setRecord(await resumeService.get(record.id));
      } catch {
        console.warn("Could not refresh resume processing status.");
      }
    } finally {
      setBusy(null);
    }
  };

  const approve = async () => {
    if (!record) return;
    setBusy("save");
    setError(null);
    try {
      const parsed = resumeExtractionSchema.safeParse(JSON.parse(extractionText) as unknown);
      if (!parsed.success) {
        setError("Fix the highlighted structure: ensure the JSON matches the extracted information fields.");
        return;
      }
      const updated = await resumeService.approve(record.id, parsed.data);
      setRecord({ ...record, ...updated, extractedData: parsed.data });
      setResumes((current) => current.map((item) =>
        item.id === record.id ? { ...item, processingStatus: "APPROVED", approvedAt: updated.approvedAt } : item,
      ));
      setNotice("Reviewed extraction saved privately. Your profile was not changed.");
    } catch (reason) {
      setError(
        reason instanceof SyntaxError
          ? "The edited extraction is not valid JSON."
          : extractApiErrorMessage(reason, "Could not save the reviewed extraction."),
      );
    } finally {
      setBusy(null);
    }
  };

  const applyToProfile = async () => {
    if (!record) return;
    setBusy("apply");
    setError(null);
    try {
      const summary = await resumeService.applyToProfile(record.id);
      setNotice(
        `Imported into profile: ${summary.skillsAdded} skills, ${summary.educationAdded} education, ${summary.experienceAdded} experience, ${summary.projectsAdded} projects.`,
      );
    } catch (reason) {
      setError(extractApiErrorMessage(reason, "Could not import resume data into profile."));
    } finally {
      setBusy(null);
    }
  };

  const remove = async () => {
    if (!record) return;
    setBusy("delete");
    setError(null);
    try {
      await resumeService.remove(record.id);
      setRecord(null);
      setResumes((current) => current.filter(({ id }) => id !== record.id));
      setExtractionText("");
      setFile(null);
      if (previewUrl) URL.revokeObjectURL(previewUrl);
      setPreviewUrl(null);
      setNotice("Resume and private extraction deleted.");
    } catch (reason) {
      setError(extractApiErrorMessage(reason, "Could not delete the resume."));
    } finally {
      setBusy(null);
    }
  };

  const selectResume = async (id: string) => {
    setBusy("load");
    setError(null);
    try {
      const [detail, blob] = await Promise.all([
        resumeService.get(id),
        resumeService.downloadPreview(id),
      ]);
      setRecord(detail);
      setExtractionText(detail.extractedData ? JSON.stringify(detail.extractedData, null, 2) : "");
      setPreviewUrl(URL.createObjectURL(blob));
      setConsentToAI(false);
    } catch (reason) {
      setError(extractApiErrorMessage(reason, "Could not open the saved resume."));
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <header>
        <p className="text-sm font-medium text-violet-300">Resume tools</p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-50">Resume parser</h1>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-400">
          Upload a private PDF, review structured extraction, then explicitly save the version you approve.
          AI processing is opt-in. Nothing is added to your public portfolio automatically.
        </p>
      </header>

      {error && <Alert severity="error">{error}</Alert>}
      {notice && <Alert severity="success">{notice}</Alert>}

      <div className="grid gap-5 lg:grid-cols-2">
        <Card elevation={0}>
          <CardContent className="space-y-5 p-5 sm:p-6">
            <div className="flex items-center gap-3">
              <span className="rounded-xl bg-violet-500/15 p-2 text-violet-300">
                <UploadFileOutlinedIcon />
              </span>
              <div>
                <h2 className="font-semibold text-slate-100">Upload PDF</h2>
                <p className="text-xs text-slate-400">PDF only · maximum 10 MB</p>
              </div>
            </div>

            {resumes.length > 0 && (
              <div className="space-y-2">
                <p className="text-xs font-medium uppercase tracking-wide text-slate-400">Recent uploads</p>
                <div className="space-y-1">
                  {resumes.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      disabled={busy !== null}
                      onClick={() => void selectResume(item.id)}
                      className={`flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-xs transition ${
                        record?.id === item.id ? "bg-violet-500/15 text-violet-200" : "text-slate-300 hover:bg-slate-800"
                      }`}
                    >
                      <span className="truncate">{item.originalFilename}</span>
                      <span className="shrink-0 text-slate-500">{item.processingStatus.toLowerCase()}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {!record && (
              <>
                <button
                  type="button"
                  onClick={() => fileInput.current?.click()}
                  onDragOver={(event) => event.preventDefault()}
                  onDrop={(event) => {
                    event.preventDefault();
                    selectFile(event.dataTransfer.files[0]);
                  }}
                  className="flex min-h-40 w-full flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-slate-600 bg-slate-900/50 px-4 text-center transition hover:border-violet-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-violet-400"
                >
                  <DescriptionOutlinedIcon className="text-violet-300" />
                  <span className="text-sm font-medium text-slate-200">
                    {file ? file.name : "Drop a PDF here or browse"}
                  </span>
                  <span className="text-xs text-slate-500">The file is kept in private storage.</span>
                </button>
                <input
                  ref={fileInput}
                  type="file"
                  accept="application/pdf,.pdf"
                  className="sr-only"
                  onChange={(event) => {
                    selectFile(event.target.files?.[0]);
                    event.target.value = "";
                  }}
                />
                <Button
                  variant="contained"
                  disabled={!file || busy !== null || loadingHistory}
                  onClick={() => void upload()}
                  startIcon={busy === "upload" ? <CircularProgress size={16} /> : <UploadFileOutlinedIcon />}
                >
                  Upload resume
                </Button>
              </>
            )}

            {record && (
              <>
                <Button
                  size="small"
                  variant="text"
                  disabled={busy !== null}
                  onClick={() => {
                    setRecord(null);
                    setFile(null);
                    setExtractionText("");
                    setPreviewUrl(null);
                  }}
                >
                  Upload another resume
                </Button>
                <div className="flex items-start justify-between gap-3 rounded-xl border border-slate-700 bg-slate-900/60 p-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-slate-200">{record.originalFilename}</p>
                    <p className="mt-1 text-xs text-slate-400">
                      {(record.byteSize / (1024 * 1024)).toFixed(2)} MB · {record.processingStatus.toLowerCase()}
                    </p>
                  </div>
                  <Button
                    color="error"
                    size="small"
                    disabled={busy !== null}
                    onClick={() => void remove()}
                    startIcon={busy === "delete" ? <CircularProgress size={14} /> : <DeleteOutlinedIcon />}
                  >
                    Delete
                  </Button>
                </div>
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={consentToAI}
                      onChange={(event) => setConsentToAI(event.target.checked)}
                    />
                  }
                  label={
                    <span className="text-sm text-slate-300">
                      I consent to sending this resume&apos;s extracted text to the configured AI provider for parsing.
                    </span>
                  }
                  className="items-start"
                />
                <Button
                  variant="contained"
                  disabled={!consentToAI || busy !== null || record.processingStatus === "APPROVED"}
                  onClick={() => void parse()}
                  startIcon={busy === "parse" ? <CircularProgress size={16} /> : <DescriptionOutlinedIcon />}
                >
                  Parse for review
                </Button>
              </>
            )}
          </CardContent>
        </Card>

        <Card elevation={0}>
          <CardContent className="space-y-4 p-5 sm:p-6">
            <h2 className="font-semibold text-slate-100">Private resume preview</h2>
            {previewUrl ? (
              <iframe
                title="Private resume PDF preview"
                src={previewUrl}
                className="h-[420px] w-full rounded-xl border border-slate-700 bg-white"
              />
            ) : (
              <div className="flex h-[420px] items-center justify-center rounded-xl border border-dashed border-slate-700 bg-slate-900/50 text-sm text-slate-500">
                Upload a PDF to preview it securely.
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {record?.extractedData && (
        <Card elevation={0}>
          <CardContent className="space-y-4 p-5 sm:p-6">
            <div>
              <h2 className="font-semibold text-slate-100">Review extracted information</h2>
              <p className="mt-1 text-sm text-slate-400">
                Edit the JSON before approval. Saving stores this private extraction only; existing profile details remain unchanged.
              </p>
            </div>
            <TextField
              multiline
              minRows={18}
              maxRows={32}
              fullWidth
              value={extractionText}
              onChange={(event) => setExtractionText(event.target.value)}
              slotProps={{ htmlInput: { "aria-label": "Editable structured resume extraction" } }}
              sx={{
                "& .MuiInputBase-root": {
                  alignItems: "flex-start",
                  fontFamily: "monospace",
                  fontSize: "0.78rem",
                },
              }}
            />
            <div className="flex flex-wrap gap-3">
              <Button
                variant="contained"
                disabled={busy !== null || record.processingStatus === "APPROVED"}
                onClick={() => void approve()}
                startIcon={busy === "save" ? <CircularProgress size={16} /> : undefined}
              >
                {record.processingStatus === "APPROVED" ? "Extraction approved" : "Approve reviewed extraction"}
              </Button>
              <Button
                variant="outlined"
                disabled={busy !== null}
                onClick={() => void applyToProfile()}
                startIcon={busy === "apply" ? <CircularProgress size={16} /> : undefined}
              >
                {busy === "apply" ? "Importing..." : "Import into Profile"}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
