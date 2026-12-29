import Link from "next/link";
import { ArrowRight, Compass } from "lucide-react";
import { KeralaIllustratedMapArt } from "@/components/map/KeralaIllustratedMapArt";
import { SectionHeading, buttonClasses } from "@/components/ui";
import {
  mapViewConfig,
  weddingRoutes,
  weddingVenues,
} from "@/config/venues.placeholders";

/**
 * Editorial miniature preview band on the main invitation inviting guests
 * into the full interactive illustrated wedding journey map at /map.
 */
export function MapTeaserSection() {
  return (
    <section
      id="map-preview"
      aria-labelledby="map-preview-heading"
      className="paper-grain border-b border-linen/60 px-5 py-20 sm:px-8 sm:py-28"
    >
      <div className="mx-auto max-w-6xl">
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-5">
            <SectionHeading
              id="map-preview-heading"
              eyebrow="Wedding Journey"
              title="An illustrated map from sanctuary to celebration"
              description="Explore our bespoke Kerala parish-to-pavilion keepsake map with animated route paths, venue photography, parking guidance, and mobile touch zoom."
              align="left"
            />
            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <Link
                id="cta-open-interactive-map"
                href="/map"
                className={buttonClasses({ variant: "primary", size: "lg", className: "w-full sm:w-auto" })}
              >
                <Compass className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                Open interactive map
                <ArrowRight className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
              </Link>
            </div>
            <p className="mt-4 text-xs leading-relaxed text-ink-muted">
              {mapViewConfig.legendNote} — verified addresses and navigation links connect once
              confirmed.
            </p>
          </div>

          <div className="lg:col-span-7">
            <Link
              href="/map"
              aria-label="Open full interactive wedding map"
              className="group block overflow-hidden rounded-[var(--radius-card)] border border-gold/50 bg-[#ede5d6] p-2 shadow-[var(--shadow-paper)] transition-transform duration-300 hover:-translate-y-0.5"
            >
              <div className="relative overflow-hidden rounded-[2px]">
                <KeralaIllustratedMapArt
                  routes={weddingRoutes}
                  venues={weddingVenues}
                  showRoutes
                  reducedMotion
                  className="aspect-[1000/640] w-full"
                />
                <span className="pointer-events-none absolute bottom-3 right-3 rounded-[var(--radius-editorial)] border border-gold-soft/50 bg-obsidian/82 px-3 py-1.5 text-[0.65rem] font-medium uppercase tracking-[0.18em] text-ivory backdrop-blur-sm transition-colors group-hover:bg-olive">
                  Explore map
                </span>
              </div>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
