"use client";

import ArchiveOutlinedIcon from "@mui/icons-material/ArchiveOutlined";
import DeleteOutlinedIcon from "@mui/icons-material/DeleteOutlined";
import DraftsOutlinedIcon from "@mui/icons-material/DraftsOutlined";
import MarkEmailReadOutlinedIcon from "@mui/icons-material/MarkEmailReadOutlined";
import ReplyOutlinedIcon from "@mui/icons-material/ReplyOutlined";
import Alert from "@mui/material/Alert";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Chip from "@mui/material/Chip";
import IconButton from "@mui/material/IconButton";
import Skeleton from "@mui/material/Skeleton";
import Tooltip from "@mui/material/Tooltip";
import { useEffect, useState } from "react";
import {
  contactService,
  type ContactMessage,
  type ContactMessageStatus,
} from "@/services/contact.service";
import { extractApiErrorMessage } from "@/utils/api-error";

const FILTERS: Array<{ value: ContactMessageStatus | "ALL"; label: string }> = [
  { value: "ALL", label: "All messages" },
  { value: "NEW", label: "Unread" },
  { value: "READ", label: "Read" },
  { value: "ARCHIVED", label: "Archived" },
];

const isVisibleInFilter = (
  message: ContactMessage,
  filter: ContactMessageStatus | "ALL",
) => filter === "ALL" || message.status === filter;

const formatReceivedAt = (value: string) =>
  new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));

