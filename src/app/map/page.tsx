import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { InteractiveWeddingMap } from "@/components/map/InteractiveWeddingMap";
import { SectionHeading, buttonClasses } from "@/components/ui";
import { KOTHANALLOOR_MAP_META } from "@/config/kothanalloor-map-data";
import { realWeddingRoutes, realWeddingVenues } from "@/config/venues.real";

export const metadata: Metadata = {
  title: "Wedding Journey Map — St. Thomas Mount, Kothanalloor",
  description:
    "True-scale illustrated area map from Nambiyakulam Junction (SH-15) to St. Thomas Mount Syro-Malabar Catholic Church and Parish Hall, Kothanalloor, Kerala.",
};

export default function MapPage() {
  return (
    <div className="paper-grain pt-20 sm:pt-24">
      <section className="px-5 py-10 sm:px-8 sm:py-14">
        <div className="mx-auto max-w-6xl">
          <div className="mb-10 flex flex-col items-center text-center">
            <SectionHeading
              as="h1"
              eyebrow="Kothanalloor · Kanakkary, Kerala"
              title="The wedding journey map"
              description={`True-scale illustrated map of real roads from Nambiyakulam Junction (SH-15) to St. Thomas Mount Syro-Malabar Catholic Church (${KOTHANALLOOR_MAP_META.junctionToChurchRoadMeters} m) and the Parish Hall Auditorium.`}
            />
          </div>

          <InteractiveWeddingMap venues={realWeddingVenues} routes={realWeddingRoutes} />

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
