"use client";

import { useState } from "react";
import { Check, Pin, Trash2, X } from "lucide-react";
import { Badge, Button, Card, EmptyState } from "@/components/ui";
import type { AdminBlessingRow, AdminGalleryRow } from "@/lib/dal/admin";
import type { AdminRole } from "@/lib/auth/require-admin";

export function AdminModerationPanel({
  role,
  initialBlessings,
  initialGallery,
  onPendingCountChange,
}: {
  role: AdminRole;
  initialBlessings: AdminBlessingRow[];
  initialGallery: AdminGalleryRow[];
  onPendingCountChange?: (count: number) => void;
}) {
  const [blessings, setBlessings] = useState(initialBlessings);
  const [gallery, setGallery] = useState(initialGallery);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const canDelete = role === "owner" || role === "editor";

  const notifyPending = (nextB: AdminBlessingRow[], nextG: AdminGalleryRow[]) => {
    if (!onPendingCountChange) return;
    const count =
      nextB.filter((b) => b.status === "pending").length +
      nextG.filter((g) => g.status === "pending").length;
    onPendingCountChange(count);
  };

  const moderateBlessing = async (
    id: string,
    status: "approved" | "rejected" | "pending",
    isPinned?: boolean,
  ) => {
    setBusyId(id);
    setError(null);
    try {
      const res = await fetch(`/api/admin/moderation/blessings/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status, isPinned }),
      });
      if (!res.ok) {
        const d = (await res.json().catch(() => ({}))) as { error?: string };
        setError(d.error ?? "Moderation update failed.");
        return;
      }
      const next = blessings.map((b) =>
        b.id === id
          ? {
              ...b,
              status,
              isPinned: isPinned !== undefined ? isPinned : b.isPinned,
            }
          : b,
      );
      setBlessings(next);
      notifyPending(next, gallery);
    } catch {
      setError("Network error while moderating blessing.");
    } finally {
      setBusyId(null);
    }
  };

  const deleteBlessing = async (id: string) => {
    if (!window.confirm("Delete this blessing permanently?")) return;
    setBusyId(id);
    setError(null);
    try {
      const res = await fetch(`/api/admin/moderation/blessings/${id}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const d = (await res.json().catch(() => ({}))) as { error?: string };
        setError(d.error ?? "Unable to delete blessing.");
        return;
      }
      const next = blessings.filter((b) => b.id !== id);
      setBlessings(next);
      notifyPending(next, gallery);
    } catch {
      setError("Network error while deleting blessing.");
    } finally {
      setBusyId(null);
    }
  };

  const moderateGallery = async (
    id: string,
    status: "approved" | "rejected",
  ) => {
    setBusyId(id);
    setError(null);
    try {
      const res = await fetch(`/api/admin/moderation/gallery/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      const d = (await res.json().catch(() => ({}))) as {
        error?: string;
        storageBucket?: string;
      };
      if (!res.ok) {
        setError(d.error ?? "Gallery moderation failed.");
        return;
      }
      const next = gallery.map((item) =>
        item.id === id
          ? {
              ...item,
              status,
              storageBucket: d.storageBucket ?? item.storageBucket,
            }
          : item,
      );
      setGallery(next);
      notifyPending(blessings, next);
    } catch {
      setError("Network error while moderating photograph.");
    } finally {
      setBusyId(null);
    }
  };

  const deleteGallery = async (id: string) => {
    if (!window.confirm("Delete this photograph permanently?")) return;
    setBusyId(id);
    setError(null);
    try {
      const res = await fetch(`/api/admin/moderation/gallery/${id}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const d = (await res.json().catch(() => ({}))) as { error?: string };
        setError(d.error ?? "Unable to delete photograph.");
        return;
      }
      const next = gallery.filter((g) => g.id !== id);
      setGallery(next);
      notifyPending(blessings, next);
    } catch {
      setError("Network error while deleting photograph.");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-10">
      {error ? (
        <p role="alert" className="rounded-[var(--radius-editorial)] border border-danger/30 bg-danger-bg px-4 py-3 text-sm text-danger">
          {error}
        </p>
      ) : null}

      <div className="space-y-4">
        <h2 className="font-serif text-2xl text-obsidian">Blessing Wall Queue</h2>
        {blessings.length === 0 ? (
          <EmptyState
            title="No blessings to review"
            description="Submitted guest prayers and wishes appear here before going live."
          />
        ) : (
          <div className="space-y-3">
            {blessings.map((b) => (
              <Card key={b.id} tone="ivory" className="flex flex-col gap-3 p-5 sm:flex-row sm:items-start sm:justify-between">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-serif text-xl text-obsidian">{b.authorName}</p>
                    <Badge
                      tone={
                        b.status === "approved"
                          ? "olive"
                          : b.status === "rejected"
                            ? "dark"
                            : "gold"
                      }
                    >
                      {b.status}
                    </Badge>
                    {b.isPinned ? <Badge tone="gold">Pinned</Badge> : null}
                  </div>
                  <p className="text-sm text-ink-muted">{b.message}</p>
                </div>
                <div className="flex shrink-0 flex-wrap gap-2">
                  <Button
                    size="sm"
                    variant="primary"
                    disabled={busyId === b.id}
                    onClick={() => moderateBlessing(b.id, "approved")}
                  >
                    <Check className="h-3.5 w-3.5" />
                    Approve
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={busyId === b.id}
                    onClick={() => moderateBlessing(b.id, b.status, !b.isPinned)}
                  >
                    <Pin className="h-3.5 w-3.5" />
                    {b.isPinned ? "Unpin" : "Pin"}
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={busyId === b.id}
                    onClick={() => moderateBlessing(b.id, "rejected")}
                  >
                    <X className="h-3.5 w-3.5" />
                    Reject
                  </Button>
                  {canDelete ? (
                    <Button
                      size="sm"
                      variant="ghost"
                      disabled={busyId === b.id}
                      onClick={() => deleteBlessing(b.id)}
                      aria-label={`Delete blessing by ${b.authorName}`}
                    >
                      <Trash2 className="h-4 w-4 text-danger" />
                    </Button>
                  ) : null}
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>

      <div className="space-y-4">
        <h2 className="font-serif text-2xl text-obsidian">
          Quarantined Gallery Uploads
        </h2>
        {gallery.length === 0 ? (
          <EmptyState
            title="No gallery submissions"
            description="Guest uploads enter private quarantine and appear here via short-lived signed URLs for review."
          />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {gallery.map((g) => (
              <Card key={g.id} tone="ivory" className="space-y-3 p-4">
                <div className="aspect-[4/3] w-full overflow-hidden rounded-[var(--radius-editorial)] bg-beige">
                  {g.previewUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={g.previewUrl}
                      alt={g.altText}
                      className="h-full w-full object-cover"
                    />
                  ) : null}
                </div>
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge
                      tone={
                        g.status === "approved"
                          ? "olive"
                          : g.status === "rejected"
                            ? "dark"
                            : "gold"
                      }
                    >
                      {g.status}
                    </Badge>
                    <Badge tone="neutral">{g.storageBucket}</Badge>
                  </div>
                  <p className="text-sm text-obsidian">{g.caption || g.altText}</p>
                  <p className="text-xs text-ink-muted">
                    {g.albumTitle} · {(g.fileSizeBytes / 1024).toFixed(0)} KB
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button
                    size="sm"
                    variant="primary"
                    disabled={busyId === g.id}
                    onClick={() => moderateGallery(g.id, "approved")}
                  >
                    Approve &amp; Strip EXIF
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={busyId === g.id}
                    onClick={() => moderateGallery(g.id, "rejected")}
                  >
                    Reject
                  </Button>
                  {canDelete ? (
                    <Button
                      size="sm"
                      variant="ghost"
                      disabled={busyId === g.id}
                      onClick={() => deleteGallery(g.id)}
                      aria-label="Delete gallery item"
                    >
                      <Trash2 className="h-4 w-4 text-danger" />
                    </Button>
                  ) : null}
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
