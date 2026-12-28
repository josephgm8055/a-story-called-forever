import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { KeralaArchDivider } from "@/components/motifs/KeralaArchDivider";
import { StoryChaptersPreview } from "@/components/story/StoryChaptersPreview";
import { EditorialImage, SectionHeading, buttonClasses } from "@/components/ui";
import { weddingConfig } from "@/config/wedding.placeholders";

export const metadata: Metadata = {
  title: "Our Story Preview",
  description:
    "Editorial chapter preview demonstrating scroll choreography and smooth page transitions.",
};

export default function StoryPage() {
  return (
    <div className="paper-grain pt-20 sm:pt-24">
      <section className="px-5 py-12 sm:px-8 sm:py-16">
        <div className="mx-auto max-w-5xl text-center">
          <SectionHeading
            as="h1"
            eyebrow="Our Journey · Preview"
            title="Chapters shaped in grace"
            description="Replace each bracketed milestone with your true story, dates, and photographs. This page also demonstrates smooth route transitions and ScrollTrigger reveals."
          />

          <div className="mx-auto mt-10 max-w-3xl border border-linen/70 bg-ivory p-2.5 shadow-[var(--shadow-paper)]">
            <EditorialImage
              src={weddingConfig.media.heroLandscape.src}
              alt={weddingConfig.media.heroLandscape.alt}
              width={1280}
              height={720}
              sizes="(max-width: 768px) 100vw, 768px"
              fallbackTone="light"
              fallbackLabel="Couple story preview image"
              wrapperClassName="aspect-[16/9] w-full"
              className="h-full w-full object-cover object-center"
            />
          </div>
        </div>
      </section>

      <section className="border-t border-linen/60 bg-ivory-soft/75 px-5 py-16 sm:px-8 sm:py-24">
        <StoryChaptersPreview />

        <div className="mx-auto mt-16 flex max-w-2xl flex-col items-center gap-6 text-center">
          <KeralaArchDivider className="max-w-xs text-gold" />
          <Link href="/" className={buttonClasses({ variant: "outline", size: "md" })}>
            <ArrowLeft className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
            Return to invitation
          </Link>
        </div>
      </section>
    </div>
  );
}
