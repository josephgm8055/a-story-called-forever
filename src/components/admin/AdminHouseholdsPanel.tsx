"use client";

import { useMemo, useState } from "react";
import {
  Copy,
  Check,
  Download,
  ExternalLink,
  MessageCircle,
  Pencil,
  Plus,
  RefreshCw,
  Trash2,
  X,
} from "lucide-react";
import { Badge, Button, Card, EmptyState, Input } from "@/components/ui";
import { getPearlChapelContent } from "@/lib/couple/presentation";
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

function inferScopeFromEventIds(eventIds: string[], events: PublicWeddingEvent[]): InviteEventScope {
  const matched = events.filter((ev) => eventIds.includes(ev.id));
  const hasEng = matched.some(
    (e) => e.eventType === "betrothal" || e.slug.includes("betrothal") || e.slug.includes("engagement"),
  );
  const hasWed = matched.some(
    (e) =>
      e.eventType === "holy_matrimony" ||
      e.eventType === "reception" ||
      e.slug.includes("matrimony") ||
      e.slug.includes("reception"),
  );
  if (hasEng && !hasWed) return "engagement";
  if (hasWed && !hasEng) return "wedding";
  return "both";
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
  const [salutation, setSalutation] = useState("");
  const [salutationEdited, setSalutationEdited] = useState(false);
  const [side, setSide] = useState<HouseholdSide>("bride");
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

  // Edit existing household modal
  const [editing, setEditing] = useState<{
    id: string;
    displayLabel: string;
    salutation: string;
    side: HouseholdSide;
    inviteScope: InviteEventScope;
  } | null>(null);
  const [savingEdit, setSavingEdit] = useState(false);

  // Quick Custom URL & Live Ceremony Preview Builder (works without DB writes too)
  const [quickName, setQuickName] = useState("");
  const [quickSide, setQuickSide] = useState<HouseholdSide>("bride");
  const [quickScope, setQuickScope] = useState<InviteEventScope>("both");
  const [quickPhone, setQuickPhone] = useState("");
  const [quickCopied, setQuickCopied] = useState(false);

  const quickPreview = useMemo(
    () =>
      getPearlChapelContent({
        side: quickSide,
        scope: quickScope,
        customName: quickName || null,
      }),
    [quickSide, quickScope, quickName],
  );

  const quickPath = useMemo(() => {
    const params = new URLSearchParams();
    if (quickName.trim()) params.set("to", quickName.trim());
    if (quickScope !== "both") params.set("event", quickScope);
    if (quickSide !== "bride") params.set("side", quickSide);
    const qs = params.toString();
    return qs ? `/?${qs}` : "/";
  }, [quickName, quickScope, quickSide]);

  const quickFullUrl =
    typeof window !== "undefined" ? `${window.location.origin}${quickPath}` : quickPath;

  const quickWhatsappHref = useMemo(() => {
    const msg = encodeURIComponent(
      `${quickPreview.whatsappShareText}: ${quickFullUrl}`,
    );
    const digits = quickPhone.replace(/\D/g, "");
    return digits ? `https://wa.me/${digits}?text=${msg}` : `https://wa.me/?text=${msg}`;
  }, [quickPreview.whatsappShareText, quickFullUrl, quickPhone]);

  const copyQuickLink = async () => {
    await navigator.clipboard.writeText(quickFullUrl);
    setQuickCopied(true);
    setTimeout(() => setQuickCopied(false), 2000);
  };

  const handleLabelChange = (value: string) => {
    setDisplayLabel(value);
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
      setSelectedEvents(ids);
    } else {
      const ids = events
        .filter((e) => e.eventType === "holy_matrimony" || e.eventType === "reception" || e.slug.includes("matrimony") || e.slug.includes("reception"))
        .map((e) => e.id);
      setSelectedEvents(ids);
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
      const res = await fetch("/api/admin/households", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          displayLabel,
          salutation,
          side,
          languagePref,
          inviteScope,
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

      const originUrl =
        typeof window !== "undefined"
          ? `${window.location.origin}${data.invitePath}`
          : data.inviteUrl;

      setReveal({
        label: displayLabel,
        invitePath: data.invitePath,
        inviteUrl: originUrl,
        phoneE164: phoneE164.trim() || null,
        inviteScope: data.inviteScope ?? inviteScope,
      });
      setDisplayLabel("");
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

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSavingEdit(true);
    setError(null);
    try {
      const res = await fetch(`/api/admin/households/${editing.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          displayLabel: editing.displayLabel,
          salutation: editing.salutation,
          side: editing.side,
          inviteScope: editing.inviteScope,
        }),
      });
      if (!res.ok) {
        const d = (await res.json().catch(() => ({}))) as { error?: string };
        setError(d.error ?? "Unable to update household.");
        return;
      }
      setEditing(null);
      await reload();
    } finally {
      setSavingEdit(false);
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
      const originUrl =
        typeof window !== "undefined"
          ? `${window.location.origin}${data.invitePath}`
          : data.inviteUrl;
      setReveal({
        label: h.displayLabel,
        invitePath: data.invitePath,
        inviteUrl: originUrl,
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
        `Permanently delete "${h.displayLabel}"? This cannot be undone.`,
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
    <div className="space-y-8">
      {/* 1. QUICK CUSTOM URL & LIVE CEREMONY INVITE BUILDER */}
      <Card tone="ivory" className="space-y-5 border-gold/45">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <Badge tone="gold">Custom URL Builder</Badge>
            <h2 className="mt-1.5 font-serif text-2xl text-obsidian">
              Create Named Ceremony Invite URL
            </h2>
            <p className="mt-1 max-w-2xl text-xs leading-relaxed text-ink-muted">
              Generate a shareable link with custom greeting (<code className="font-mono">Dear [Name]</code>),
              ceremony scope, and inviting family side — or leave guest name blank to share the default invite as-is.
            </p>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Input
            id="quick-guest-name"
            label="Custom Guest Name (optional)"
            value={quickName}
            onChange={(e) => setQuickName(e.target.value)}
            placeholder="e.g. John & Family"
          />
          <div className="flex flex-col gap-2">
            <label htmlFor="quick-side" className="text-xs font-medium uppercase tracking-[0.16em] text-ink-muted">
              Who is Inviting
            </label>
            <select
              id="quick-side"
              value={quickSide}
              onChange={(e) => setQuickSide(e.target.value as HouseholdSide)}
              className="min-h-11 rounded-[var(--radius-editorial)] border border-linen bg-ivory px-3 text-sm text-obsidian"
            >
              <option value="bride">Bride&apos;s Family (Christymol first)</option>
              <option value="groom">Groom&apos;s Family (Joseph first)</option>
              <option value="mutual">Both Families (Mutual)</option>
            </select>
          </div>
          <div className="flex flex-col gap-2">
            <label htmlFor="quick-scope" className="text-xs font-medium uppercase tracking-[0.16em] text-ink-muted">
              Ceremony Invite
            </label>
            <select
              id="quick-scope"
              value={quickScope}
              onChange={(e) => setQuickScope(e.target.value as InviteEventScope)}
              className="min-h-11 rounded-[var(--radius-editorial)] border border-linen bg-ivory px-3 text-sm text-obsidian"
            >
              <option value="both">Both Ceremonies (16 &amp; 23 Jan)</option>
              <option value="engagement">Betrothal Alone (16 Jan · Mannar)</option>
              <option value="wedding">Wedding Alone (23 Jan · Nambyakulam)</option>
            </select>
          </div>
          <Input
            id="quick-phone"
            label="WhatsApp Number (optional)"
            value={quickPhone}
            onChange={(e) => setQuickPhone(e.target.value)}
            placeholder="+919876543210"
          />
        </div>

        {/* Live Preview Summary */}
        <div className="grid gap-3 rounded-[var(--radius-editorial)] border border-pearl-line/70 bg-ivory-soft p-4 text-xs sm:grid-cols-2">
          <div className="space-y-1">
            <p className="font-semibold uppercase tracking-[0.14em] text-pearl-gold-ink">
              Live Invite Preview
            </p>
            <p className="font-serif text-base text-pearl-title">{quickPreview.pairLabel}</p>
            <p className="text-ink-muted">
              Greeting:{" "}
              <strong className="text-obsidian">
                {quickPreview.greeting ?? "None (default UI as-is)"}
              </strong>
            </p>
            <p className="text-ink-muted">
              Main Event:{" "}
              <strong className="text-obsidian">
                {quickPreview.mainEvent.title} · {quickPreview.mainEvent.dateFull} · {quickPreview.mainEvent.venueName}
              </strong>
            </p>
          </div>
          <div className="space-y-1">
            <p className="font-semibold uppercase tracking-[0.14em] text-pearl-gold-ink">
              Invitation From &amp; Compliments
            </p>
            <p className="leading-relaxed text-ink-muted">{quickPreview.invitationMessage}</p>
            <p className="text-ink-muted">
              Compliments: <strong className="text-obsidian">{quickPreview.compliments.join(", ")}</strong>
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="min-w-0 flex-1 rounded-[var(--radius-editorial)] border border-linen bg-white px-3 py-2.5 font-mono text-xs text-obsidian break-all">
            {quickPath}
          </div>
          <Button id="quick-copy-url" size="sm" variant="primary" onClick={copyQuickLink}>
            {quickCopied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
            {quickCopied ? "Copied" : "Copy URL"}
          </Button>
          <a
            href={quickWhatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-10 items-center gap-1.5 rounded-[var(--radius-editorial)] border border-olive/35 bg-olive-mist px-3.5 text-xs font-medium uppercase tracking-[0.12em] text-olive-deep hover:bg-olive hover:text-ivory"
          >
            <MessageCircle className="h-3.5 w-3.5" />
            WhatsApp
          </a>
          <a
            href={quickPath}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-10 items-center gap-1.5 rounded-[var(--radius-editorial)] border border-linen bg-white px-3.5 text-xs font-medium uppercase tracking-[0.12em] text-obsidian hover:border-gold-ink"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            Preview
          </a>
        </div>
      </Card>

      {/* 2. PRIVATE OPAQUE HOUSEHOLD INVITATIONS (SUPABASE-BACKED) */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-serif text-2xl text-obsidian">Private Household Invites</h2>
          <p className="text-xs text-ink-muted">
            Opaque <code className="font-mono">/invite/…</code> links store guest names, inviting family, and ceremony scope privately in Supabase.
          </p>
        </div>
        <Button variant="primary" size="sm" onClick={() => setCreateOpen((p) => !p)}>
          <Plus className="h-4 w-4" strokeWidth={1.6} />
          {createOpen ? "Close Form" : "Add Private Invite"}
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
                label="Invitation Greeting"
                required
                value={salutation}
                onChange={(e) => {
                  setSalutationEdited(true);
                  setSalutation(e.target.value);
                }}
                placeholder="e.g. Dear George & Family"
              />
            </div>

            <div className="space-y-2">
              <p className="text-xs font-medium uppercase tracking-[0.16em] text-ink-muted">
                Which Ceremony to Invite
              </p>
              <div className="grid gap-2 sm:grid-cols-3" role="radiogroup" aria-label="Invitation link scope">
                {(
                  [
                    { id: "both", label: "Both Ceremonies", note: "16 & 23 Jan · Dual map" },
                    { id: "engagement", label: "Betrothal Alone", note: "16 Jan · Mannar only" },
                    { id: "wedding", label: "Wedding Alone", note: "23 Jan · Nambyakulam only" },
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
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div className="flex flex-col gap-2">
                <label htmlFor="hh-side" className="text-xs font-medium uppercase tracking-[0.16em] text-ink-muted">
                  Who is Inviting
                </label>
                <select
                  id="hh-side"
                  value={side}
                  onChange={(e) => setSide(e.target.value as HouseholdSide)}
                  className="min-h-11 rounded-[var(--radius-editorial)] border border-linen bg-ivory px-3 text-sm text-obsidian"
                >
                  <option value="bride">Bride&apos;s Family (Christymol first)</option>
                  <option value="groom">Groom&apos;s Family (Joseph first)</option>
                  <option value="mutual">Both Families (Mutual)</option>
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

            {events.length > 0 ? (
              <div>
                <p className="mb-2 text-xs font-medium uppercase tracking-[0.16em] text-ink-muted">
                  Invited Events
                </p>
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
              </div>
            ) : null}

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
              disabled={events.length > 0 && selectedEvents.length === 0}
            >
              Create &amp; Generate Private Link
            </Button>
          </form>
        </Card>
      ) : null}

      {households.length === 0 ? (
        <EmptyState
          title="No private households added yet"
          description="Use the Quick Custom URL Builder above for instant named links, or add a household here to issue a private hashed invitation URL and QR code."
        />
      ) : (
        <div className="overflow-x-auto rounded-[var(--radius-card)] border border-linen/70 bg-ivory">
          <table className="w-full min-w-[740px] text-left text-sm">
            <thead className="border-b border-linen/70 bg-beige/50 text-[0.68rem] uppercase tracking-[0.14em] text-ink-muted">
              <tr>
                <th className="px-4 py-3">Household</th>
                <th className="px-4 py-3">Inviting Side</th>
                <th className="px-4 py-3">Ceremony</th>
                <th className="px-4 py-3">Token Hint</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-linen/50">
              {households.map((h) => {
                const scopeLabel = inferScopeFromEventIds(h.eventIds, events);
                return (
                  <tr key={h.id} className="align-middle">
                    <td className="px-4 py-3">
                      <p className="font-medium text-obsidian">{h.displayLabel}</p>
                      <p className="text-xs text-ink-muted">{h.salutation}</p>
                    </td>
                    <td className="px-4 py-3">
                      <Badge tone="neutral">{h.side}</Badge>
                    </td>
                    <td className="px-4 py-3">
                      <Badge tone="gold">{scopeLabel}</Badge>
                    </td>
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
                      <div className="inline-flex items-center gap-1.5">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() =>
                            setEditing({
                              id: h.id,
                              displayLabel: h.displayLabel,
                              salutation: h.salutation,
                              side: h.side,
                              inviteScope: scopeLabel,
                            })
                          }
                          aria-label={`Edit ${h.displayLabel}`}
                        >
                          <Pencil className="h-3.5 w-3.5" />
                          Edit
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          disabled={busyId === h.id}
                          onClick={() => handleRotate(h)}
                        >
                          <RefreshCw className="h-3.5 w-3.5" />
                          Rotate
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
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Edit Household Modal */}
      {editing ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Edit household invitation"
          className="fixed inset-0 z-50 flex items-center justify-center bg-obsidian/65 p-4 backdrop-blur-sm"
        >
          <Card tone="ivory" className="relative w-full max-w-md border-gold/50">
            <button
              type="button"
              onClick={() => setEditing(null)}
              aria-label="Close edit modal"
              className="absolute right-4 top-4 inline-flex h-9 w-9 items-center justify-center rounded-full border border-linen text-obsidian cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
            <h3 className="font-serif text-2xl text-obsidian">Edit Invitation</h3>
            <form onSubmit={handleSaveEdit} className="mt-4 space-y-4">
              <Input
                id="edit-hh-label"
                label="Household Name"
                required
                value={editing.displayLabel}
                onChange={(e) => setEditing({ ...editing, displayLabel: e.target.value })}
              />
              <Input
                id="edit-hh-salutation"
                label="Greeting"
                required
                value={editing.salutation}
                onChange={(e) => setEditing({ ...editing, salutation: e.target.value })}
              />
              <div className="flex flex-col gap-1.5">
                <label htmlFor="edit-hh-side" className="text-xs font-medium uppercase tracking-[0.14em] text-ink-muted">
                  Who is Inviting
                </label>
                <select
                  id="edit-hh-side"
                  value={editing.side}
                  onChange={(e) =>
                    setEditing({ ...editing, side: e.target.value as HouseholdSide })
                  }
                  className="min-h-11 rounded-[var(--radius-editorial)] border border-linen bg-ivory px-3 text-sm"
                >
                  <option value="bride">Bride&apos;s Family</option>
                  <option value="groom">Groom&apos;s Family</option>
                  <option value="mutual">Both Families</option>
                </select>
              </div>
              <div className="flex flex-col gap-1.5">
                <label htmlFor="edit-hh-scope" className="text-xs font-medium uppercase tracking-[0.14em] text-ink-muted">
                  Ceremony Invite
                </label>
                <select
                  id="edit-hh-scope"
                  value={editing.inviteScope}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      inviteScope: e.target.value as InviteEventScope,
                    })
                  }
                  className="min-h-11 rounded-[var(--radius-editorial)] border border-linen bg-ivory px-3 text-sm"
                >
                  <option value="both">Both Ceremonies</option>
                  <option value="engagement">Betrothal Alone (Mannar)</option>
                  <option value="wedding">Wedding Alone (Nambyakulam)</option>
                </select>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <Button type="button" variant="outline" size="sm" onClick={() => setEditing(null)}>
                  Cancel
                </Button>
                <Button type="submit" variant="primary" size="sm" isLoading={savingEdit}>
                  Save Changes
                </Button>
              </div>
            </form>
          </Card>
        </div>
      ) : null}

      {/* One-time Private Link Reveal Modal */}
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
