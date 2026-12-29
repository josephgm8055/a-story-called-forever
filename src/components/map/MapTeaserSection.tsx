import Link from "next/link";
import { ArrowRight, Compass, Heart, Route } from "lucide-react";
import { SectionHeading, buttonClasses } from "@/components/ui";
import { KOTHANALLOOR_MAP_META } from "@/config/kothanalloor-map-data";
import { MANNAR_MAP_META } from "@/config/mannar-map-data";

/**
 * Editorial preview band showcasing BOTH vibrant true-scale maps:
 * Wedding (Kothanalloor + Groom's Home) and Engagement (Mannar + Bride's Home).
 * Uses standalone lazy-loaded static SVGs so `/` HTML stays light on Android networks.
 */
export function MapTeaserSection() {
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
            eyebrow="Kothanalloor & Mannar · Kerala"
            title="Two parishes, two family homes"
            description="Vibrant, true-scale illustrated maps built from real OpenStreetMap roads and OSRM routes — complete with an animated wedding car guiding guests to every ceremony and family home."
          />
          <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5 text-xs">
            <span className="inline-flex items-center gap-2 rounded-full border border-emerald-700/25 bg-emerald-50/80 px-3.5 py-1.5 text-emerald-900">
              <Route className="h-3.5 w-3.5 shrink-0" strokeWidth={1.6} aria-hidden="true" />
              <span>
                Wedding: Church {KOTHANALLOOR_MAP_META.junctionToChurchRoadMeters}&nbsp;m ·
                Groom&apos;s&nbsp;Home {KOTHANALLOOR_MAP_META.junctionToGroomHomeRoadMeters}&nbsp;m
              </span>
            </span>
            <span className="inline-flex items-center gap-2 rounded-full border border-rose-700/25 bg-rose-50/80 px-3.5 py-1.5 text-rose-900">
              <Heart className="h-3.5 w-3.5 shrink-0" strokeWidth={1.6} aria-hidden="true" />
              <span>
                Engagement: Church {MANNAR_MAP_META.junctionToChurchRoadMeters}&nbsp;m ·
                Bride&apos;s&nbsp;Home {MANNAR_MAP_META.junctionToBrideHomeRoadMeters}&nbsp;m
              </span>
            </span>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          {/* Wedding Map Preview Card */}
          <Link
            id="cta-open-wedding-map"
            href="/map?event=wedding"
            aria-label="Open interactive Wedding map for Kothanalloor"
            className="group block overflow-hidden rounded-[var(--radius-card)] border border-gold/55 bg-[#e6efe0] p-2 shadow-[var(--shadow-paper)] transition-transform duration-300 hover:-translate-y-0.5"
          >
            <div className="overflow-hidden rounded-[3px] border border-gold/25">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/kothanalloor-map-preview.svg"
                alt="Vibrant true-scale illustrated Wedding map of Kothanalloor showing St. Thomas Mount Church, Parish Hall, Nambiyakulam Junction, and Groom's Home"
                width={1000}
                height={640}
                loading="lazy"
                decoding="async"
                className="aspect-[1000/640] w-full object-cover"
              />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 px-1.5 pb-1 pt-2.5">
              <span className="text-[0.65rem] font-semibold uppercase tracking-[0.15em] text-obsidian">
                Wedding · Kothanalloor
              </span>
              <span className="shrink-0 rounded-full bg-olive px-3 py-1 text-[0.62rem] font-medium uppercase tracking-[0.14em] text-ivory transition-colors group-hover:bg-obsidian">
                Drive route →
              </span>
            </div>
          </Link>

          {/* Engagement Map Preview Card */}
          <Link
            id="cta-open-engagement-map"
            href="/map?event=engagement"
            aria-label="Open interactive Engagement map for Mannar"
            className="group block overflow-hidden rounded-[var(--radius-card)] border border-gold/55 bg-[#e6efe0] p-2 shadow-[var(--shadow-paper)] transition-transform duration-300 hover:-translate-y-0.5"
          >
            <div className="overflow-hidden rounded-[3px] border border-gold/25">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/mannar-map-preview.svg"
                alt="Vibrant true-scale illustrated Engagement map of Mannar showing St. Mary's Mount Church, Mannar Junction, and Bride's Home"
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
        </div>

        <div className="flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link
            id="cta-open-interactive-map"
            href="/map"
            className={buttonClasses({ variant: "primary", size: "lg", className: "w-full sm:w-auto" })}
          >
            <Compass className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
            Open interactive maps
            <ArrowRight className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
