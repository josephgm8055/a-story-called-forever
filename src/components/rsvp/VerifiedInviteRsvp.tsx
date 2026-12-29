"use client";

import { useState } from "react";
import { Calendar, CheckCircle2, MapPin, Minus, Plus, Users } from "lucide-react";
import { Badge, Button, Card, Input, SectionHeading } from "@/components/ui";
import type { InvitationEventItem, RsvpStatus, VerifiedInvitation } from "@/lib/dal/types";

interface EventDraft {
  status: RsvpStatus;
  guestCount: number;
  attendeeNamesText: string;
  dietaryNotes: string;
  travelNotes: string;
  needsAccommodation: boolean;
  message: string;
}

function buildInitialDraft(event: InvitationEventItem): EventDraft {
  if (event.rsvp) {
    return {
      status: event.rsvp.status,
      guestCount: event.rsvp.guestCount,
      attendeeNamesText: event.rsvp.attendeeNames.join(", "),
      dietaryNotes: event.rsvp.dietaryNotes ?? "",
      travelNotes: event.rsvp.travelNotes ?? "",
      needsAccommodation: event.rsvp.needsAccommodation,
      message: event.rsvp.message ?? "",
    };
  }
  return {
    status: "attending",
    guestCount: Math.min(2, event.maxSeats),
    attendeeNamesText: "",
    dietaryNotes: "",
    travelNotes: "",
    needsAccommodation: false,
    message: "",
  };
}

