"use client";

import AddIcon from "@mui/icons-material/Add";
import DeleteOutlinedIcon from "@mui/icons-material/DeleteOutlined";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import WorkOutlinedIcon from "@mui/icons-material/WorkOutlined";
import Alert from "@mui/material/Alert";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Chip from "@mui/material/Chip";
import IconButton from "@mui/material/IconButton";
import Skeleton from "@mui/material/Skeleton";
import { useState } from "react";
import { ConfirmDialog } from "@/components/common/ConfirmDialog";
import { EmptyState } from "@/components/common/EmptyState";
import { ExperienceDialog } from "@/components/experience/ExperienceDialog";
import { useToast } from "@/context/ToastContext";
import { useAsyncResource } from "@/hooks/useAsyncResource";
import {
  experienceService,
  type UpsertExperiencePayload,
} from "@/services/experience.service";
import type { Experience } from "@/types/dashboard";
import { extractApiErrorMessage } from "@/utils/api-error";

const formatMonthYear = (iso: string) =>
  new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    year: "numeric",
  });

export default function ExperiencePage() {
  const { showToast } = useToast();

  const {
    data: itemsData,
    loading,
    error,
    reload: loadExperience,
  } = useAsyncResource(
    async () => (await experienceService.list()).experience,
    "Failed to load experience",
  );
  const items = itemsData ?? [];

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<Experience | null>(null);
  const [deletingItem, setDeletingItem] = useState<Experience | null>(null);
  const [deleting, setDeleting] = useState(false);

  const handleSave = async (
    payload: UpsertExperiencePayload,
    experienceId?: string,
  ) => {
    if (experienceId) {
      await experienceService.update(experienceId, payload);
      showToast("Experience updated successfully", "success");
    } else {
      await experienceService.create(payload);
      showToast("Experience added successfully", "success");
    }
    await loadExperience();
  };

  const handleDelete = async () => {
    if (!deletingItem) return;
    setDeleting(true);
    try {
      await experienceService.remove(deletingItem.id);
      showToast("Experience deleted", "success");
      setDeletingItem(null);
      await loadExperience();
    } catch (err) {
      showToast(extractApiErrorMessage(err, "Failed to delete experience"), "error");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-50">
            Experience
          </h1>
          <p className="text-sm text-slate-400">
            Full-time roles, internships, and engineering leadership timeline.
          </p>
        </div>

        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => {
            setEditingItem(null);
            setDialogOpen(true);
          }}
        >
          Add Experience
        </Button>
      </div>

      {error && (
        <Alert
          severity="error"
          action={
            <Button color="inherit" size="small" onClick={() => void loadExperience()}>
              Retry
            </Button>
          }
        >
          {error}
        </Alert>
      )}

      {loading ? (
        <div className="space-y-4">
          {[1, 2].map((item) => (
            <Skeleton key={item} variant="rounded" height={132} />
          ))}
        </div>
      ) : items.length === 0 ? (
        <EmptyState
          icon={<WorkOutlinedIcon />}
          title="No experience added yet"
          description="Add your internships or full-time engineering roles."
          actionLabel="Add Experience"
          onAction={() => {
            setEditingItem(null);
            setDialogOpen(true);
          }}
        />
      ) : (
        <div className="relative space-y-4 border-l border-slate-800 pl-6">
          {items.map((item) => (
            <div key={item.id} className="relative">
              <span
                className={`absolute -left-[31px] top-6 h-3 w-3 rounded-full ring-4 ring-[#070B19] ${
                  item.current ? "bg-emerald-400" : "bg-violet-500"
                }`}
              />
              <Card elevation={0}>
                <CardContent className="flex flex-col justify-between gap-3 p-5 sm:flex-row sm:items-start">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-xs font-medium text-violet-300">
                        {formatMonthYear(item.startDate)} —{" "}
                        {item.current
                          ? "Present"
                          : item.endDate
                            ? formatMonthYear(item.endDate)
                            : "Present"}
                      </p>
                      {item.current && (
                        <Chip
                          label="Current"
                          size="small"
                          color="success"
                          variant="outlined"
                          sx={{ height: 20, fontSize: "0.68rem" }}
                        />
                      )}
                    </div>
                    <h3 className="text-base font-semibold text-slate-100">
                      {item.position}
                    </h3>
                    <p className="text-sm text-slate-300">{item.company}</p>
                    {item.description && (
                      <p className="pt-1 text-xs leading-relaxed text-slate-400">
                        {item.description}
                      </p>
                    )}
                  </div>

                  <div className="flex shrink-0 items-center gap-1">
                    <IconButton
                      size="small"
                      aria-label={`Edit ${item.position}`}
                      onClick={() => {
                        setEditingItem(item);
                        setDialogOpen(true);
                      }}
                    >
                      <EditOutlinedIcon fontSize="small" />
                    </IconButton>
                    <IconButton
                      size="small"
                      color="error"
                      aria-label={`Delete ${item.position}`}
                      onClick={() => setDeletingItem(item)}
                    >
                      <DeleteOutlinedIcon fontSize="small" />
                    </IconButton>
                  </div>
                </CardContent>
              </Card>
            </div>
          ))}
        </div>
      )}

      <ExperienceDialog
        open={dialogOpen}
        experience={editingItem}
        onClose={() => setDialogOpen(false)}
        onSave={handleSave}
      />

      <ConfirmDialog
        open={Boolean(deletingItem)}
        title="Delete Experience"
        description={`Remove "${deletingItem?.position ?? ""}" at "${deletingItem?.company ?? ""}"?`}
        loading={deleting}
        onClose={() => setDeletingItem(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}
