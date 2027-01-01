"use client";

import AddIcon from "@mui/icons-material/Add";
import DeleteOutlinedIcon from "@mui/icons-material/DeleteOutlined";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import SchoolOutlinedIcon from "@mui/icons-material/SchoolOutlined";
import Alert from "@mui/material/Alert";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import IconButton from "@mui/material/IconButton";
import Skeleton from "@mui/material/Skeleton";
import { useState } from "react";
import { ConfirmDialog } from "@/components/common/ConfirmDialog";
import { EmptyState } from "@/components/common/EmptyState";
import { EducationDialog } from "@/components/education/EducationDialog";
import { useToast } from "@/context/ToastContext";
import { useAsyncResource } from "@/hooks/useAsyncResource";
import {
  educationService,
  type UpsertEducationPayload,
} from "@/services/education.service";
import type { Education } from "@/types/dashboard";
import { extractApiErrorMessage } from "@/utils/api-error";

const formatMonthYear = (iso: string) =>
  new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    year: "numeric",
  });

export default function EducationPage() {
  const { showToast } = useToast();

  const {
    data: itemsData,
    loading,
    error,
    reload: loadEducation,
  } = useAsyncResource(
    async () => (await educationService.list()).education,
    "Failed to load education",
  );
  const items = itemsData ?? [];

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<Education | null>(null);
  const [deletingItem, setDeletingItem] = useState<Education | null>(null);
  const [deleting, setDeleting] = useState(false);

  const handleSave = async (
    payload: UpsertEducationPayload,
    educationId?: string,
  ) => {
    if (educationId) {
      await educationService.update(educationId, payload);
      showToast("Education updated successfully", "success");
    } else {
      await educationService.create(payload);
      showToast("Education added successfully", "success");
    }
    await loadEducation();
  };

  const handleDelete = async () => {
    if (!deletingItem) return;
    setDeleting(true);
    try {
      await educationService.remove(deletingItem.id);
      showToast("Education entry deleted", "success");
      setDeletingItem(null);
      await loadEducation();
    } catch (err) {
      showToast(extractApiErrorMessage(err, "Failed to delete education"), "error");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-50">
            Education
          </h1>
          <p className="text-sm text-slate-400">
            Academic degrees, certifications, and coursework timeline.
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
          Add Education
        </Button>
      </div>

      {error && (
        <Alert
          severity="error"
          action={
            <Button color="inherit" size="small" onClick={() => void loadEducation()}>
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
          icon={<SchoolOutlinedIcon />}
          title="No education added yet"
          description="Add your university degrees or technical programs."
          actionLabel="Add Education"
          onAction={() => {
            setEditingItem(null);
            setDialogOpen(true);
          }}
        />
      ) : (
        <div className="relative space-y-4 border-l border-slate-800 pl-6">
          {items.map((item) => (
            <div key={item.id} className="relative">
              <span className="absolute -left-[31px] top-6 h-3 w-3 rounded-full bg-violet-500 ring-4 ring-[#070B19]" />
              <Card elevation={0}>
                <CardContent className="flex flex-col justify-between gap-3 p-5 sm:flex-row sm:items-start">
                  <div className="space-y-1.5">
                    <p className="text-xs font-medium text-violet-300">
                      {formatMonthYear(item.startDate)} —{" "}
                      {item.endDate ? formatMonthYear(item.endDate) : "Present"}
                    </p>
                    <h3 className="text-base font-semibold text-slate-100">
                      {item.degree} in {item.field}
                    </h3>
                    <p className="text-sm text-slate-300">{item.institution}</p>
                    {item.description && (
                      <p className="pt-1 text-xs leading-relaxed text-slate-400">
                        {item.description}
                      </p>
                    )}
                  </div>

                  <div className="flex shrink-0 items-center gap-1">
                    <IconButton
                      size="small"
                      aria-label={`Edit ${item.institution}`}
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
                      aria-label={`Delete ${item.institution}`}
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

      <EducationDialog
        open={dialogOpen}
        education={editingItem}
        onClose={() => setDialogOpen(false)}
        onSave={handleSave}
      />

      <ConfirmDialog
        open={Boolean(deletingItem)}
        title="Delete Education"
        description={`Remove "${deletingItem?.institution ?? ""}" from your education timeline?`}
        loading={deleting}
        onClose={() => setDeletingItem(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}
