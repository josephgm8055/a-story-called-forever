import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { KeralaArchDivider } from "@/components/motifs/KeralaArchDivider";
import { StoryChaptersPreview } from "@/components/story/StoryChaptersPreview";
import { EditorialImage, SectionHeading, buttonClasses } from "@/components/ui";
import { weddingConfig } from "@/config/wedding.placeholders";

export const metadata: Metadata = {
  title: "Our Story — Joseph George & Christymol James",
  description:
    "The story of Joseph George and Christymol James leading to their Betrothal (16 January 2027) and Holy Matrimony (23 January 2027).",
};

export default function StoryPage() {
  return (
    <div className="paper-grain pt-20 sm:pt-24">
      <section className="px-5 py-12 sm:px-8 sm:py-16">
        <div className="mx-auto max-w-5xl text-center">
          <SectionHeading
            as="h1"
            eyebrow="Our Journey"
            title="Chapters shaped in grace"
            description={`${weddingConfig.couple.groomDisplayName.value} & ${weddingConfig.couple.brideDisplayName.value} — from first meeting to the covenant of Holy Matrimony.`}
          />
          <p className="mt-3 font-serif text-sm italic text-gold-ink">
            “{weddingConfig.verses.story.text}” — {weddingConfig.verses.story.reference}
          </p>

          <div className="mx-auto mt-10 max-w-sm border border-linen/70 bg-ivory p-2.5 shadow-[var(--shadow-paper)] sm:max-w-md">
            <EditorialImage
              src={weddingConfig.media.storyBanner.src}
              alt={weddingConfig.media.storyBanner.alt}
              width={717}
              height={1024}
              sizes="(max-width: 640px) 90vw, 448px"
              fallbackTone="light"
              fallbackLabel="Joseph George & Christymol James"
              wrapperClassName="aspect-[3/4] w-full bg-beige"
              className="h-full w-full object-cover object-[50%_15%]"
            />
          </div>
        </div>
      </section>

      <section className="border-t border-linen/60 bg-ivory-soft/75 px-5 py-16 sm:px-8 sm:py-24">
        <StoryChaptersPreview />

        {/* Real Couple Moments Grid */}
        <div className="mx-auto mt-20 max-w-5xl">
          <SectionHeading
            eyebrow="Memories Together"
            title="Moments along the way"
            description="A few snapshots shared ahead of our celebrations in Mannar and Nambiyakulam."
          />
          <div className="mt-10 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
            {weddingConfig.media.coupleMoments.map((photo) => (
              <div
                key={photo.src}
                className="overflow-hidden rounded-[var(--radius-card)] border border-linen/75 bg-ivory p-1.5 shadow-[var(--shadow-paper)]"
              >
                <EditorialImage
                  src={photo.src}
                  alt={photo.alt}
                  width={760}
                  height={1013}
                  sizes="(max-width: 1024px) 46vw, 240px"
                  fallbackTone="light"
                  fallbackLabel={photo.alt}
                  wrapperClassName="aspect-[3/4] w-full bg-beige"
                  className="h-full w-full object-cover object-[50%_18%]"
                />
              </div>
            ))}
          </div>
        </div>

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
