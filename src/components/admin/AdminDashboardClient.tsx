"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Download, LogOut, Trash2 } from "lucide-react";
import { Badge, Button, Card, EmptyState, Input } from "@/components/ui";
import type { AuthenticatedAdmin } from "@/lib/auth/require-admin";
import type {
  AdminAnnouncementRow,
  AdminAuditRow,
  AdminBlessingRow,
  AdminGalleryRow,
  AdminHouseholdRow,
  AdminOverviewStats,
  AdminRsvpRow,
} from "@/lib/dal/admin";
import type {
  AnnouncementSeverity,
  PublicSiteSettings,
  PublicWeddingEvent,
  WeddingPhase,
} from "@/lib/dal/types";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { AdminHouseholdsPanel } from "./AdminHouseholdsPanel";
import { AdminModerationPanel } from "./AdminModerationPanel";

type TabId =
  | "overview"
  | "households"
  | "rsvps"
  | "moderation"
  | "announcements"
  | "audit";

export function AdminDashboardClient({
  admin,
  stats,
  initialSettings,
  events,
  households,
  rsvps,
  blessings,
  gallery,
  initialAnnouncements,
  auditLogs,
}: {
  admin: AuthenticatedAdmin;
  stats: AdminOverviewStats;
  initialSettings: PublicSiteSettings;
  events: PublicWeddingEvent[];
  households: AdminHouseholdRow[];
  rsvps: AdminRsvpRow[];
  blessings: AdminBlessingRow[];
  gallery: AdminGalleryRow[];
  initialAnnouncements: AdminAnnouncementRow[];
  auditLogs: AdminAuditRow[];
}) {
  const router = useRouter();
  const canManageGuests = admin.role === "owner" || admin.role === "editor";
  const canViewAudit = admin.role === "owner";

  const [tab, setTab] = useState<TabId>("overview");
  const [openCreateHousehold, setOpenCreateHousehold] = useState(false);
  const [settings, setSettings] = useState(initialSettings);
  const [savingSettings, setSavingSettings] = useState(false);
  const [announcements, setAnnouncements] = useState(initialAnnouncements);
  const [annTitle, setAnnTitle] = useState("");
  const [annBody, setAnnBody] = useState("");
  const [annSeverity, setAnnSeverity] = useState<AnnouncementSeverity>("info");
  const [notice, setNotice] = useState<string | null>(null);
  const [errorNotice, setErrorNotice] = useState<string | null>(null);
  const [pendingModCount, setPendingModCount] = useState(
    stats.pendingBlessings + stats.pendingGalleryItems,
  );
  const [creatingAnnouncement, setCreatingAnnouncement] = useState(false);

  const tabs: Array<{ id: TabId; label: string }> = [
    { id: "overview", label: "Overview" },
    ...(canManageGuests
      ? [
          { id: "households" as const, label: `Households (${households.length})` },
          { id: "rsvps" as const, label: `RSVPs (${rsvps.length})` },
        ]
      : []),
    {
      id: "moderation",
      label: `Moderation (${pendingModCount})`,
    },
    { id: "announcements", label: `Announcements (${announcements.length})` },
    ...(canViewAudit ? [{ id: "audit" as const, label: "Audit Log" }] : []),
  ];

  const handleSignOut = async () => {
    const supabase = createSupabaseBrowserClient();
    await supabase.auth.signOut();
    router.replace("/admin/login");
    router.refresh();
  };

  const updateSettings = async (patch: Partial<PublicSiteSettings>) => {
    setSavingSettings(true);
    setNotice(null);
    setErrorNotice(null);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      });
      if (!res.ok) {
        const d = (await res.json().catch(() => ({}))) as { error?: string };
        setErrorNotice(d.error ?? "Unable to update wedding settings.");
        return;
      }
      setSettings((prev) => ({ ...prev, ...patch }));
      setNotice("Wedding settings updated.");
    } catch {
      setErrorNotice("Network error while saving settings. Please try again.");
    } finally {
      setSavingSettings(false);
    }
  };

  const createAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreatingAnnouncement(true);
    setNotice(null);
    setErrorNotice(null);
    try {
      const res = await fetch("/api/admin/announcements", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: annTitle,
          body: annBody,
          severity: annSeverity,
          isActive: true,
          isPinned: false,
        }),
      });
      if (!res.ok) {
        const d = (await res.json().catch(() => ({}))) as { error?: string };
        setErrorNotice(d.error ?? "Unable to publish announcement.");
        return;
      }
      const listRes = await fetch("/api/admin/announcements");
      if (listRes.ok) {
        const d = (await listRes.json()) as { announcements: AdminAnnouncementRow[] };
        setAnnouncements(d.announcements);
      }
      setAnnTitle("");
      setAnnBody("");
      setNotice("Announcement published.");
    } catch {
      setErrorNotice("Network error while publishing announcement.");
    } finally {
      setCreatingAnnouncement(false);
    }
  };

  const deleteAnnouncement = async (id: string) => {
    if (!window.confirm("Delete this announcement?")) return;
    setErrorNotice(null);
    try {
      const res = await fetch(`/api/admin/announcements/${id}`, { method: "DELETE" });
      if (!res.ok) {
        const d = (await res.json().catch(() => ({}))) as { error?: string };
        setErrorNotice(d.error ?? "Unable to delete announcement.");
        return;
      }
      setAnnouncements((prev) => prev.filter((a) => a.id !== id));
    } catch {
      setErrorNotice("Network error while deleting announcement.");
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-linen/70 pb-5">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="font-serif text-3xl text-obsidian sm:text-4xl">
              Administration Dashboard
            </h1>
            <Badge tone="gold">{admin.role}</Badge>
          </div>
          <p className="mt-1 text-xs text-ink-muted">
            Signed in as {admin.displayName}
            {admin.email ? ` (${admin.email})` : ""}
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={handleSignOut}>
          <LogOut className="h-3.5 w-3.5" />
          Sign Out
        </Button>
      </div>

      <nav className="flex flex-wrap gap-2" aria-label="Admin sections">
        {tabs.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`min-h-10 rounded-[var(--radius-editorial)] border px-4 text-xs font-medium uppercase tracking-[0.14em] transition-colors cursor-pointer ${
              tab === item.id
                ? "border-olive bg-olive text-ivory"
                : "border-linen bg-ivory text-ink-muted hover:border-gold-ink"
            }`}
          >
            {item.label}
          </button>
        ))}
      </nav>

      {errorNotice ? (
        <p role="alert" className="rounded-[var(--radius-editorial)] border border-danger/30 bg-danger-bg px-4 py-2.5 text-sm text-danger">
          {errorNotice}
        </p>
      ) : null}

      {notice ? (
        <p role="status" className="rounded-[var(--radius-editorial)] border border-olive/30 bg-olive-mist px-4 py-2.5 text-sm text-olive-deep">
          {notice}
        </p>
      ) : null}

      {tab === "overview" ? (
        <div className="space-y-8">
          {canManageGuests ? (
            <Card tone="ivory" className="flex flex-col gap-4 border-gold/55 bg-ivory-soft/90 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
              <div className="space-y-1">
                <Badge tone="gold">Personalised Links</Badge>
                <h2 className="font-serif text-2xl text-obsidian">
                  Generate Custom Guest Invitation URL
                </h2>
                <p className="max-w-xl text-xs leading-relaxed text-ink-muted">
                  Create a unique link containing the guest&apos;s name and choose whether to
                  invite them to <strong>Engagement alone</strong> (16 Jan),{" "}
                  <strong>Wedding alone</strong> (23 Jan), or <strong>Both ceremonies</strong>.
                </p>
              </div>
              <Button
                id="admin-quick-create-invite"
                variant="primary"
                className="shrink-0"
                onClick={() => {
                  setOpenCreateHousehold(true);
                  setTab("households");
                }}
              >
                Create Custom Link
              </Button>
            </Card>
          ) : null}

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {canManageGuests ? (
              <>
                <Card tone="ivory" className="p-5">
                  <p className="text-[0.68rem] uppercase tracking-[0.16em] text-ink-muted">
                    Active Households
                  </p>
                  <p className="mt-2 font-serif text-4xl text-obsidian">
                    {stats.householdsActive}
                  </p>
                </Card>
                <Card tone="ivory" className="p-5">
                  <p className="text-[0.68rem] uppercase tracking-[0.16em] text-ink-muted">
                    Attending Guests
                  </p>
                  <p className="mt-2 font-serif text-4xl text-olive-deep">
                    {stats.attendingHeadcount}
                  </p>
                </Card>
              </>
            ) : null}
            <Card tone="ivory" className="p-5">
              <p className="text-[0.68rem] uppercase tracking-[0.16em] text-ink-muted">
                Pending Blessings
              </p>
              <p className="mt-2 font-serif text-4xl text-gold-ink">
                {stats.pendingBlessings}
              </p>
            </Card>
            <Card tone="ivory" className="p-5">
              <p className="text-[0.68rem] uppercase tracking-[0.16em] text-ink-muted">
                Pending Photos
              </p>
              <p className="mt-2 font-serif text-4xl text-gold-ink">
                {stats.pendingGalleryItems}
              </p>
            </Card>
          </div>

          {canManageGuests ? (
            <Card tone="ivory" className="space-y-5 border-gold/35">
              <h2 className="font-serif text-2xl text-obsidian">Site Controls</h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="flex min-h-12 items-center justify-between rounded-[var(--radius-editorial)] border border-linen bg-ivory-soft px-4 text-sm text-obsidian cursor-pointer">
                  <span>Accept RSVP submissions</span>
                  <input
                    type="checkbox"
                    disabled={savingSettings}
                    checked={settings.isRsvpOpen}
                    onChange={(e) => updateSettings({ isRsvpOpen: e.target.checked })}
                    className="h-4 w-4 accent-olive"
                  />
                </label>
                <label className="flex min-h-12 items-center justify-between rounded-[var(--radius-editorial)] border border-linen bg-ivory-soft px-4 text-sm text-obsidian cursor-pointer">
                  <span>Open blessing wall</span>
                  <input
                    type="checkbox"
                    disabled={savingSettings}
                    checked={settings.isBlessingWallOpen}
                    onChange={(e) =>
                      updateSettings({ isBlessingWallOpen: e.target.checked })
                    }
                    className="h-4 w-4 accent-olive"
                  />
                </label>
                <label className="flex min-h-12 items-center justify-between rounded-[var(--radius-editorial)] border border-linen bg-ivory-soft px-4 text-sm text-obsidian cursor-pointer">
                  <span>Enable guest photo uploads</span>
                  <input
                    type="checkbox"
                    disabled={savingSettings}
                    checked={settings.isGuestUploadEnabled}
                    onChange={(e) =>
                      updateSettings({ isGuestUploadEnabled: e.target.checked })
                    }
                    className="h-4 w-4 accent-olive"
                  />
                </label>
                <div className="flex flex-col gap-1">
                  <label htmlFor="phase-select" className="text-xs uppercase tracking-[0.14em] text-ink-muted">
                    Wedding Phase
                  </label>
                  <select
                    id="phase-select"
                    disabled={savingSettings}
                    value={settings.weddingPhase}
                    onChange={(e) =>
                      updateSettings({ weddingPhase: e.target.value as WeddingPhase })
                    }
                    className="min-h-11 rounded-[var(--radius-editorial)] border border-linen bg-ivory px-3 text-sm text-obsidian"
                  >
                    <option value="pre_wedding">Pre-Wedding</option>
                    <option value="wedding_day">Wedding Day Live</option>
                    <option value="post_wedding">Post-Wedding</option>
                    <option value="time_capsule">Time Capsule</option>
                  </select>
                </div>
              </div>
            </Card>
          ) : null}
        </div>
      ) : null}

      {tab === "households" && canManageGuests ? (
        <AdminHouseholdsPanel
          role={admin.role as "owner" | "editor"}
          events={events}
          initialHouseholds={households}
          defaultCreateOpen={openCreateHousehold}
        />
      ) : null}

      {tab === "rsvps" && canManageGuests ? (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-serif text-2xl text-obsidian">RSVP Responses</h2>
            <a
              href="/api/admin/export"
              className="inline-flex min-h-10 items-center gap-2 rounded-[var(--radius-editorial)] border border-olive bg-olive px-4 text-xs font-medium uppercase tracking-[0.14em] text-ivory hover:bg-olive-deep"
            >
              <Download className="h-3.5 w-3.5" />
              Export Safe CSV
            </a>
          </div>
          {rsvps.length === 0 ? (
            <EmptyState
              title="No RSVP responses yet"
              description="Verified household responses will populate here with per-event headcounts."
            />
          ) : (
            <div className="overflow-x-auto rounded-[var(--radius-card)] border border-linen/70 bg-ivory">
              <table className="w-full min-w-[680px] text-left text-sm">
                <thead className="border-b border-linen/70 bg-beige/50 text-[0.68rem] uppercase tracking-[0.14em] text-ink-muted">
                  <tr>
                    <th className="px-4 py-3">Household</th>
                    <th className="px-4 py-3">Event</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Guests</th>
                    <th className="px-4 py-3">Notes</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-linen/50">
                  {rsvps.map((r) => (
                    <tr key={r.id}>
                      <td className="px-4 py-3 font-medium text-obsidian">
                        {r.householdLabel}
                      </td>
                      <td className="px-4 py-3 text-ink-muted">{r.eventTitle}</td>
                      <td className="px-4 py-3">
                        <Badge
                          tone={
                            r.status === "attending"
                              ? "olive"
                              : r.status === "tentative"
                                ? "gold"
                                : "neutral"
                          }
                        >
                          {r.status}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-obsidian">{r.guestCount}</td>
                      <td className="px-4 py-3 text-xs text-ink-muted">
                        {[r.dietaryNotes, r.travelNotes, r.message]
                          .filter(Boolean)
                          .join(" · ") || "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      ) : null}

      {tab === "moderation" ? (
        <AdminModerationPanel
          role={admin.role}
          initialBlessings={blessings}
          initialGallery={gallery}
          onPendingCountChange={setPendingModCount}
        />
      ) : null}

      {tab === "announcements" ? (
        <div className="space-y-6">
          {canManageGuests ? (
            <Card tone="ivory" className="border-gold/35">
              <form onSubmit={createAnnouncement} className="space-y-4">
                <h2 className="font-serif text-2xl text-obsidian">
                  Publish Announcement
                </h2>
                <div className="grid gap-4 sm:grid-cols-3">
                  <div className="sm:col-span-2">
                    <Input
                      id="ann-title"
                      label="Title"
                      required
                      value={annTitle}
                      onChange={(e) => setAnnTitle(e.target.value)}
                    />
                  </div>
                  <div className="flex flex-col gap-2">
                    <label htmlFor="ann-sev" className="text-xs uppercase tracking-[0.16em] text-ink-muted">
                      Severity
                    </label>
                    <select
                      id="ann-sev"
                      value={annSeverity}
                      onChange={(e) =>
                        setAnnSeverity(e.target.value as AnnouncementSeverity)
                      }
                      className="min-h-11 rounded-[var(--radius-editorial)] border border-linen bg-ivory px-3 text-sm"
                    >
                      <option value="info">Info</option>
                      <option value="important">Important</option>
                      <option value="urgent">Urgent</option>
                    </select>
                  </div>
                </div>
                <textarea
                  required
                  rows={3}
                  value={annBody}
                  onChange={(e) => setAnnBody(e.target.value)}
                  placeholder="Write a guest-facing update…"
                  className="w-full rounded-[var(--radius-editorial)] border border-linen bg-ivory px-3.5 py-2.5 text-sm text-obsidian"
                />
                <Button
                  type="submit"
                  variant="primary"
                  size="sm"
                  isLoading={creatingAnnouncement}
                >
                  Publish Update
                </Button>
              </form>
            </Card>
          ) : null}
          <div className="space-y-3">
            {announcements.map((a) => (
              <Card key={a.id} tone="ivory" className="flex items-start justify-between gap-4 p-5">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <p className="font-serif text-xl text-obsidian">{a.title}</p>
                    <Badge tone={a.severity === "urgent" ? "dark" : "gold"}>
                      {a.severity}
                    </Badge>
                  </div>
                  <p className="text-sm text-ink-muted">{a.body}</p>
                </div>
                {canManageGuests ? (
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => deleteAnnouncement(a.id)}
                    aria-label={`Delete ${a.title}`}
                  >
                    <Trash2 className="h-4 w-4 text-danger" />
                  </Button>
                ) : null}
              </Card>
            ))}
          </div>
        </div>
      ) : null}

      {tab === "audit" && canViewAudit ? (
        <div className="overflow-x-auto rounded-[var(--radius-card)] border border-linen/70 bg-ivory">
          <table className="w-full min-w-[640px] text-left text-xs">
            <thead className="border-b border-linen/70 bg-beige/50 uppercase tracking-[0.14em] text-ink-muted">
              <tr>
                <th className="px-4 py-3">Time</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">Action</th>
                <th className="px-4 py-3">Entity</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-linen/50">
              {auditLogs.map((log) => (
                <tr key={log.id}>
                  <td className="px-4 py-2.5 text-ink-muted">
                    {new Intl.DateTimeFormat("en-IN", {
                      dateStyle: "short",
                      timeStyle: "medium",
                    }).format(new Date(log.createdAt))}
                  </td>
                  <td className="px-4 py-2.5">
                    <Badge tone="neutral">{log.actorRole ?? "system"}</Badge>
                  </td>
                  <td className="px-4 py-2.5 font-mono text-obsidian">{log.action}</td>
                  <td className="px-4 py-2.5 text-ink-muted">
                    {log.entityType} {log.entityId ? `(${log.entityId.slice(0, 8)}…)` : ""}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}
    </div>
  );
}
