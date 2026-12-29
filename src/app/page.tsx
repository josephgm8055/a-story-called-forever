import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { CinematicEnvelope } from "@/components/envelope/CinematicEnvelope";
import { CoupleHero } from "@/components/hero/CoupleHero";
import { PersonalisedInvitationSection } from "@/components/invitation/PersonalisedInvitationSection";
import { MapTeaserSection } from "@/components/map/MapTeaserSection";
import { KeralaArchDivider } from "@/components/motifs/KeralaArchDivider";
import { SyroMalabarCross } from "@/components/motifs/SyroMalabarCross";
import { CountdownScheduleSection } from "@/components/schedule/CountdownScheduleSection";
import { SectionHeading, buttonClasses } from "@/components/ui";
import { weddingConfig } from "@/config/wedding.placeholders";

export default function HomePage() {
  return (
    <>
      <CinematicEnvelope />
      <CoupleHero />
      <PersonalisedInvitationSection />
      <CountdownScheduleSection />
      <MapTeaserSection />

      {/* Subtle Scripture Placeholder Band */}
      <section className="dark-cinema-grain scroll-mt-0 snap-start px-5 py-16 text-center sm:px-8 sm:py-22">
        <div className="mx-auto flex max-w-2xl flex-col items-center gap-5">
          <SyroMalabarCross size={28} className="text-gold-soft" />
          <p className="editorial-eyebrow text-gold-soft">Scripture Selection</p>
          <blockquote className="font-serif text-[clamp(1.5rem,3.6vw,2.45rem)] italic leading-snug text-ivory/92">
            {weddingConfig.weddingSummary.scripturePlaceholder.value}
          </blockquote>
          <p className="text-xs tracking-[0.12em] text-ivory/60">
            {weddingConfig.weddingSummary.scripturePlaceholder.note}
          </p>
          <KeralaArchDivider className="mt-2 max-w-xs text-gold-soft/75" />
        </div>
      </section>

      {/* Editorial Invitation Continuation — Links to real pages */}
      <section className="paper-grain scroll-mt-0 snap-start px-5 py-16 sm:px-8 sm:py-22">
        <div className="mx-auto max-w-4xl text-center">
          <SectionHeading
            eyebrow="Continue Exploring"
            title="Crafted with intention for every chapter"
            description="Step into the story preview to experience editorial scroll choreography and page transitions, or inspect the living design system and image fallback states."
          />
          <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row sm:gap-4">
            <Link
              id="cta-read-our-story"
              href="/story"
              className={buttonClasses({ variant: "primary", size: "lg", className: "w-full sm:w-auto" })}
            >
              Read our story preview
              <ArrowRight className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
            </Link>
            <Link
              id="cta-open-design-system"
              href="/design-system"
              className={buttonClasses({ variant: "outline", size: "lg", className: "w-full sm:w-auto" })}
            >
              Explore design system
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
