"use client";

import { useState } from "react";
import { Copy, Download, MessageCircle, Plus, RefreshCw, Trash2, X } from "lucide-react";
import { Badge, Button, Card, EmptyState, Input } from "@/components/ui";
import type { AdminHouseholdRow } from "@/lib/dal/admin";
import type { HouseholdSide, PublicWeddingEvent } from "@/lib/dal/types";
import type { InviteEventScope } from "@/types/domain";

interface OneTimeReveal {
  label: string;
  invitePath: string;
  inviteUrl: string;
  phoneE164: string | null;
  inviteScope?: InviteEventScope;
}

function toInviteSlug(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 24)
    .replace(/-+$/g, "");
}

export function AdminHouseholdsPanel({
  role,
  events,
  initialHouseholds,
  defaultCreateOpen = false,
}: {
  role: "owner" | "editor";
  events: PublicWeddingEvent[];
  initialHouseholds: AdminHouseholdRow[];
  defaultCreateOpen?: boolean;
}) {
  const [households, setHouseholds] = useState(initialHouseholds);
  const [createOpen, setCreateOpen] = useState(defaultCreateOpen);
  const [displayLabel, setDisplayLabel] = useState("");
  const [customSlug, setCustomSlug] = useState("");
  const [slugEdited, setSlugEdited] = useState(false);
  const [salutation, setSalutation] = useState("");
  const [salutationEdited, setSalutationEdited] = useState(false);
  const [side, setSide] = useState<HouseholdSide>("mutual");
  const [languagePref, setLanguagePref] = useState<"en" | "ml">("en");
  const [inviteScope, setInviteScope] = useState<InviteEventScope>("both");
  const [maxSeats, setMaxSeats] = useState(2);
  const [phoneE164, setPhoneE164] = useState("");
  const [email, setEmail] = useState("");
  const [notes, setNotes] = useState("");
  const [selectedEvents, setSelectedEvents] = useState<string[]>(
    events.map((e) => e.id),
  );
  const [busyId, setBusyId] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [reveal, setReveal] = useState<OneTimeReveal | null>(null);
  const [copied, setCopied] = useState(false);

  const handleLabelChange = (value: string) => {
    setDisplayLabel(value);
    if (!slugEdited) {
      setCustomSlug(toInviteSlug(value));
    }
    if (!salutationEdited) {
      setSalutation(value.trim() ? `Dear ${value.trim()}` : "");
    }
  };

  const handleScopeChange = (next: InviteEventScope) => {
    setInviteScope(next);
    if (next === "both") {
      setSelectedEvents(events.map((e) => e.id));
    } else if (next === "engagement") {
      const ids = events
        .filter((e) => e.eventType === "betrothal" || e.slug.includes("betrothal") || e.slug.includes("engagement"))
        .map((e) => e.id);
      if (ids.length > 0) setSelectedEvents(ids);
    } else {
      const ids = events
        .filter((e) => e.eventType === "holy_matrimony" || e.eventType === "reception" || e.slug.includes("matrimony") || e.slug.includes("reception"))
        .map((e) => e.id);
      if (ids.length > 0) setSelectedEvents(ids);
    }
  };

  const reload = async () => {
    const res = await fetch("/api/admin/households");
    if (res.ok) {
      const data = (await res.json()) as { households: AdminHouseholdRow[] };
      setHouseholds(data.households);
    }
  };

  const toggleEvent = (eventId: string) => {
    setSelectedEvents((prev) =>
      prev.includes(eventId)
        ? prev.filter((id) => id !== eventId)
        : [...prev, eventId],
    );
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);
    setError(null);
    try {
      const cleanedSlug = toInviteSlug(customSlug);
      const res = await fetch("/api/admin/households", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          displayLabel,
          salutation,
          side,
          languagePref,
          inviteScope,
          customSlug: cleanedSlug || undefined,
          maxSeats,
          phoneE164,
          email,
          notes,
          eventIds: selectedEvents,
          isActive: true,
        }),
      });
      const data = (await res.json()) as {
        error?: string;
        invitePath?: string;
        inviteUrl?: string;
        inviteScope?: InviteEventScope;
      };
      if (!res.ok || !data.invitePath || !data.inviteUrl) {
        setError(data.error ?? "Unable to create household.");
        return;
      }

      setReveal({
        label: displayLabel,
        invitePath: data.invitePath,
        inviteUrl: data.inviteUrl,
        phoneE164: phoneE164.trim() || null,
        inviteScope: data.inviteScope ?? inviteScope,
      });
      setDisplayLabel("");
      setCustomSlug("");
      setSlugEdited(false);
      setSalutation("");
      setSalutationEdited(false);
      setPhoneE164("");
      setEmail("");
      setNotes("");
      setCreateOpen(false);
      await reload();
    } finally {
      setCreating(false);
    }
  };

  const handleRotate = async (h: AdminHouseholdRow) => {
    if (
      !window.confirm(
        `Generate a new invitation link for "${h.displayLabel}"? Their previous link and QR code will stop working immediately.`,
      )
    ) {
      return;
    }
    setBusyId(h.id);
    setError(null);
    try {
      const res = await fetch(`/api/admin/households/${h.id}/rotate-token`, {
        method: "POST",
      });
      const data = (await res.json()) as {
        error?: string;
        invitePath?: string;
        inviteUrl?: string;
      };
      if (!res.ok || !data.invitePath || !data.inviteUrl) {
        setError(data.error ?? "Unable to rotate token.");
        return;
      }
      setReveal({
        label: h.displayLabel,
        invitePath: data.invitePath,
        inviteUrl: data.inviteUrl,
        phoneE164: h.phoneE164,
      });
      await reload();
    } finally {
      setBusyId(null);
    }
  };

  const handleToggleActive = async (h: AdminHouseholdRow) => {
    setBusyId(h.id);
    try {
      const res = await fetch(`/api/admin/households/${h.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: !h.isActive }),
      });
      if (res.ok) await reload();
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (h: AdminHouseholdRow) => {
    if (
      !window.confirm(
        `Permanently delete "${h.displayLabel}" and its RSVPs? This cannot be undone.`,
      )
    ) {
      return;
    }
    setBusyId(h.id);
    try {
      const res = await fetch(`/api/admin/households/${h.id}`, {
        method: "DELETE",
      });
      if (res.ok) await reload();
    } finally {
      setBusyId(null);
    }
  };

  const downloadQr = async (invitePath: string, format: "svg" | "png") => {
    const res = await fetch("/api/qr", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ path: invitePath, format }),
    });
    if (!res.ok) return;
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `invitation-qr.${format}`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  const copyLink = async (url: string) => {
    await navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const whatsappHref = (item: OneTimeReveal) => {
    const message = encodeURIComponent(
      `With gratitude to Almighty God, you are warmly invited to celebrate with us. Open your personalised wedding invitation here: ${item.inviteUrl}`,
    );
    const digits = item.phoneE164?.replace(/\D/g, "");
    return digits
      ? `https://wa.me/${digits}?text=${message}`
      : `https://wa.me/?text=${message}`;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-serif text-2xl text-obsidian">Guest Households</h2>
          <p className="text-xs text-ink-muted">
            Raw invitation tokens are shown once only; only HMAC-SHA256 hashes are saved.
          </p>
        </div>
        <Button variant="primary" size="sm" onClick={() => setCreateOpen((p) => !p)}>
          <Plus className="h-4 w-4" strokeWidth={1.6} />
          {createOpen ? "Close Form" : "Add Household"}
        </Button>
      </div>

      {error ? (
        <p role="alert" className="rounded-[var(--radius-editorial)] border border-danger/30 bg-danger-bg px-4 py-3 text-sm text-danger">
          {error}
        </p>
      ) : null}

      {createOpen ? (
        <Card tone="ivory" className="border-gold/35">
          <form onSubmit={handleCreate} className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                id="hh-label"
                label="Guest / Household Name"
                required
                value={displayLabel}
                onChange={(e) => handleLabelChange(e.target.value)}
                placeholder="e.g. George & Family"
              />
              <Input
                id="hh-salutation"
                label="Envelope Salutation"
                required
                value={salutation}
                onChange={(e) => {
                  setSalutationEdited(true);
                  setSalutation(e.target.value);
                }}
                placeholder="e.g. Dear George & Family"
              />
            </div>

            <div className="space-y-2 rounded-[var(--radius-editorial)] border border-gold/40 bg-ivory-soft/75 p-4">
              <Input
                id="hh-custom-slug"
                label="Custom URL Name (optional — adds guest name to link)"
                maxLength={24}
                value={customSlug}
                onChange={(e) => {
                  setSlugEdited(true);
                  setCustomSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""));
                }}
                placeholder="e.g. george-family"
              />
              <p className="font-mono text-[0.7rem] text-ink-muted break-all">
                URL preview:{" "}
                <span className="font-medium text-obsidian">
                  /invite/{toInviteSlug(customSlug) ? `${toInviteSlug(customSlug)}-` : ""}••••••
                  {inviteScope === "both" ? "" : `?event=${inviteScope}`}
                </span>
              </p>
              <p className="text-[0.68rem] text-ink-muted">
                A secure random code is appended after the guest name so the link remains
                private and unguessable.
              </p>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-medium uppercase tracking-[0.16em] text-ink-muted">
                Which Ceremony to Invite
              </p>
              <div className="grid gap-2 sm:grid-cols-3" role="radiogroup" aria-label="Invitation link scope">
                {(
                  [
                    { id: "both", label: "Both Ceremonies", note: "Tab selector (16 & 23 Jan)" },
                    { id: "engagement", label: "Engagement Alone", note: "16 Jan · Mannar only" },
                    { id: "wedding", label: "Wedding Alone", note: "23 Jan · Nambiyakulam only" },
                  ] as const
                ).map((opt) => {
                  const selected = inviteScope === opt.id;
                  return (
                    <button
                      key={opt.id}
                      id={`hh-scope-${opt.id}`}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      onClick={() => handleScopeChange(opt.id)}
                      className={`flex min-h-13 flex-col items-start rounded-[var(--radius-editorial)] border px-3 py-2 text-left transition-colors cursor-pointer ${
                        selected
                          ? "border-olive bg-olive text-ivory"
                          : "border-linen bg-ivory-soft text-obsidian hover:border-gold-ink"
                      }`}
                    >
                      <span className="text-xs font-semibold uppercase tracking-[0.12em]">
                        {opt.label}
                      </span>
                      <span className={`text-[0.65rem] ${selected ? "text-ivory/80" : "text-ink-muted"}`}>
                        {opt.note}
                      </span>
                    </button>
                  );
                })}
              </div>
              <p className="text-[0.68rem] text-ink-muted">
                Controls both the generated link/QR code URL and which countdown, schedule, and map the guest sees.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div className="flex flex-col gap-2">
                <label htmlFor="hh-side" className="text-xs font-medium uppercase tracking-[0.16em] text-ink-muted">
                  Side
                </label>
                <select
                  id="hh-side"
                  value={side}
                  onChange={(e) => setSide(e.target.value as HouseholdSide)}
                  className="min-h-11 rounded-[var(--radius-editorial)] border border-linen bg-ivory px-3 text-sm text-obsidian"
                >
                  <option value="mutual">Mutual</option>
                  <option value="bride">Bride</option>
                  <option value="groom">Groom</option>
                </select>
              </div>
              <div className="flex flex-col gap-2">
                <label htmlFor="hh-lang" className="text-xs font-medium uppercase tracking-[0.16em] text-ink-muted">
                  Language
                </label>
                <select
                  id="hh-lang"
                  value={languagePref}
                  onChange={(e) => setLanguagePref(e.target.value as "en" | "ml")}
                  className="min-h-11 rounded-[var(--radius-editorial)] border border-linen bg-ivory px-3 text-sm text-obsidian"
                >
                  <option value="en">English</option>
                  <option value="ml">Malayalam</option>
                </select>
              </div>
              <Input
                id="hh-seats"
                type="number"
                min={1}
                max={25}
                label="Max Seats"
                required
                value={maxSeats}
                onChange={(e) => setMaxSeats(Number(e.target.value) || 1)}
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                id="hh-phone"
                label="WhatsApp / Phone (E.164, optional)"
                value={phoneE164}
                onChange={(e) => setPhoneE164(e.target.value)}
                placeholder="+919876543210"
              />
              <Input
                id="hh-email"
                type="email"
                label="Email (optional)"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div>
              <p className="mb-2 text-xs font-medium uppercase tracking-[0.16em] text-ink-muted">
                Invited Events
              </p>
              {events.length === 0 ? (
                <p className="text-xs text-danger">
                  No wedding events exist in the database yet. Seed events first.
                </p>
              ) : (
                <div className="flex flex-wrap gap-3">
                  {events.map((ev) => (
                    <label
                      key={ev.id}
                      className="inline-flex min-h-10 items-center gap-2 rounded-[var(--radius-editorial)] border border-linen bg-ivory-soft px-3 text-xs text-obsidian cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={selectedEvents.includes(ev.id)}
                        onChange={() => toggleEvent(ev.id)}
                        className="accent-olive"
                      />
                      {ev.title}
                    </label>
                  ))}
                </div>
              )}
            </div>

            <Input
              id="hh-notes"
              label="Private Admin Notes (optional)"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />

            <Button
              type="submit"
              variant="primary"
              isLoading={creating}
              disabled={selectedEvents.length === 0}
            >
              Create &amp; Generate One-Time Link
            </Button>
          </form>
        </Card>
      ) : null}

      {households.length === 0 ? (
        <EmptyState
          title="No households added yet"
          description="Add a family or guest household to issue a unique hashed invitation URL and downloadable QR code."
        />
      ) : (
        <div className="overflow-x-auto rounded-[var(--radius-card)] border border-linen/70 bg-ivory">
          <table className="w-full min-w-[680px] text-left text-sm">
            <thead className="border-b border-linen/70 bg-beige/50 text-[0.68rem] uppercase tracking-[0.14em] text-ink-muted">
              <tr>
                <th className="px-4 py-3">Household</th>
                <th className="px-4 py-3">Side</th>
                <th className="px-4 py-3">Seats</th>
                <th className="px-4 py-3">Token Hint</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-linen/50">
              {households.map((h) => (
                <tr key={h.id} className="align-middle">
                  <td className="px-4 py-3">
                    <p className="font-medium text-obsidian">{h.displayLabel}</p>
                    <p className="text-xs text-ink-muted">{h.salutation}</p>
                  </td>
                  <td className="px-4 py-3">
                    <Badge tone="neutral">{h.side}</Badge>
                  </td>
                  <td className="px-4 py-3 text-obsidian">{h.maxSeats}</td>
                  <td className="px-4 py-3 font-mono text-xs text-ink-muted">
                    {h.tokenHint}
                  </td>
                  <td className="px-4 py-3">
                    <button
                      type="button"
                      disabled={busyId === h.id}
                      onClick={() => handleToggleActive(h)}
                      className="cursor-pointer"
                    >
                      <Badge tone={h.isActive ? "olive" : "neutral"}>
                        {h.isActive ? "Active" : "Paused"}
                      </Badge>
                    </button>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex items-center gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={busyId === h.id}
                        onClick={() => handleRotate(h)}
                      >
                        <RefreshCw className="h-3.5 w-3.5" />
                        Rotate Link
                      </Button>
                      {role === "owner" ? (
                        <Button
                          size="sm"
                          variant="ghost"
                          disabled={busyId === h.id}
                          onClick={() => handleDelete(h)}
                          aria-label={`Delete ${h.displayLabel}`}
                        >
                          <Trash2 className="h-4 w-4 text-danger" />
                        </Button>
                      ) : null}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {reveal ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="One-time invitation link"
          className="fixed inset-0 z-50 flex items-center justify-center bg-obsidian/75 p-4 backdrop-blur-sm"
        >
          <Card tone="ivory" className="relative w-full max-w-lg border-gold/50">
            <button
              type="button"
              onClick={() => setReveal(null)}
              aria-label="Close invitation modal"
              className="absolute right-4 top-4 inline-flex h-9 w-9 items-center justify-center rounded-full border border-linen text-obsidian cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
            <Badge tone="gold" className="mb-2">
              Shown Once Only
            </Badge>
            <h3 className="font-serif text-2xl text-obsidian">{reveal.label}</h3>
            <p className="mt-2 text-xs leading-relaxed text-ink-muted">
              Copy this personalised URL or download the QR code now. Only its SHA-256
              HMAC hash is saved in the database — losing it requires rotating the link.
            </p>
            <div className="mt-4 break-all rounded-[var(--radius-editorial)] border border-linen bg-ivory-soft p-3 font-mono text-xs text-obsidian">
              {reveal.inviteUrl}
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              <Button size="sm" variant="primary" onClick={() => copyLink(reveal.inviteUrl)}>
                <Copy className="h-3.5 w-3.5" />
                {copied ? "Copied" : "Copy Link"}
              </Button>
              <a
                href={whatsappHref(reveal)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-10 items-center gap-2 rounded-[var(--radius-editorial)] border border-olive/35 bg-olive-mist px-4 text-xs font-medium uppercase tracking-[0.14em] text-olive-deep hover:bg-olive hover:text-ivory"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                WhatsApp
              </a>
              <Button
                size="sm"
                variant="outline"
                onClick={() => downloadQr(reveal.invitePath, "svg")}
              >
                <Download className="h-3.5 w-3.5" />
                QR SVG
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => downloadQr(reveal.invitePath, "png")}
              >
                <Download className="h-3.5 w-3.5" />
                QR PNG
              </Button>
            </div>
          </Card>
        </div>
      ) : null}
    </div>
  );
}
