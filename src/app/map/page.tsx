import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { InteractiveWeddingMap } from "@/components/map/InteractiveWeddingMap";
import { SectionHeading, buttonClasses } from "@/components/ui";
import { KOTHANALLOOR_MAP_META } from "@/config/kothanalloor-map-data";
import { MANNAR_MAP_META } from "@/config/mannar-map-data";
import type { EventMapKey } from "@/config/venues.placeholders";

export const metadata: Metadata = {
  title: "Wedding & Engagement Maps — Kothanalloor & Mannar",
  description:
    "Vibrant true-scale illustrated area maps for both the Engagement (St. Mary's Mount Church & Bride's Home, Mannar) and Wedding (St. Thomas Mount Church, Parish Hall & Groom's Home, Kothanalloor).",
};

export default async function MapPage({
  searchParams,
}: {
  searchParams: Promise<{ event?: string }>;
}) {
  const params = await searchParams;
  const initialMap: EventMapKey = params.event === "engagement" ? "engagement" : "wedding";

  return (
    <div className="paper-grain pt-20 sm:pt-24">
      <section className="px-5 py-10 sm:px-8 sm:py-14">
        <div className="mx-auto max-w-6xl">
          <div className="mb-8 flex flex-col items-center text-center">
            <SectionHeading
              as="h1"
              eyebrow="Kothanalloor & Mannar · Kerala"
              title="Engagement & wedding maps"
              description={`Explore vibrant true-scale maps with animated driving routes: Mannar Junction to St. Mary's Mount Church (${MANNAR_MAP_META.junctionToChurchRoadMeters} m) & Bride's Home, plus Nambiyakulam Junction to St. Thomas Mount Church (${KOTHANALLOOR_MAP_META.junctionToChurchRoadMeters} m), Parish Hall & Groom's Home (${KOTHANALLOOR_MAP_META.junctionToGroomHomeRoadMeters} m).`}
            />
          </div>

          <InteractiveWeddingMap initialMap={initialMap} />

          <div className="mt-12 flex justify-center">
            <Link href="/" className={buttonClasses({ variant: "outline", size: "md" })}>
              <ArrowLeft className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
              Return to invitation
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
