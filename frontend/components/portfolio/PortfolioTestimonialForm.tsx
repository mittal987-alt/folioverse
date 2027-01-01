"use client";

import Alert from "@mui/material/Alert";
import Button from "@mui/material/Button";
import TextField from "@mui/material/TextField";
import { useState, type FormEvent } from "react";
import { testimonialService } from "@/services/testimonial.service";
import { extractApiErrorMessage } from "@/utils/api-error";

export function PortfolioTestimonialForm({
  username,
  isPreview,
}: {
  username: string;
  isPreview: boolean;
}) {
  const [authorName, setAuthorName] = useState("");
  const [authorRole, setAuthorRole] = useState("");
  const [authorCompany, setAuthorCompany] = useState("");
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setSaving(true);
    setError(null);
    try {
      if (!isPreview) {
        await testimonialService.submit(username, {
          authorName,
          authorRole: authorRole || undefined,
          authorCompany: authorCompany || undefined,
          message,
          website,
        });
      }
      setSent(true);
      setAuthorName("");
      setAuthorRole("");
      setAuthorCompany("");
      setMessage("");
    } catch (reason) {
      setError(extractApiErrorMessage(reason, "Could not submit your testimonial."));
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-3 rounded-xl border border-inherit p-4">
      <h3 className="font-semibold">Leave a testimonial</h3>
      {sent && <Alert severity="success">Thank you. Your testimonial is awaiting approval.</Alert>}
      {error && <Alert severity="error">{error}</Alert>}
      <div className="grid gap-3 sm:grid-cols-2">
        <TextField label="Your name" value={authorName} onChange={(event) => setAuthorName(event.target.value)} required fullWidth size="small" />
        <TextField label="Role" value={authorRole} onChange={(event) => setAuthorRole(event.target.value)} fullWidth size="small" />
        <TextField label="Company" value={authorCompany} onChange={(event) => setAuthorCompany(event.target.value)} fullWidth size="small" />
        <TextField
          label="Website"
          value={website}
          onChange={(event) => setWebsite(event.target.value)}
          fullWidth
          size="small"
          sx={{ position: "absolute", left: "-9999px" }}
          tabIndex={-1}
          autoComplete="off"
        />
      </div>
      <TextField label="Recommendation" value={message} onChange={(event) => setMessage(event.target.value)} required multiline minRows={4} fullWidth size="small" />
      <Button type="submit" variant="outlined" disabled={saving || isPreview}>
        {saving ? "Submitting..." : isPreview ? "Submission disabled in preview" : "Submit testimonial"}
      </Button>
    </form>
  );
}
