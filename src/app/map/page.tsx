import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { InteractiveWeddingMap } from "@/components/map/InteractiveWeddingMap";
import { SectionHeading, buttonClasses } from "@/components/ui";
import { KOTHANALLOOR_MAP_META } from "@/config/kothanalloor-map-data";
import { MANNAR_MAP_META } from "@/config/mannar-map-data";
import type { EventMapKey } from "@/config/venues.placeholders";
import { weddingConfig } from "@/config/wedding.placeholders";
import { parseEventScope } from "@/lib/events/scope";

export const metadata: Metadata = {
  title: "Venue Maps — Mannar & Nambiyakulam",
  description:
    "True-scale illustrated area maps showing driving routes from Bride's Home to St. Mary's Mount Church (Mannar) and from Groom's Home to St. Thomas Mount Church (Nambiyakulam).",
};

export default async function MapPage({
  searchParams,
}: {
  searchParams: Promise<{ event?: string; scope?: string }>;
}) {
  const params = await searchParams;
  const scope = parseEventScope(params.scope);
  const initialMap: EventMapKey =
    scope === "engagement"
      ? "engagement"
      : scope === "wedding"
        ? "wedding"
        : params.event === "engagement"
          ? "engagement"
          : "wedding";

  return (
    <div className="paper-grain pt-20 sm:pt-24">
      <section className="px-5 py-10 sm:px-8 sm:py-14">
        <div className="mx-auto max-w-6xl">
          <div className="mb-8 flex flex-col items-center text-center">
            <SectionHeading
              as="h1"
              eyebrow={
                scope === "engagement"
                  ? "Mannar · Poozhikol, Kerala"
                  : scope === "wedding"
                    ? "Nambiyakulam · Kerala"
                    : "Mannar & Nambiyakulam · Kerala"
              }
              title={
                scope === "engagement"
                  ? "Engagement venue map"
                  : scope === "wedding"
                    ? "Wedding venue map"
                    : "Engagement & wedding maps"
              }
              description={
                scope === "engagement"
                  ? `Driving route from Bride's Home to St. Mary's Mount Church (${MANNAR_MAP_META.brideHomeToChurchRoadMeters} m) and Mannar Junction SH-15 (${MANNAR_MAP_META.junctionToChurchRoadMeters} m).`
                  : scope === "wedding"
                    ? `Driving route from Groom's Home to St. Thomas Mount Church, Nambiyakulam (${KOTHANALLOOR_MAP_META.groomHomeToChurchRoadMeters} m), Parish Hall, and Nambiyakulam Junction SH-15 (${KOTHANALLOOR_MAP_META.junctionToChurchRoadMeters} m).`
                    : `Explore real routes with animated car guidance from Bride's Home to St. Mary's Mount Church, Mannar (${MANNAR_MAP_META.brideHomeToChurchRoadMeters} m) and Groom's Home to St. Thomas Mount Church, Nambiyakulam (${KOTHANALLOOR_MAP_META.groomHomeToChurchRoadMeters} m).`
              }
            />
            <p className="mt-3 font-serif text-xs italic text-gold-ink sm:text-sm">
              “{weddingConfig.verses.map.text}” — {weddingConfig.verses.map.reference}
            </p>
          </div>

          <InteractiveWeddingMap initialMap={initialMap} scope={scope} />

          <div className="mt-12 flex justify-center">
            <Link
              href={scope === "both" ? "/" : `/?event=${scope}`}
              className={buttonClasses({ variant: "outline", size: "md" })}
            >
              <ArrowLeft className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
              Return to invitation
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
