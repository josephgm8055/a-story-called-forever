import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { InteractiveWeddingMap } from "@/components/map/InteractiveWeddingMap";
import { SectionHeading, buttonClasses } from "@/components/ui";
import { weddingRoutes, weddingVenues } from "@/config/venues.placeholders";

export const metadata: Metadata = {
  title: "Wedding Journey Map",
  description:
    "Explore the bespoke illustrated Kerala wedding map with church sanctuary, reception pavilion, animated route lines, venue photography, and directions.",
};

export default function MapPage() {
  return (
    <div className="paper-grain pt-20 sm:pt-24">
      <section className="px-5 py-10 sm:px-8 sm:py-14">
        <div className="mx-auto max-w-6xl">
          <div className="mb-10 flex flex-col items-center text-center">
            <SectionHeading
              as="h1"
              eyebrow="Venues &amp; Directions"
              title="The wedding journey map"
              description="An illustrated keepsake guiding you from the parish sanctuary to the reception celebration. Pinch or tap zoom controls to explore every detail."
            />
          </div>

          <InteractiveWeddingMap venues={weddingVenues} routes={weddingRoutes} />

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
