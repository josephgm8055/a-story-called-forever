"use client";

import { useMemo, useRef, useState, useSyncExternalStore } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { CalendarPlus, Clock, Globe, MapPin, Sparkles } from "lucide-react";
import { KeralaArchDivider } from "@/components/motifs/KeralaArchDivider";
import { useInvitationExperience } from "@/components/providers/InvitationExperienceProvider";
import { Badge, Button, Card, SectionHeading } from "@/components/ui";
import { weddingConfig } from "@/config/wedding.placeholders";
import { buildIcsContent } from "@/lib/calendar/ics";
import {
  DEFAULT_WEDDING_TIMEZONE,
  formatEventDateTime,
  getCountdownParts,
} from "@/lib/utils/dates";
import { cn } from "@/lib/utils/cn";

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
 * Editorial Countdown & Syro-Malabar Ceremony Schedule preview.
 * Uses a clearly labelled 90-day client preview date whenever no confirmed
 * wedding date is configured — never masquerading as a real event date.
 */
export function CountdownScheduleSection() {
  const { reducedMotion } = useInvitationExperience();
  const nowMs = useSyncExternalStore(
    subscribeSecondTick,
    getRoundedNowMs,
    () => null,
  );
  const [customPreviewDate, setCustomPreviewDate] = useState<string>("");
  const [useLocalTz, setUseLocalTz] = useState(false);
  const [selectedSlug, setSelectedSlug] = useState<string>(
    weddingConfig.ceremonySlots[1]?.slug ?? "holy-matrimony",
  );
  const [calendarNote, setCalendarNote] = useState<string | null>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  const confirmedIso = weddingConfig.ceremonySlots[1]?.startsAtIso ?? null;
  const utcDayBucket = nowMs === null ? null : Math.floor(nowMs / 86_400_000);

  const targetIso = useMemo(() => {
    if (confirmedIso) return confirmedIso;
    if (customPreviewDate) {
      return `${customPreviewDate}T10:30:00+05:30`;
    }
    if (utcDayBucket === null) return null;
    // Stable rolling day baseline for preview: 90 days ahead at 10:30 AM IST (05:00 UTC)
    const base = new Date(utcDayBucket * 86_400_000);
    base.setUTCHours(5, 0, 0, 0);
    base.setUTCDate(base.getUTCDate() + 90);
    return base.toISOString();
  }, [confirmedIso, customPreviewDate, utcDayBucket]);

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

  const activeCeremony =
    weddingConfig.ceremonySlots.find((slot) => slot.slug === selectedSlug) ??
    weddingConfig.ceremonySlots[0]!;

  useGSAP(
    () => {
      if (reducedMotion || !panelRef.current) return;
      gsap.fromTo(
        panelRef.current,
        { y: 10, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.4, ease: "power2.out", clearProps: "transform,opacity" },
      );
    },
    { dependencies: [selectedSlug, reducedMotion] },
  );

  const handleDownloadPreviewIcs = () => {
    if (!targetIso) return;
    const endIso = new Date(new Date(targetIso).getTime() + 2 * 60 * 60 * 1000).toISOString();
    const ics = buildIcsContent({
      uid: `preview-${activeCeremony.slug}@a-story-called-forever.invalid`,
      title: `[Preview] ${activeCeremony.title} — ${weddingConfig.brandTitle}`,
      description:
        "Preview calendar entry created before final wedding dates are confirmed. Replace once official schedule is published.",
      location: activeCeremony.venueLabel,
      startsAtIso: targetIso,
      endsAtIso: endIso,
    });

    const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${activeCeremony.slug}-preview.ics`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    setCalendarNote(`Downloaded preview calendar invite for ${activeCeremony.title}.`);
  };

  const formattedTarget = formatEventDateTime(targetIso, activeTimeZone);

  const digits = [
    { label: "Days", value: countdown ? String(countdown.days).padStart(2, "0") : "--" },
    { label: "Hours", value: countdown ? String(countdown.hours).padStart(2, "0") : "--" },
    { label: "Minutes", value: countdown ? String(countdown.minutes).padStart(2, "0") : "--" },
    { label: "Seconds", value: countdown ? String(countdown.seconds).padStart(2, "0") : "--" },
  ];

  return (
    <section id="schedule" aria-labelledby="schedule-heading" className="scroll-mt-0 snap-start">
      {/* Dark Cinematic Countdown Band */}
      <div className="dark-cinema-grain px-5 py-16 text-ivory sm:px-8 sm:py-22">
        <div className="mx-auto flex max-w-5xl flex-col items-center text-center">
          <KeralaArchDivider className="mb-6 text-gold-soft" />
          <div className="mb-3 flex flex-wrap items-center justify-center gap-2">
            <Badge tone="dark">
              {confirmedIso ? "Live Countdown" : "Sample Preview Countdown"}
            </Badge>
          </div>
          <p className="editorial-eyebrow text-gold-soft">Until We Gather in Prayer</p>
          <h2
            id="schedule-heading"
            className="mt-3 font-serif text-[clamp(2.1rem,5vw,3.5rem)] leading-[1.08] text-ivory"
          >
            Counting down to the covenant
          </h2>

          {/* Live Digit Grid — 4 columns across Android 360px+ safely */}
          <div
            className="mt-10 grid w-full max-w-2xl grid-cols-4 divide-x divide-gold-soft/20 border-y border-gold-soft/25 py-6 sm:py-8"
            aria-live="off"
            aria-label="Wedding countdown timer"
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

          <p className="mt-5 flex items-center justify-center gap-2 text-xs text-ivory/75">
            <Clock className="h-3.5 w-3.5 text-gold-soft" strokeWidth={1.5} aria-hidden="true" />
            <span>
              {formattedTarget ?? "Calculating target time…"}
            </span>
          </p>

          {!confirmedIso ? (
            <p className="mt-2 max-w-xl text-xs leading-relaxed text-ivory/55">
              Preview only — no wedding date is finalized yet. This counter shows a sample date so
              you can experience live ticking, timezone switching, and calendar export.
            </p>
          ) : null}

          {/* Timezone & Preview Date Controls */}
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

            {!confirmedIso ? (
              <label className="inline-flex min-h-11 items-center gap-2 rounded-[var(--radius-editorial)] border border-gold-soft/25 bg-obsidian-soft/70 px-3 text-[0.68rem] uppercase tracking-[0.14em] text-ivory/80">
                <Sparkles className="h-3.5 w-3.5 text-gold-soft" strokeWidth={1.5} aria-hidden="true" />
                <span>Test date</span>
                <input
                  id="preview-target-date"
                  type="date"
                  value={customPreviewDate}
                  onChange={(e) => setCustomPreviewDate(e.target.value)}
                  className="min-h-10 bg-transparent text-base text-ivory [color-scheme:dark] focus-visible:outline-none sm:text-xs"
                  aria-label="Test preview countdown date"
                />
              </label>
            ) : null}

            <Button
              id="download-preview-ics"
              variant="dark"
              size="sm"
              onClick={handleDownloadPreviewIcs}
            >
              <CalendarPlus className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
              Add preview (.ics)
            </Button>
          </div>

          {calendarNote ? (
            <p className="mt-3 text-xs text-gold-soft" aria-live="polite">
              {calendarNote}
            </p>
          ) : null}
        </div>
      </div>

      {/* Syro-Malabar Ceremony Tabs & Detail Panel */}
      <div className="scroll-mt-0 snap-start border-b border-linen/60 bg-beige/45 px-5 py-16 sm:px-8 sm:py-22">
        <div className="mx-auto max-w-5xl">
          <SectionHeading
            eyebrow="Order of Celebration"
            title="Ceremony schedule"
            description="Select a liturgical moment to inspect its planned role, dress-code placeholder, and etiquette notes."
          />

          {/* Accessible Tab Strip with Keyboard Arrow Support */}
          <div
            role="tablist"
            aria-label="Wedding ceremonies"
            className="mt-10 grid gap-2 sm:grid-cols-3"
          >
            {weddingConfig.ceremonySlots.map((slot, index) => {
              const active = slot.slug === selectedSlug;
              const slots = weddingConfig.ceremonySlots;
              const handleTabKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
                let targetIndex = -1;
                if (e.key === "ArrowRight") targetIndex = (index + 1) % slots.length;
                if (e.key === "ArrowLeft") targetIndex = (index - 1 + slots.length) % slots.length;
                if (e.key === "Home") targetIndex = 0;
                if (e.key === "End") targetIndex = slots.length - 1;
                if (targetIndex >= 0 && slots[targetIndex]) {
                  e.preventDefault();
                  const nextSlot = slots[targetIndex]!;
                  setSelectedSlug(nextSlot.slug);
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
                  onClick={() => setSelectedSlug(slot.slug)}
                  onKeyDown={handleTabKeyDown}
                  className={cn(
                    "flex min-h-14 flex-col items-center justify-center rounded-[var(--radius-editorial)] border px-4 py-3 text-center transition-colors cursor-pointer",
                    active
                      ? "border-olive bg-olive text-ivory"
                      : "border-linen/80 bg-ivory/85 text-obsidian hover:border-gold-ink",
                  )}
                >
                  <span className="font-serif text-lg leading-tight">{slot.title.split(" (")[0]}</span>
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

          {/* Active Ceremony Panel */}
          <div
            ref={panelRef}
            id={`panel-${activeCeremony.slug}`}
            role="tabpanel"
            aria-labelledby={`tab-${activeCeremony.slug}`}
            className="mt-6"
          >
            <Card tone="ivory" className="parchment-card p-7 sm:p-10">
              <div className="flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
                <div className="max-w-xl space-y-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge tone="gold">Placeholder Slot</Badge>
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
                    <dd className="mt-1 text-ink-muted">To be confirmed</dd>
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
