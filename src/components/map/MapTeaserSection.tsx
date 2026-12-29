import Link from "next/link";
import { ArrowRight, Compass, Route } from "lucide-react";
import { SectionHeading, buttonClasses } from "@/components/ui";
import { KOTHANALLOOR_MAP_META } from "@/config/kothanalloor-map-data";
import { mapViewConfig } from "@/config/venues.placeholders";

/**
 * Editorial preview band on the main invitation showcasing the real
 * Kothanalloor / Nambiyakulam Junction illustrated atlas leading to /map.
 * Uses a standalone lazy-loaded static SVG so `/` HTML stays light on mobile networks.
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
              eyebrow="Kothanalloor · Nambiyakulam"
              title="From SH-15 to St. Thomas Mount"
              description="An illustrated, true-scale area map drawn from real OpenStreetMap roads and waterways — guiding guests from Nambiyakulam Junction straight to the church and parish hall auditorium."
              align="left"
            />
            <p className="mt-4 inline-flex items-center gap-2 rounded-[var(--radius-editorial)] border border-gold/45 bg-ivory-soft px-3 py-2 text-xs text-gold-ink">
              <Route className="h-3.5 w-3.5" strokeWidth={1.6} aria-hidden="true" />
              <span>
                Nambiyakulam Jn → Church:{" "}
                <strong className="font-medium text-obsidian">
                  {KOTHANALLOOR_MAP_META.junctionToChurchRoadMeters} m
                </strong>{" "}
                (~1 min drive)
              </span>
            </p>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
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
              {mapViewConfig.legendNote} — verified Google Maps, Apple Maps &amp; Waze links
              included.
            </p>
          </div>

          <div className="lg:col-span-7">
            <Link
              href="/map"
              aria-label="Open full interactive Kothanalloor wedding map"
              className="group block overflow-hidden rounded-[var(--radius-card)] border border-gold/50 bg-[#ede5d6] p-2 shadow-[var(--shadow-paper)] transition-transform duration-300 hover:-translate-y-0.5"
            >
              <div className="relative overflow-hidden rounded-[2px]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/kothanalloor-map-preview.svg"
                  alt="True-scale illustrated area map of Kothanalloor showing St. Thomas Mount Church, Parish Hall, and Nambiyakulam Junction"
                  width={1000}
                  height={640}
                  loading="lazy"
                  decoding="async"
                  className="aspect-[1000/640] w-full object-cover"
                />
                <span className="pointer-events-none absolute bottom-3 right-3 rounded-[var(--radius-editorial)] border border-gold-soft/50 bg-obsidian/84 px-3 py-1.5 text-[0.65rem] font-medium uppercase tracking-[0.18em] text-ivory backdrop-blur-sm transition-colors group-hover:bg-olive">
                  Explore real map
                </span>
              </div>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
