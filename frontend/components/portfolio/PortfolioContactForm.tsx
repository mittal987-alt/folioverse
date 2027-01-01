"use client";

import SendOutlinedIcon from "@mui/icons-material/SendOutlined";
import Alert from "@mui/material/Alert";
import Button from "@mui/material/Button";
import CircularProgress from "@mui/material/CircularProgress";
import TextField from "@mui/material/TextField";
import { useState, type FormEvent } from "react";
import { contactService } from "@/services/contact.service";
import { trackPortfolioEvent } from "@/services/analytics.service";
import { contactMessageFormSchema, type ContactMessageFormValues } from "@/validators/contact.validator";
import { extractApiErrorMessage } from "@/utils/api-error";

interface PortfolioContactFormProps {
  username: string;
  isPreview?: boolean;
}

const EMPTY_FIELDS: ContactMessageFormValues = {
  name: "",
  email: "",
  subject: "",
  message: "",
  website: "",
};

export function PortfolioContactForm({
  username,
  isPreview = false,
}: PortfolioContactFormProps) {
  const [values, setValues] = useState(EMPTY_FIELDS);
  const [errors, setErrors] = useState<Partial<Record<keyof ContactMessageFormValues, string>>>({});
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  if (isPreview) {
    return (
      <Alert severity="info">
        The public contact form is hidden in owner previews.
      </Alert>
    );
  }

  const updateField = (field: keyof ContactMessageFormValues, value: string) => {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    const result = contactMessageFormSchema.safeParse(values);
    if (!result.success) {
      const fieldErrors = result.error.flatten().fieldErrors;
      setErrors({
        name: fieldErrors.name?.[0],
        email: fieldErrors.email?.[0],
        subject: fieldErrors.subject?.[0],
        message: fieldErrors.message?.[0],
      });
      return;
    }

    setSending(true);
    try {
      await contactService.submit(username, result.data);
      setSent(true);
      void trackPortfolioEvent(username, "CONTACT_CLICK");
    } catch (reason) {
      setError(extractApiErrorMessage(reason, "Your message could not be sent. Please try again later."));
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="rounded-2xl border border-slate-500/20 bg-black/5 p-5 sm:p-6">
      <h3 className="text-lg font-semibold">Send a private message</h3>
      <p className="mt-1 text-sm opacity-75">
        Your email address is shared only with this portfolio owner so they can reply.
      </p>
      {sent ? (
        <Alert severity="success" className="mt-4">
          Thanks for reaching out. Your message has been delivered.
        </Alert>
      ) : (
        <form onSubmit={(event) => void submit(event)} noValidate className="mt-4 space-y-3">
          {error && <Alert severity="error">{error}</Alert>}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -left-[10000px] h-px w-px overflow-hidden"
          >
            <label htmlFor={`contact-website-${username}`}>Leave this field empty</label>
            <input
              id={`contact-website-${username}`}
              name="website"
              type="text"
              tabIndex={-1}
              autoComplete="off"
              value={values.website}
              onChange={(event) => updateField("website", event.target.value)}
            />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <TextField
              label="Your name"
              autoComplete="name"
              required
              value={values.name}
              onChange={(event) => updateField("name", event.target.value)}
              error={Boolean(errors.name)}
              helperText={errors.name}
              fullWidth
            />
            <TextField
              label="Your email"
              type="email"
              autoComplete="email"
              required
              value={values.email}
              onChange={(event) => updateField("email", event.target.value)}
              error={Boolean(errors.email)}
              helperText={errors.email}
              fullWidth
            />
          </div>
          <TextField
            label="Subject (optional)"
            value={values.subject}
            onChange={(event) => updateField("subject", event.target.value)}
            error={Boolean(errors.subject)}
            helperText={errors.subject}
            fullWidth
          />
          <TextField
            label="Message"
            required
            multiline
            minRows={5}
            value={values.message}
            onChange={(event) => updateField("message", event.target.value)}
            error={Boolean(errors.message)}
            helperText={errors.message ?? "20–4000 characters"}
            fullWidth
          />
          <Button
            type="submit"
            variant="contained"
            disabled={sending}
            startIcon={sending ? <CircularProgress size={16} color="inherit" /> : <SendOutlinedIcon />}
          >
            Send message
          </Button>
        </form>
      )}
    </div>
  );
}
