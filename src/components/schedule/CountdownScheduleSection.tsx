"use client";

import { useMemo, useRef, useState, useSyncExternalStore } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { CalendarPlus, Clock, Globe, MapPin } from "lucide-react";
import { KeralaArchDivider } from "@/components/motifs/KeralaArchDivider";
import { useInvitationExperience } from "@/components/providers/InvitationExperienceProvider";
import { EventScopeSwitcher } from "@/components/schedule/EventScopeSwitcher";
import { Badge, Button, Card, SectionHeading } from "@/components/ui";
import { weddingConfig } from "@/config/wedding.placeholders";
import { buildIcsContent } from "@/lib/calendar/ics";
import {
  DEFAULT_WEDDING_TIMEZONE,
  getCountdownParts,
} from "@/lib/utils/dates";
import { cn } from "@/lib/utils/cn";
import type { InviteEventScope } from "@/types/domain";

gsap.registerPlugin(useGSAP);

function subscribeSecondTick(callback: () => void) {
  const id = window.setInterval(() => {
    if (document.visibilityState === "visible") callback();
  }, 1000);
  const onVis = () => {
    if (document.visibilityState === "visible") callback();
  };
  document.addEventListener("visibilitychange", onVis);
  return () => {
    window.clearInterval(id);
    document.removeEventListener("visibilitychange", onVis);
  };
}

function getRoundedNowMs(): number {
  return Math.floor(Date.now() / 1000) * 1000;
}

/**
 * Live Countdown & Syro-Malabar Ceremony Schedule anchored to the real dates:
 * Engagement — Saturday, 16 January 2027 (Mannar)
 * Wedding    — Saturday, 23 January 2027 (Nambiyakulam)
 *
 * When `eventScope` is `"both"`, renders a clean Engagement | Wedding tab
 * selector synced with the map section. When scoped to a single event, shows
 * strictly that ceremony's countdown and schedule.
 */