export default function ContactInboxPage() {
  const [filter, setFilter] = useState<ContactMessageStatus | "ALL">("ALL");
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [busyMessageId, setBusyMessageId] = useState<string | null>(null);
  const [loadVersion, setLoadVersion] = useState(0);

  useEffect(() => {
    let active = true;
    contactService.list(filter)
      .then((result) => {
        if (active) {
          setMessages(result.messages);
          setUnreadCount(result.unreadCount);
          setNextCursor(result.nextCursor);
          setError(null);
        }
      })
      .catch((reason: unknown) => {
        if (active) {
          setMessages([]);
          setNextCursor(null);
          setError(extractApiErrorMessage(reason, "Could not load your contact inbox."));
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [filter, loadVersion]);

  const changeFilter = (value: ContactMessageStatus | "ALL") => {
    setLoading(true);
    setError(null);
    if (value === filter) {
      setLoadVersion((version) => version + 1);
      return;
    }
    setFilter(value);
  };

  const loadMore = async () => {
    if (!nextCursor || loadingMore) return;
    setLoadingMore(true);
    setActionError(null);
    try {
      const result = await contactService.list(filter, nextCursor);
      setMessages((current) => [...current, ...result.messages]);
      setNextCursor(result.nextCursor);
    } catch (reason) {
      setActionError(extractApiErrorMessage(reason, "Could not load more messages."));
    } finally {
      setLoadingMore(false);
    }
  };

  const updateStatus = async (message: ContactMessage, status: ContactMessageStatus) => {
    setBusyMessageId(message.id);
    setActionError(null);
    try {
      const updated = await contactService.updateStatus(message.id, status);
      setMessages((current) => {
        if (!isVisibleInFilter({ ...message, status: updated.status }, filter)) {
          return current.filter((item) => item.id !== message.id);
        }
        return current.map((item) => item.id === message.id ? { ...item, ...updated } : item);
      });
      setUnreadCount((count) =>
        count + (message.status === "NEW" && status !== "NEW" ? -1 : 0) +
        (message.status !== "NEW" && status === "NEW" ? 1 : 0),
      );
    } catch (reason) {
      setActionError(extractApiErrorMessage(reason, "Could not update this message."));
    } finally {
      setBusyMessageId(null);
    }
  };

  const deleteMessage = async (message: ContactMessage) => {
    setBusyMessageId(message.id);
    setActionError(null);
    try {
      await contactService.remove(message.id);
      setMessages((current) => current.filter((item) => item.id !== message.id));
      if (message.status === "NEW") setUnreadCount((count) => Math.max(0, count - 1));
    } catch (reason) {
      setActionError(extractApiErrorMessage(reason, "Could not delete this message."));
    } finally {
      setBusyMessageId(null);
    }
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm font-medium text-violet-300">Private portfolio messages</p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-50">Contact inbox</h1>
          <p className="mt-2 text-sm text-slate-400">
            Visitors can contact you here without your email address being displayed publicly.
          </p>
        </div>
        <Chip label={`${unreadCount} unread`} color="secondary" variant="outlined" />
      </header>

      <div className="flex flex-wrap gap-2" role="group" aria-label="Filter inbox messages">
        {FILTERS.map(({ value, label }) => (
          <Button
            key={value}
            variant={filter === value ? "contained" : "outlined"}
            size="small"
            onClick={() => changeFilter(value)}
          >
            {label}
          </Button>
        ))}
      </div>

      {error && (
        <Alert
          severity="error"
          action={<Button color="inherit" size="small" onClick={() => changeFilter(filter)}>Retry</Button>}
        >
          {error}
        </Alert>
      )}
      {actionError && <Alert severity="error">{actionError}</Alert>}

      <div className="space-y-3">
        {loading ? (
          [0, 1, 2].map((item) => <Skeleton key={item} variant="rounded" height={150} />)
        ) : messages.length === 0 ? (
          <Card elevation={0}>
            <CardContent className="py-12 text-center">
              <DraftsOutlinedIcon className="text-slate-500" fontSize="large" />
              <h2 className="mt-3 font-semibold text-slate-200">No messages here yet</h2>
              <p className="mt-1 text-sm text-slate-500">
                Messages submitted through your published portfolio will appear in this inbox.
              </p>
            </CardContent>
          </Card>
        ) : (
          messages.map((message) => (
            <Card key={message.id} elevation={0} className={message.status === "NEW" ? "border-l-4 border-l-violet-500" : ""}>
              <CardContent className="space-y-3 p-4 sm:p-5">
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="font-semibold text-slate-100">{message.senderName}</h2>
                      <Chip
                        size="small"
                        label={message.status.toLowerCase()}
                        color={message.status === "NEW" ? "secondary" : "default"}
                        variant="outlined"
                      />
                    </div>
                    <a
                      className="mt-1 inline-block break-all text-sm text-sky-300 hover:underline"
                      href={`mailto:${encodeURIComponent(message.senderEmail)}`}
                    >
                      {message.senderEmail}
                    </a>
                    <p className="mt-1 text-xs text-slate-500">{formatReceivedAt(message.createdAt)}</p>
                  </div>
                  <div className="flex shrink-0 items-center gap-1">
                    <Tooltip title="Reply via email">
                      <IconButton
                        component="a"
                        href={`mailto:${encodeURIComponent(message.senderEmail)}?subject=${encodeURIComponent(
                          `Re: ${message.subject ?? "Your message on FolioVerse"}`,
                        )}`}
                        aria-label={`Reply to ${message.senderName}`}
                        onClick={() => {
                          if (message.status === "NEW") {
                            void updateStatus(message, "READ");
                          }
                        }}
                        size="small"
                        color="primary"
                      >
                        <ReplyOutlinedIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                    {message.status !== "READ" && (
                      <Tooltip title="Mark as read">
                        <span>
                          <IconButton
                            aria-label={`Mark message from ${message.senderName} as read`}
                            disabled={busyMessageId === message.id}
                            onClick={() => void updateStatus(message, "READ")}
                            size="small"
                          >
                            <MarkEmailReadOutlinedIcon fontSize="small" />
                          </IconButton>
                        </span>
                      </Tooltip>
                    )}
                    {message.status === "READ" && (
                      <Tooltip title="Mark as unread">
                        <span>
                          <IconButton
                            aria-label={`Mark message from ${message.senderName} as unread`}
                            disabled={busyMessageId === message.id}
                            onClick={() => void updateStatus(message, "NEW")}
                            size="small"
                          >
                            <DraftsOutlinedIcon fontSize="small" />
                          </IconButton>
                        </span>
                      </Tooltip>
                    )}
                    <Tooltip title={message.status === "ARCHIVED" ? "Restore to inbox" : "Archive"}>
                      <span>
                        <IconButton
                          aria-label={message.status === "ARCHIVED" ? "Restore message" : "Archive message"}
                          disabled={busyMessageId === message.id}
                          onClick={() => void updateStatus(message, message.status === "ARCHIVED" ? "NEW" : "ARCHIVED")}
                          size="small"
                        >
                          <ArchiveOutlinedIcon fontSize="small" />
                        </IconButton>
                      </span>
                    </Tooltip>
                    <Tooltip title="Delete message">
                      <span>
                        <IconButton
                          aria-label={`Delete message from ${message.senderName}`}
                          disabled={busyMessageId === message.id}
                          onClick={() => void deleteMessage(message)}
                          size="small"
                          color="error"
                        >
                          <DeleteOutlinedIcon fontSize="small" />
                        </IconButton>
                      </span>
                    </Tooltip>
                  </div>
                </div>
                {message.subject && <h3 className="font-medium text-slate-200">{message.subject}</h3>}
                <p className="whitespace-pre-wrap break-words text-sm leading-relaxed text-slate-300">
                  {message.message}
                </p>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      {!loading && nextCursor && (
        <div className="text-center">
          <Button variant="outlined" onClick={() => void loadMore()} disabled={loadingMore}>
            {loadingMore ? "Loading…" : "Load more"}
          </Button>
        </div>
      )}
    </div>
  );
}
