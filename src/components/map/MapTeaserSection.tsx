"use client";

import Link from "next/link";
import { ArrowRight, Compass, Heart, Route } from "lucide-react";
import { useInvitationExperience } from "@/components/providers/InvitationExperienceProvider";
import { SectionHeading, buttonClasses } from "@/components/ui";
import { KOTHANALLOOR_MAP_META } from "@/config/kothanalloor-map-data";
import { MANNAR_MAP_META } from "@/config/mannar-map-data";
import { weddingConfig } from "@/config/wedding.placeholders";
import type { InviteEventScope } from "@/types/domain";

/**
 * Editorial map teaser showcasing strictly the guest's invited ceremony map(s):
 * - wedding scope    -> Wedding · Nambiyakulam only (Groom's Home → Church)
 * - engagement scope -> Engagement · Mannar only (Bride's Home → Church)
 * - both scope       -> both maps, highlighting the active tab selection
 */
export function MapTeaserSection({
  eventScope = "both",
}: {
  eventScope?: InviteEventScope;
}) {
  const { activeCeremonyTab } = useInvitationExperience();

  const showWedding = eventScope === "wedding" || eventScope === "both";
  const showEngagement = eventScope === "engagement" || eventScope === "both";
  const mapHref =
    eventScope === "wedding"
      ? "/map?event=wedding&scope=wedding"
      : eventScope === "engagement"
        ? "/map?event=engagement&scope=engagement"
        : `/map?event=${activeCeremonyTab}`;

  return (
    <section
      id="map-preview"
      aria-labelledby="map-preview-heading"
      className="paper-grain scroll-mt-0 snap-start border-b border-linen/50 px-5 py-16 sm:px-8 sm:py-22"
    >
      <div className="mx-auto max-w-6xl space-y-10">
        <div className="flex flex-col items-center text-center">
          <SectionHeading
            id="map-preview-heading"
            eyebrow={
              eventScope === "engagement"
                ? "Mannar · Poozhikol, Kerala"
                : eventScope === "wedding"
                  ? "Nambiyakulam · Kerala"
                  : "Mannar & Nambiyakulam · Kerala"
            }
            title={
              eventScope === "engagement"
                ? "Bride's Home to St. Mary's Mount"
                : eventScope === "wedding"
                  ? "Groom's Home to St. Thomas Mount"
                  : "Directions from home to parish"
            }
            description={
              eventScope === "both"
                ? "True-scale illustrated maps built from real roads — follow the animated wedding car from Bride's Home to St. Mary's Mount (Mannar) and from Groom's Home to St. Thomas Mount (Nambiyakulam)."
                : "True-scale illustrated map built from real roads — follow the animated wedding car straight from home to church, with one-tap Google Maps, Apple Maps, and Waze directions."
            }
          />
          <p className="mt-3 font-serif text-xs italic text-gold-ink sm:text-sm">
            “{weddingConfig.verses.map.text}” — {weddingConfig.verses.map.reference}
          </p>

          <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5 text-xs">
            {showWedding ? (
              <span className="inline-flex items-center gap-2 rounded-full border border-emerald-700/25 bg-emerald-50/80 px-3.5 py-1.5 text-emerald-900">
                <Route className="h-3.5 w-3.5 shrink-0" strokeWidth={1.6} aria-hidden="true" />
                <span>
                  Wedding: Groom&apos;s&nbsp;Home → Church{" "}
                  {KOTHANALLOOR_MAP_META.groomHomeToChurchRoadMeters}&nbsp;m
                </span>
              </span>
            ) : null}
            {showEngagement ? (
              <span className="inline-flex items-center gap-2 rounded-full border border-rose-700/25 bg-rose-50/80 px-3.5 py-1.5 text-rose-900">
                <Heart className="h-3.5 w-3.5 shrink-0" strokeWidth={1.6} aria-hidden="true" />
                <span>
                  Engagement: Bride&apos;s&nbsp;Home → Church{" "}
                  {MANNAR_MAP_META.brideHomeToChurchRoadMeters}&nbsp;m
                </span>
              </span>
            ) : null}
          </div>
        </div>

        <div
          className={
            showWedding && showEngagement
              ? "grid gap-6 lg:grid-cols-2"
              : "mx-auto max-w-3xl"
          }
        >
          {showEngagement ? (
            <Link
              id="cta-open-engagement-map"
              href={eventScope === "engagement" ? "/map?event=engagement&scope=engagement" : "/map?event=engagement"}
              aria-label="Open interactive Engagement map for Mannar"
              className="group block overflow-hidden rounded-[var(--radius-card)] border border-gold/55 bg-[#e6efe0] p-2 shadow-[var(--shadow-paper)] transition-transform duration-300 hover:-translate-y-0.5"
            >
              <div className="overflow-hidden rounded-[3px] border border-gold/25">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/mannar-map-preview.svg"
                  alt="True-scale illustrated Engagement map of Mannar showing Bride's Home driving route to St. Mary's Mount Church and Mannar Junction"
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
          ) : null}

          {showWedding ? (
            <Link
              id="cta-open-wedding-map"
              href={eventScope === "wedding" ? "/map?event=wedding&scope=wedding" : "/map?event=wedding"}
              aria-label="Open interactive Wedding map for Nambiyakulam"
              className="group block overflow-hidden rounded-[var(--radius-card)] border border-gold/55 bg-[#e6efe0] p-2 shadow-[var(--shadow-paper)] transition-transform duration-300 hover:-translate-y-0.5"
            >
              <div className="overflow-hidden rounded-[3px] border border-gold/25">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/kothanalloor-map-preview.svg"
                  alt="True-scale illustrated Wedding map of Nambiyakulam showing Groom's Home driving route to St. Thomas Mount Church, Parish Hall, and Nambiyakulam Junction"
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
          ) : null}
        </div>

        <div className="flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link
            id="cta-open-interactive-map"
            href={mapHref}
            className={buttonClasses({ variant: "primary", size: "lg", className: "w-full sm:w-auto" })}
          >
            <Compass className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
            {eventScope === "both" ? "Open interactive maps" : "Open interactive map"}
            <ArrowRight className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
