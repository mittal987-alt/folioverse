"use client";

import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutlineOutlined";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutlined";
import FormatQuoteOutlinedIcon from "@mui/icons-material/FormatQuoteOutlined";
import StarBorderIcon from "@mui/icons-material/StarBorder";
import StarIcon from "@mui/icons-material/Star";
import Alert from "@mui/material/Alert";
import Avatar from "@mui/material/Avatar";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Chip from "@mui/material/Chip";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import IconButton from "@mui/material/IconButton";
import TextField from "@mui/material/TextField";
import Tooltip from "@mui/material/Tooltip";
import { useEffect, useState, type FormEvent } from "react";
import { testimonialService, type Testimonial } from "@/services/testimonial.service";
import { extractApiErrorMessage } from "@/utils/api-error";

export default function TestimonialsPage() {
  const [items, setItems] = useState<Testimonial[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [authorName, setAuthorName] = useState("");
  const [authorRole, setAuthorRole] = useState("");
  const [authorCompany, setAuthorCompany] = useState("");
  const [message, setMessage] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");

  useEffect(() => {
    let active = true;
    testimonialService
      .list()
      .then((data) => {
        if (active) {
          setItems(data);
          setError(null);
        }
      })
      .catch((reason) => {
        if (active) {
          setError(extractApiErrorMessage(reason, "Could not load testimonials."));
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const create = async (event: FormEvent) => {
    event.preventDefault();
    setBusyId("new");
    setError(null);
    try {
      const created = await testimonialService.create({
        authorName,
        authorRole: authorRole || undefined,
        authorCompany: authorCompany || undefined,
        message,
        avatarUrl: avatarUrl || undefined,
      });
      setItems((current) => [created, ...current]);
      setDialogOpen(false);
      setAuthorName("");
      setAuthorRole("");
      setAuthorCompany("");
      setMessage("");
      setAvatarUrl("");
    } catch (reason) {
      setError(extractApiErrorMessage(reason, "Could not add the testimonial."));
    } finally {
      setBusyId(null);
    }
  };

  const update = async (item: Testimonial, patch: Record<string, unknown>) => {
    setBusyId(item.id);
    setError(null);
    try {
      const updated = await testimonialService.update(item.id, patch);
      setItems((current) => current.map((entry) => entry.id === item.id ? updated : entry));
    } catch (reason) {
      setError(extractApiErrorMessage(reason, "Could not update the testimonial."));
    } finally {
      setBusyId(null);
    }
  };

  const remove = async (item: Testimonial) => {
    setBusyId(item.id);
    setError(null);
    try {
      await testimonialService.remove(item.id);
      setItems((current) => current.filter((entry) => entry.id !== item.id));
    } catch (reason) {
      setError(extractApiErrorMessage(reason, "Could not delete the testimonial."));
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-violet-300">Social proof</p>
          <h1 className="mt-1 text-2xl font-bold text-slate-50">Testimonials</h1>
          <p className="mt-2 text-sm text-slate-400">Moderate recommendations submitted publicly or add them manually.</p>
        </div>
        <Button variant="contained" startIcon={<FormatQuoteOutlinedIcon />} onClick={() => setDialogOpen(true)}>
          Add testimonial
        </Button>
      </header>

      {error && <Alert severity="error">{error}</Alert>}

      {loading ? (
        <Alert severity="info">Loading testimonials...</Alert>
      ) : items.length === 0 ? (
        <Card elevation={0}><CardContent className="py-12 text-center">
          <FormatQuoteOutlinedIcon className="text-slate-500" />
          <h2 className="mt-3 font-semibold">No testimonials yet</h2>
          <p className="mt-1 text-sm text-slate-500">Add one manually or enable public submissions through your portfolio.</p>
        </CardContent></Card>
      ) : (
        <div className="space-y-3">
          {items.map((item) => (
            <Card key={item.id} elevation={0}>
              <CardContent className="space-y-3 p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <Avatar src={item.avatarUrl ?? undefined} sx={{ bgcolor: "#7C3AED" }}>{item.authorName[0]}</Avatar>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="font-semibold text-slate-100">{item.authorName}</h2>
                        <Chip size="small" label={item.status.toLowerCase()} color={item.status === "APPROVED" ? "success" : item.status === "REJECTED" ? "error" : "warning"} variant="outlined" />
                        {item.featured && <Chip size="small" icon={<StarIcon />} label="Featured" color="secondary" variant="outlined" />}
                      </div>
                      {(item.authorRole || item.authorCompany) && (
                        <p className="mt-1 text-xs text-slate-400">
                          {[item.authorRole, item.authorCompany].filter(Boolean).join(" · ")}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center">
                    {item.status !== "APPROVED" && (
                      <Tooltip title="Approve">
                        <span><IconButton disabled={busyId === item.id} onClick={() => void update(item, { status: "APPROVED" })} size="small" color="success"><CheckCircleOutlineIcon /></IconButton></span>
                      </Tooltip>
                    )}
                    {item.status !== "REJECTED" && (
                      <Tooltip title="Reject">
                        <span><IconButton disabled={busyId === item.id} onClick={() => void update(item, { status: "REJECTED" })} size="small" color="error"><DeleteOutlineIcon /></IconButton></span>
                      </Tooltip>
                    )}
                    <Tooltip title={item.featured ? "Remove featured" : "Feature testimonial"}>
                      <span><IconButton disabled={busyId === item.id} onClick={() => void update(item, { featured: !item.featured })} size="small" color="secondary">
                        {item.featured ? <StarIcon /> : <StarBorderIcon />}
                      </IconButton></span>
                    </Tooltip>
                    <Tooltip title="Delete permanently">
                      <span><IconButton disabled={busyId === item.id} onClick={() => void remove(item)} size="small" color="error"><DeleteOutlineIcon /></IconButton></span>
                    </Tooltip>
                  </div>
                </div>
                <blockquote className="whitespace-pre-wrap text-sm leading-relaxed text-slate-300">“{item.message}”</blockquote>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle>Add testimonial</DialogTitle>
        <form onSubmit={create}>
          <DialogContent className="space-y-3">
            <TextField label="Author name" value={authorName} onChange={(event) => setAuthorName(event.target.value)} required fullWidth />
            <div className="grid gap-3 sm:grid-cols-2">
              <TextField label="Role" value={authorRole} onChange={(event) => setAuthorRole(event.target.value)} fullWidth />
              <TextField label="Company" value={authorCompany} onChange={(event) => setAuthorCompany(event.target.value)} fullWidth />
            </div>
            <TextField label="Avatar URL" value={avatarUrl} onChange={(event) => setAvatarUrl(event.target.value)} fullWidth />
            <TextField label="Recommendation" value={message} onChange={(event) => setMessage(event.target.value)} required multiline minRows={4} fullWidth />
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setDialogOpen(false)}>Cancel</Button>
            <Button type="submit" variant="contained" disabled={busyId === "new"}>Add approved testimonial</Button>
          </DialogActions>
        </form>
      </Dialog>
    </div>
  );
}