export function CountdownScheduleSection({
  eventScope = "both",
}: {
  eventScope?: InviteEventScope;
}) {
  const { reducedMotion, activeCeremonyTab, setActiveCeremonyTab } =
    useInvitationExperience();
  const nowMs = useSyncExternalStore(
    subscribeSecondTick,
    getRoundedNowMs,
    () => null,
  );
  const [useLocalTz, setUseLocalTz] = useState(false);
  const [weddingSubSlug, setWeddingSubSlug] = useState<"holy-matrimony" | "reception">(
    "holy-matrimony",
  );
  const [calendarNote, setCalendarNote] = useState<string | null>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  const effectiveTab: "engagement" | "wedding" =
    eventScope === "both" ? activeCeremonyTab : eventScope;

  const visibleSlots = useMemo(() => {
    if (effectiveTab === "engagement") {
      return weddingConfig.ceremonySlots.filter((s) => s.eventType === "betrothal");
    }
    return weddingConfig.ceremonySlots.filter((s) => s.eventType !== "betrothal");
  }, [effectiveTab]);

  const activeCeremony = useMemo(() => {
    if (effectiveTab === "engagement") return visibleSlots[0]!;
    return visibleSlots.find((s) => s.slug === weddingSubSlug) ?? visibleSlots[0]!;
  }, [effectiveTab, visibleSlots, weddingSubSlug]);

  const primaryCountdownSlot = useMemo(() => {
    if (effectiveTab === "engagement") {
      return weddingConfig.ceremonySlots.find((s) => s.eventType === "betrothal")!;
    }
    return weddingConfig.ceremonySlots.find((s) => s.eventType === "holy_matrimony")!;
  }, [effectiveTab]);

  const targetIso = primaryCountdownSlot.startsAtIso;

  const countdown = useMemo(() => {
    if (!targetIso || nowMs === null) return null;
    return getCountdownParts(targetIso, nowMs);
  }, [targetIso, nowMs]);

  const activeTimeZone = useMemo(() => {
    if (!useLocalTz) return DEFAULT_WEDDING_TIMEZONE;
    try {
      return Intl.DateTimeFormat().resolvedOptions().timeZone || DEFAULT_WEDDING_TIMEZONE;
    } catch {
      return DEFAULT_WEDDING_TIMEZONE;
    }
  }, [useLocalTz]);

  useGSAP(
    () => {
      if (reducedMotion || !panelRef.current) return;
      gsap.fromTo(
        panelRef.current,
        { y: 10, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.4, ease: "power2.out", clearProps: "transform,opacity" },
      );
    },
    { dependencies: [activeCeremony.slug, effectiveTab, reducedMotion] },
  );

  const handleDownloadIcs = () => {
    if (!activeCeremony.startsAtIso) return;
    const endIso = new Date(
      new Date(activeCeremony.startsAtIso).getTime() + 2 * 60 * 60 * 1000,
    ).toISOString();
    const ics = buildIcsContent({
      uid: `${activeCeremony.slug}-2027@a-story-called-forever`,
      title: `${activeCeremony.title} — ${weddingConfig.couple.groomDisplayName.value} & ${weddingConfig.couple.brideDisplayName.value}`,
      description: `${activeCeremony.etiquetteNote} (Exact start time to be confirmed.)`,
      location: activeCeremony.venueLabel,
      startsAtIso: activeCeremony.startsAtIso,
      endsAtIso: endIso,
    });

    const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${activeCeremony.slug}-joseph-christymol.ics`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    setCalendarNote(`Saved calendar reminder for ${activeCeremony.title}.`);
  };

  const digits = [
    { label: "Days", value: countdown ? String(countdown.days).padStart(2, "0") : "--" },
    { label: "Hours", value: countdown ? String(countdown.hours).padStart(2, "0") : "--" },
    { label: "Minutes", value: countdown ? String(countdown.minutes).padStart(2, "0") : "--" },
    { label: "Seconds", value: countdown ? String(countdown.seconds).padStart(2, "0") : "--" },
  ];

  const countdownHeading =
    effectiveTab === "engagement"
      ? "Counting down to the betrothal"
      : "Counting down to the covenant";

  const countdownEyebrow =
    effectiveTab === "engagement"
      ? "Engagement · St. Mary's Mount Church, Mannar"
      : "Wedding · St. Thomas Mount Church, Nambiyakulam";

  return (
    <section id="schedule" aria-labelledby="schedule-heading" className="scroll-mt-0 snap-start">
      {/* Dark Cinematic Real Countdown Band */}
      <div className="dark-cinema-grain px-5 py-16 text-ivory sm:px-8 sm:py-22">
        <div className="mx-auto flex max-w-5xl flex-col items-center text-center">
          <KeralaArchDivider className="mb-6 text-gold-soft" />

          {eventScope === "both" ? (
            <EventScopeSwitcher
              value={effectiveTab}
              onChange={setActiveCeremonyTab}
              tone="dark"
              className="mb-7"
            />
          ) : null}

          <div className="mb-3 flex flex-wrap items-center justify-center gap-2">
            <Badge tone="dark">
              {effectiveTab === "engagement" ? "16 January 2027" : "23 January 2027"}
            </Badge>
          </div>
          <p className="editorial-eyebrow text-gold-soft">{countdownEyebrow}</p>
          <h2
            id="schedule-heading"
            className="mt-3 font-serif text-[clamp(2.1rem,5vw,3.5rem)] leading-[1.08] text-ivory"
          >
            {countdownHeading}
          </h2>

          <div
            className="mt-10 grid w-full max-w-2xl grid-cols-4 divide-x divide-gold-soft/20 border-y border-gold-soft/25 py-6 sm:py-8"
            aria-live="off"
            aria-label={`${effectiveTab} countdown timer`}
          >
            {digits.map((unit) => (
              <div key={unit.label} className="flex flex-col items-center gap-1.5 px-1 sm:px-4">
                <span className="font-serif text-[clamp(2rem,8vw,4rem)] leading-none tabular-nums text-gold-soft">
                  {unit.value}
                </span>
                <span className="text-[0.6rem] uppercase tracking-[0.18em] text-ivory/65 sm:text-[0.7rem]">
                  {unit.label}
                </span>
              </div>
            ))}
          </div>

          <p className="mt-5 flex items-center justify-center gap-2 text-xs text-ivory/85">
            <Clock className="h-3.5 w-3.5 text-gold-soft" strokeWidth={1.5} aria-hidden="true" />
            <span>
              {primaryCountdownSlot.dateLabel} · {primaryCountdownSlot.timeLabel}
            </span>
          </p>

          <p className="mt-2 font-serif text-xs italic text-gold-soft/80">
            “{weddingConfig.verses.schedule.text}” — {weddingConfig.verses.schedule.reference}
          </p>

          <div className="mt-7 flex w-full max-w-2xl flex-col items-center justify-center gap-3 sm:flex-row sm:flex-wrap">
            <button
              id="toggle-countdown-timezone"
              type="button"
              onClick={() => setUseLocalTz((prev) => !prev)}
              className="inline-flex min-h-11 items-center gap-2 rounded-[var(--radius-editorial)] border border-gold-soft/35 bg-obsidian-soft/70 px-4 text-[0.68rem] uppercase tracking-[0.16em] text-ivory transition-colors hover:border-gold-soft cursor-pointer"
            >
              <Globe className="h-3.5 w-3.5 text-gold-soft" strokeWidth={1.5} aria-hidden="true" />
              {useLocalTz ? `Local (${activeTimeZone})` : "IST (Asia/Kolkata)"}
            </button>

            <Button
              id="download-event-ics"
              variant="dark"
              size="sm"
              onClick={handleDownloadIcs}
            >
              <CalendarPlus className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
              Save date (.ics)
            </Button>
          </div>

          {calendarNote ? (
            <p className="mt-3 text-xs text-gold-soft" aria-live="polite">
              {calendarNote}
            </p>
          ) : null}
        </div>
      </div>

      {/* Syro-Malabar Ceremony Details Band */}
      <div className="scroll-mt-0 snap-start border-b border-linen/60 bg-beige/45 px-5 py-16 sm:px-8 sm:py-22">
        <div className="mx-auto max-w-5xl">
          <SectionHeading
            eyebrow="Order of Celebration"
            title={
              effectiveTab === "engagement"
                ? "Engagement ceremony"
                : "Wedding day schedule"
            }
            description={
              effectiveTab === "engagement"
                ? "Saturday, 16 January 2027 at St. Mary's Mount Church · Mannar."
                : "Saturday, 23 January 2027 at St. Thomas Mount Church & Parish Hall · Nambiyakulam."
            }
          />

          {visibleSlots.length > 1 ? (
            <div
              role="tablist"
              aria-label="Wedding day ceremonies"
              className="mx-auto mt-10 grid max-w-xl gap-2 sm:grid-cols-2"
            >
              {visibleSlots.map((slot, index) => {
                const active = slot.slug === activeCeremony.slug;
                const handleTabKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
                  let targetIndex = -1;
                  if (e.key === "ArrowRight") targetIndex = (index + 1) % visibleSlots.length;
                  if (e.key === "ArrowLeft")
                    targetIndex = (index - 1 + visibleSlots.length) % visibleSlots.length;
                  if (targetIndex >= 0 && visibleSlots[targetIndex]) {
                    e.preventDefault();
                    const nextSlot = visibleSlots[targetIndex]!;
                    setWeddingSubSlug(nextSlot.slug as "holy-matrimony" | "reception");
                    document.getElementById(`tab-${nextSlot.slug}`)?.focus();
                  }
                };
                return (
                  <button
                    key={slot.slug}
                    id={`tab-${slot.slug}`}
                    type="button"
                    role="tab"
                    tabIndex={active ? 0 : -1}
                    aria-selected={active}
                    aria-controls={`panel-${slot.slug}`}
                    onClick={() =>
                      setWeddingSubSlug(slot.slug as "holy-matrimony" | "reception")
                    }
                    onKeyDown={handleTabKeyDown}
                    className={cn(
                      "flex min-h-14 flex-col items-center justify-center rounded-[var(--radius-editorial)] border px-4 py-3 text-center transition-colors cursor-pointer",
                      active
                        ? "border-olive bg-olive text-ivory"
                        : "border-linen/80 bg-ivory/85 text-obsidian hover:border-gold-ink",
                    )}
                  >
                    <span className="font-serif text-lg leading-tight">
                      {slot.title.split(" (")[0]}
                    </span>
                    {slot.malayalamSubtitle ? (
                      <span
                        className={cn(
                          "mt-0.5 text-xs",
                          active ? "text-ivory/85" : "text-gold-ink",
                        )}
                        style={{ fontFamily: "var(--font-malayalam)" }}
                      >
                        {slot.malayalamSubtitle}
                      </span>
                    ) : null}
                  </button>
                );
              })}
            </div>
          ) : null}

          <div
            ref={panelRef}
            id={`panel-${activeCeremony.slug}`}
            role="tabpanel"
            className="mt-6"
          >
            <Card tone="ivory" className="parchment-card p-7 sm:p-10">
              <div className="flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
                <div className="max-w-xl space-y-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge tone="olive">{activeCeremony.dateLabel}</Badge>
                    <span className="text-[0.68rem] uppercase tracking-[0.18em] text-ink-muted">
                      {activeCeremony.eventType.replace("_", " ")}
                    </span>
                  </div>
                  <h3 className="font-serif text-3xl leading-tight text-obsidian sm:text-4xl">
                    {activeCeremony.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-ink-muted sm:text-[0.95rem]">
                    {activeCeremony.etiquetteNote}
                  </p>
                </div>

                <dl className="grid gap-4 border-t border-linen/60 pt-5 text-sm md:min-w-64 md:border-l md:border-t-0 md:pl-8 md:pt-0">
                  <div>
                    <dt className="flex items-center gap-1.5 text-[0.68rem] font-medium uppercase tracking-[0.18em] text-gold-ink">
                      <MapPin className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                      Venue
                    </dt>
                    <dd className="mt-1 text-obsidian">{activeCeremony.venueLabel}</dd>
                  </div>
                  <div>
                    <dt className="text-[0.68rem] font-medium uppercase tracking-[0.18em] text-gold-ink">
                      Time ({weddingConfig.primaryTimezone})
                    </dt>
                    <dd className="mt-1 text-ink-muted">
                      {activeCeremony.timeLabel ?? "To be confirmed"}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[0.68rem] font-medium uppercase tracking-[0.18em] text-gold-ink">
                      Attire guidance
                    </dt>
                    <dd className="mt-1 text-ink-muted">{activeCeremony.dressCodeNote}</dd>
                  </div>
                </dl>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </section>
  );
}