function formatEventTime(iso: string | null, timeZone: string): string {
  if (!iso) return "[Date & Time To Be Announced]";
  try {
    return new Intl.DateTimeFormat("en-IN", {
      dateStyle: "long",
      timeStyle: "short",
      timeZone,
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export function VerifiedInviteRsvp({
  rawToken,
  invitation,
  deadlinePassed,
}: {
  rawToken: string;
  invitation: VerifiedInvitation;
  deadlinePassed: boolean;
}) {
  const [events, setEvents] = useState<InvitationEventItem[]>(invitation.events);
  const [drafts, setDrafts] = useState<Record<string, EventDraft>>(() => {
    const init: Record<string, EventDraft> = {};
    for (const ev of invitation.events) {
      init[ev.eventId] = buildInitialDraft(ev);
    }
    return init;
  });
  const [submittingId, setSubmittingId] = useState<string | null>(null);
  const [errorByEvent, setErrorByEvent] = useState<Record<string, string>>({});
  const [successByEvent, setSuccessByEvent] = useState<Record<string, string>>({});

  const canEdit = invitation.isRsvpOpen && !deadlinePassed;

  const updateDraft = (eventId: string, patch: Partial<EventDraft>) => {
    setDrafts((prev) => {
      const current = prev[eventId];
      if (!current) return prev;
      return { ...prev, [eventId]: { ...current, ...patch } };
    });
  };

  const handleSubmit = async (ev: InvitationEventItem, formEvent: React.FormEvent) => {
    formEvent.preventDefault();
    const draft = drafts[ev.eventId];
    if (!draft) return;

    setSubmittingId(ev.eventId);
    setErrorByEvent((prev) => ({ ...prev, [ev.eventId]: "" }));
    setSuccessByEvent((prev) => ({ ...prev, [ev.eventId]: "" }));

    const attendeeNames = draft.attendeeNamesText
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, ev.maxSeats);

    try {
      const res = await fetch("/api/rsvp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          token: rawToken,
          eventId: ev.eventId,
          status: draft.status,
          guestCount: draft.status === "declined" ? 0 : draft.guestCount,
          attendeeNames,
          dietaryNotes: draft.dietaryNotes,
          travelNotes: draft.travelNotes,
          needsAccommodation: draft.needsAccommodation,
          message: draft.message,
          website: "",
        }),
      });

      const payload = (await res.json()) as {
        error?: string;
        confirmation?: {
          status: RsvpStatus;
          guest_count: number;
          updated_at: string;
        };
      };

      if (!res.ok || !payload.confirmation) {
        setErrorByEvent((prev) => ({
          ...prev,
          [ev.eventId]: payload.error ?? "Unable to save your response right now.",
        }));
        return;
      }

      const conf = payload.confirmation;
      setEvents((prev) =>
        prev.map((item) =>
          item.eventId === ev.eventId
            ? {
                ...item,
                rsvp: {
                  status: conf.status,
                  guestCount: conf.guest_count,
                  attendeeNames,
                  dietaryNotes: draft.dietaryNotes || null,
                  travelNotes: draft.travelNotes || null,
                  needsAccommodation: draft.needsAccommodation,
                  message: draft.message || null,
                  updatedAt: conf.updated_at,
                },
              }
            : item,
        ),
      );

      setSuccessByEvent((prev) => ({
        ...prev,
        [ev.eventId]:
          conf.status === "declined"
            ? "Thank you for letting us know. You will be warmly remembered in our prayers."
            : `Response confirmed for ${conf.guest_count} ${conf.guest_count === 1 ? "guest" : "guests"}.`,
      }));
    } catch {
      setErrorByEvent((prev) => ({
        ...prev,
        [ev.eventId]: "Network error while saving your response. Please try again.",
      }));
    } finally {
      setSubmittingId(null);
    }
  };

  return (
    <section
      id="rsvp"
      aria-labelledby="rsvp-heading"
      className="paper-grain px-5 py-20 sm:px-8 sm:py-24"
    >
      <div className="mx-auto max-w-4xl space-y-10">
        <SectionHeading
          id="rsvp-heading"
          eyebrow="Kindly Respond"
          title={`RSVP · ${invitation.displayLabel}`}
          description={
            canEdit
              ? `We have reserved up to ${invitation.maxSeats} ${invitation.maxSeats === 1 ? "seat" : "seats"} for your household. You may update your response until the deadline.`
              : deadlinePassed
                ? "The RSVP window has now closed. Please reach out directly to the family for any changes."
                : "RSVP collection has not yet opened for this wedding. Please check back once the couple announces the date."
          }
        />

        <div className="flex flex-wrap items-center justify-center gap-2">
          <Badge tone="gold">Verified Personal Link</Badge>
          <Badge tone={canEdit ? "olive" : "neutral"}>
            {canEdit ? "RSVP Open" : deadlinePassed ? "Deadline Passed" : "RSVP Closed"}
          </Badge>
          <Badge tone="neutral">
            Up to {invitation.maxSeats} {invitation.maxSeats === 1 ? "Seat" : "Seats"}
          </Badge>
        </div>

        <div className="space-y-6">
          {events.map((ev) => {
            const draft = drafts[ev.eventId];
            if (!draft) return null;
            const isSaving = submittingId === ev.eventId;
            const errMsg = errorByEvent[ev.eventId];
            const okMsg = successByEvent[ev.eventId];

            return (
              <Card key={ev.eventId} tone="ivory" className="border-gold/30 p-5 sm:p-8">
                <div className="flex flex-col gap-3 border-b border-linen/70 pb-5 sm:flex-row sm:items-start sm:justify-between">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-serif text-2xl text-obsidian sm:text-3xl">
                        {ev.title}
                      </h3>
                      {ev.rsvp ? (
                        <Badge
                          tone={
                            ev.rsvp.status === "attending"
                              ? "olive"
                              : ev.rsvp.status === "tentative"
                                ? "gold"
                                : "neutral"
                          }
                        >
                          {ev.rsvp.status} · {ev.rsvp.guestCount}
                        </Badge>
                      ) : (
                        <Badge tone="neutral">Awaiting Response</Badge>
                      )}
                    </div>
                    {ev.subtitle ? (
                      <p className="text-sm text-ink-muted">{ev.subtitle}</p>
                    ) : null}
                    <div className="flex flex-wrap gap-x-5 gap-y-1 pt-1 text-xs text-ink-muted">
                      <span className="inline-flex items-center gap-1.5">
                        <Calendar className="h-3.5 w-3.5 text-gold-ink" strokeWidth={1.5} />
                        {formatEventTime(ev.startsAt, invitation.primaryTimezone)}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin className="h-3.5 w-3.5 text-gold-ink" strokeWidth={1.5} />
                        {ev.venueName}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Users className="h-3.5 w-3.5 text-gold-ink" strokeWidth={1.5} />
                        Max {ev.maxSeats}
                      </span>
                    </div>
                  </div>
                </div>

                <form
                  onSubmit={(e) => handleSubmit(ev, e)}
                  className="mt-6 space-y-5"
                  aria-label={`RSVP for ${ev.title}`}
                >
                  {/* Honeypot field hidden from human visitors */}
                  <input
                    type="text"
                    name="website"
                    tabIndex={-1}
                    autoComplete="off"
                    className="hidden"
                    aria-hidden="true"
                    defaultValue=""
                  />

                  <fieldset disabled={!canEdit || isSaving} className="space-y-5 disabled:opacity-70">
                    <div>
                      <p className="mb-2 text-xs font-medium uppercase tracking-[0.16em] text-ink-muted">
                        Your Attendance
                      </p>
                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                        {(
                          [
                            { value: "attending", label: "Joyfully Attending" },
                            { value: "tentative", label: "Tentative" },
                            { value: "declined", label: "Unable to Attend" },
                          ] as const
                        ).map((opt) => (
                          <button
                            key={opt.value}
                            type="button"
                            onClick={() =>
                              updateDraft(ev.eventId, {
                                status: opt.value,
                                guestCount:
                                  opt.value === "declined"
                                    ? 0
                                    : Math.max(1, draft.guestCount),
                              })
                            }
                            aria-pressed={draft.status === opt.value}
                            className={`min-h-11 rounded-[var(--radius-editorial)] border px-3 text-xs font-medium uppercase tracking-[0.14em] transition-colors cursor-pointer ${
                              draft.status === opt.value
                                ? "border-olive bg-olive text-ivory"
                                : "border-linen bg-ivory-soft text-obsidian hover:border-gold-ink"
                            }`}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    {draft.status !== "declined" ? (
                      <div className="grid gap-5 sm:grid-cols-2">
                        <div>
                          <p className="mb-2 text-xs font-medium uppercase tracking-[0.16em] text-ink-muted">
                            Number of Guests (max {ev.maxSeats})
                          </p>
                          <div className="flex items-center gap-3">
                            <button
                              type="button"
                              onClick={() =>
                                updateDraft(ev.eventId, {
                                  guestCount: Math.max(
                                    draft.status === "attending" ? 1 : 0,
                                    draft.guestCount - 1,
                                  ),
                                })
                              }
                              aria-label="Decrease guest count"
                              className="inline-flex h-11 w-11 items-center justify-center rounded-[var(--radius-editorial)] border border-linen bg-ivory text-obsidian hover:border-gold-ink cursor-pointer"
                            >
                              <Minus className="h-4 w-4" strokeWidth={1.5} />
                            </button>
                            <span
                              className="min-w-10 text-center font-serif text-2xl text-obsidian"
                              aria-live="polite"
                            >
                              {draft.guestCount}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                updateDraft(ev.eventId, {
                                  guestCount: Math.min(ev.maxSeats, draft.guestCount + 1),
                                })
                              }
                              aria-label="Increase guest count"
                              className="inline-flex h-11 w-11 items-center justify-center rounded-[var(--radius-editorial)] border border-linen bg-ivory text-obsidian hover:border-gold-ink cursor-pointer"
                            >
                              <Plus className="h-4 w-4" strokeWidth={1.5} />
                            </button>
                          </div>
                        </div>

                        <Input
                          id={`attendees-${ev.eventId}`}
                          label="Attendee names (comma-separated)"
                          value={draft.attendeeNamesText}
                          onChange={(e) =>
                            updateDraft(ev.eventId, { attendeeNamesText: e.target.value })
                          }
                          placeholder="e.g. Name One, Name Two"
                          maxLength={400}
                        />
                      </div>
                    ) : null}

                    {draft.status !== "declined" ? (
                      <div className="grid gap-5 sm:grid-cols-2">
                        <Input
                          id={`dietary-${ev.eventId}`}
                          label="Dietary notes (optional)"
                          value={draft.dietaryNotes}
                          onChange={(e) =>
                            updateDraft(ev.eventId, { dietaryNotes: e.target.value })
                          }
                          placeholder="e.g. Vegetarian preference or allergy"
                          maxLength={500}
                        />
                        <Input
                          id={`travel-${ev.eventId}`}
                          label="Arrival / travel notes (optional)"
                          value={draft.travelNotes}
                          onChange={(e) =>
                            updateDraft(ev.eventId, { travelNotes: e.target.value })
                          }
                          placeholder="e.g. Arriving morning of ceremony"
                          maxLength={500}
                        />
                      </div>
                    ) : null}

                    {draft.status !== "declined" ? (
                      <label className="flex min-h-11 items-center gap-3 text-sm text-obsidian cursor-pointer">
                        <input
                          type="checkbox"
                          checked={draft.needsAccommodation}
                          onChange={(e) =>
                            updateDraft(ev.eventId, {
                              needsAccommodation: e.target.checked,
                            })
                          }
                          className="h-4 w-4 accent-olive"
                        />
                        <span>We may need accommodation guidance near Nambiyakulam / Mannar.</span>
                      </label>
                    ) : null}

                    <div className="flex flex-col gap-2">
                      <label
                        htmlFor={`message-${ev.eventId}`}
                        className="text-xs font-medium uppercase tracking-[0.16em] text-ink-muted"
                      >
                        Private note for the family (optional)
                      </label>
                      <textarea
                        id={`message-${ev.eventId}`}
                        rows={3}
                        value={draft.message}
                        onChange={(e) =>
                          updateDraft(ev.eventId, { message: e.target.value })
                        }
                        maxLength={1000}
                        placeholder="Share a warm note or logistical question…"
                        className="w-full rounded-[var(--radius-editorial)] border border-linen bg-ivory px-3.5 py-2.5 text-sm text-obsidian placeholder:text-ink-muted/70 hover:border-gold-ink/60 focus-visible:border-gold-ink"
                      />
                    </div>
                  </fieldset>

                  {errMsg ? (
                    <p role="alert" className="rounded-[var(--radius-editorial)] border border-danger/30 bg-danger-bg px-4 py-3 text-sm text-danger">
                      {errMsg}
                    </p>
                  ) : null}

                  {okMsg ? (
                    <p
                      role="status"
                      aria-live="polite"
                      className="flex items-center gap-2 rounded-[var(--radius-editorial)] border border-olive/30 bg-olive-mist px-4 py-3 text-sm text-olive-deep"
                    >
                      <CheckCircle2 className="h-4 w-4 shrink-0" strokeWidth={1.6} />
                      <span>{okMsg}</span>
                    </p>
                  ) : null}

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                    {ev.rsvp ? (
                      <p className="text-xs text-ink-muted">
                        Last updated{" "}
                        {formatEventTime(ev.rsvp.updatedAt, invitation.primaryTimezone)}
                      </p>
                    ) : (
                      <span />
                    )}
                    <Button
                      type="submit"
                      variant="primary"
                      isLoading={isSaving}
                      disabled={!canEdit}
                    >
                      {ev.rsvp ? "Update RSVP" : "Confirm RSVP"}
                    </Button>
                  </div>
                </form>
              </Card>
            );
          })}
        </div>
      </div>
    </section>
  );
}
