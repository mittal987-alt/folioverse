"use client";

import AddIcon from "@mui/icons-material/Add";
import DeleteOutlinedIcon from "@mui/icons-material/DeleteOutlined";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import LaunchIcon from "@mui/icons-material/Launch";
import ShareOutlinedIcon from "@mui/icons-material/ShareOutlined";
import Alert from "@mui/material/Alert";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import IconButton from "@mui/material/IconButton";
import Skeleton from "@mui/material/Skeleton";
import { useState } from "react";
import { ConfirmDialog } from "@/components/common/ConfirmDialog";
import { EmptyState } from "@/components/common/EmptyState";
import { SocialLinkDialog } from "@/components/social-links/SocialLinkDialog";
import { useToast } from "@/context/ToastContext";
import { useAsyncResource } from "@/hooks/useAsyncResource";
import {
  socialLinkService,
  type UpsertSocialLinkPayload,
} from "@/services/social-link.service";
import type { SocialLink } from "@/types/dashboard";
import { extractApiErrorMessage } from "@/utils/api-error";

export default function SocialLinksPage() {
  const { showToast } = useToast();

  const {
    data: linksData,
    loading,
    error,
    reload: loadLinks,
  } = useAsyncResource(
    async () => (await socialLinkService.list()).socialLinks,
    "Failed to load social links",
  );
  const links = linksData ?? [];

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingLink, setEditingLink] = useState<SocialLink | null>(null);
  const [deletingLink, setDeletingLink] = useState<SocialLink | null>(null);
  const [deleting, setDeleting] = useState(false);

  const handleSave = async (
    payload: UpsertSocialLinkPayload,
    socialLinkId?: string,
  ) => {
    if (socialLinkId) {
      await socialLinkService.update(socialLinkId, payload);
      showToast("Social link updated", "success");
    } else {
      await socialLinkService.create(payload);
      showToast("Social link added", "success");
    }
    await loadLinks();
  };

  const handleDelete = async () => {
    if (!deletingLink) return;
    setDeleting(true);
    try {
      await socialLinkService.remove(deletingLink.id);
      showToast("Social link deleted", "success");
      setDeletingLink(null);
      await loadLinks();
    } catch (err) {
      showToast(extractApiErrorMessage(err, "Failed to delete social link"), "error");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-50">
            Social Links
          </h1>
          <p className="text-sm text-slate-400">
            Connect your GitHub, LinkedIn, Twitter/X, and personal links.
          </p>
        </div>

        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => {
            setEditingLink(null);
            setDialogOpen(true);
          }}
        >
          Add Link
        </Button>
      </div>

      {error && (
        <Alert
          severity="error"
          action={
            <Button color="inherit" size="small" onClick={() => void loadLinks()}>
              Retry
            </Button>
          }
        >
          {error}
        </Alert>
      )}

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2">
          {[1, 2].map((item) => (
            <Skeleton key={item} variant="rounded" height={96} />
          ))}
        </div>
      ) : links.length === 0 ? (
        <EmptyState
          icon={<ShareOutlinedIcon />}
          title="No social links added yet"
          description="Add your GitHub, LinkedIn, or website so visitors can reach you."
          actionLabel="Add Link"
          onAction={() => {
            setEditingLink(null);
            setDialogOpen(true);
          }}
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {links.map((link) => (
            <Card key={link.id} elevation={0}>
              <CardContent className="flex items-center justify-between gap-3 p-5">
                <div className="min-w-0 space-y-1">
                  <p className="text-sm font-semibold text-slate-100">
                    {link.platform}
                  </p>
                  <a
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex max-w-full items-center gap-1 truncate text-xs text-violet-400 hover:text-violet-300"
                  >
                    <span className="truncate">{link.url}</span>
                    <LaunchIcon fontSize="inherit" className="shrink-0" />
                  </a>
                </div>

                <div className="flex shrink-0 items-center gap-1">
                  <IconButton
                    size="small"
                    aria-label={`Edit ${link.platform}`}
                    onClick={() => {
                      setEditingLink(link);
                      setDialogOpen(true);
                    }}
                  >
                    <EditOutlinedIcon fontSize="small" />
                  </IconButton>
                  <IconButton
                    size="small"
                    color="error"
                    aria-label={`Delete ${link.platform}`}
                    onClick={() => setDeletingLink(link)}
                  >
                    <DeleteOutlinedIcon fontSize="small" />
                  </IconButton>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <SocialLinkDialog
        open={dialogOpen}
        socialLink={editingLink}
        onClose={() => setDialogOpen(false)}
        onSave={handleSave}
      />

      <ConfirmDialog
        open={Boolean(deletingLink)}
        title="Delete Social Link"
        description={`Remove your ${deletingLink?.platform ?? ""} link?`}
        loading={deleting}
        onClose={() => setDeletingLink(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}
