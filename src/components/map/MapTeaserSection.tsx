"use client";

import Link from "next/link";
import { ArrowRight, Compass } from "lucide-react";
import { useInvitationExperience } from "@/components/providers/InvitationExperienceProvider";
import { EventScopeSwitcher } from "@/components/schedule/EventScopeSwitcher";
import { buttonClasses } from "@/components/ui";
import { weddingConfig } from "@/config/wedding.placeholders";
import type { InviteEventScope } from "@/types/domain";

/**
 * Editorial map teaser rendering strictly ONE map at a time:
 * - Admin / URL scope "wedding"    -> Wedding · Nambiyakulam only
 * - Admin / URL scope "engagement" -> Engagement · Mannar only
 * - Scope "both"                   -> Shows the EventScopeSwitcher synced with the
 *                                     Countdown & Schedule tabs and renders only the
 *                                     currently selected ceremony map.
 */
export function MapTeaserSection({
  eventScope = "both",
}: {
  eventScope?: InviteEventScope;
}) {
  const { activeCeremonyTab, setActiveCeremonyTab } = useInvitationExperience();

  const effectiveTab: "engagement" | "wedding" =
    eventScope === "both" ? activeCeremonyTab : eventScope;
  const isEngagement = effectiveTab === "engagement";

  const mapHref =
    eventScope === "wedding"
      ? "/map?event=wedding&scope=wedding"
      : eventScope === "engagement"
        ? "/map?event=engagement&scope=engagement"
        : `/map?event=${effectiveTab}`;

  return (
    <section
      id="map-preview"
      aria-labelledby="map-preview-heading"
      className="paper-grain border-b border-linen/50 px-5 py-16 sm:px-8 sm:py-22"
    >
      <div className="mx-auto max-w-6xl space-y-8">
        <div className="flex flex-col items-center text-center">
          {eventScope === "both" ? (
            <EventScopeSwitcher
              value={effectiveTab}
              onChange={setActiveCeremonyTab}
              tone="light"
              idPrefix="map-scope-tab"
              className="mb-7"
            />
          ) : null}

          <h2 id="map-preview-heading" className="editorial-eyebrow text-gold-ink">
            {isEngagement ? "Mannar · Poozhikol, Kerala" : "Nambiyakulam · Kerala"}
          </h2>
          <p className="mt-2 font-serif text-xs italic text-gold-ink sm:text-sm">
            “{weddingConfig.verses.map.text}” — {weddingConfig.verses.map.reference}
          </p>
        </div>

        <div className="mx-auto max-w-3xl">
          {isEngagement ? (
            <Link
              id="cta-open-engagement-map"
              href={mapHref}
              aria-label="Open interactive Engagement map for Mannar"
              className="group block overflow-hidden rounded-[var(--radius-card)] border border-gold/55 bg-[#e6efe0] p-2 shadow-[var(--shadow-paper)] transition-transform duration-300 hover:-translate-y-0.5"
            >
              <div className="overflow-hidden rounded-[3px] border border-gold/25">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/mannar-map-preview.svg"
                  alt="Illustrated Engagement map of Mannar showing St. Mary's Mount Church, Chakkalayil, and Mannar Junction"
                  width={1000}
                  height={640}
                  loading="lazy"
                  decoding="async"
                  className="aspect-[1000/640] w-full object-cover"
                />
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 px-1.5 pb-1 pt-2.5">
                <span className="text-[0.65rem] font-semibold uppercase tracking-[0.15em] text-obsidian">
                  Engagement · Mannar
                </span>
                <span className="shrink-0 rounded-full bg-rose-700 px-3 py-1 text-[0.62rem] font-medium uppercase tracking-[0.14em] text-ivory transition-colors group-hover:bg-obsidian">
                  Drive route →
                </span>
              </div>
            </Link>
          ) : (
            <Link
              id="cta-open-wedding-map"
              href={mapHref}
              aria-label="Open interactive Wedding map for Nambiyakulam"
              className="group block overflow-hidden rounded-[var(--radius-card)] border border-gold/55 bg-[#e6efe0] p-2 shadow-[var(--shadow-paper)] transition-transform duration-300 hover:-translate-y-0.5"
            >
              <div className="overflow-hidden rounded-[3px] border border-gold/25">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/kothanalloor-map-preview.svg"
                  alt="Illustrated Wedding map of Nambiyakulam showing St. Thomas Mount Church, Parish Hall, Mukalel, and Nambiyakulam Junction"
                  width={1000}
                  height={640}
                  loading="lazy"
                  decoding="async"
                  className="aspect-[1000/640] w-full object-cover"
                />
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 px-1.5 pb-1 pt-2.5">
                <span className="text-[0.65rem] font-semibold uppercase tracking-[0.15em] text-obsidian">
                  Wedding · Nambiyakulam
                </span>
                <span className="shrink-0 rounded-full bg-olive px-3 py-1 text-[0.62rem] font-medium uppercase tracking-[0.14em] text-ivory transition-colors group-hover:bg-obsidian">
                  Drive route →
                </span>
              </div>
            </Link>
          )}
        </div>

        <div className="flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link
            id="cta-open-interactive-map"
            href={mapHref}
            className={buttonClasses({ variant: "primary", size: "lg", className: "w-full sm:w-auto" })}
          >
            <Compass className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
            Open interactive map
            <ArrowRight className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
