import type { Metadata } from "next";
import { GalleryClient } from "@/components/gallery/GalleryClient";
import { SectionHeading } from "@/components/ui";
import { weddingConfig } from "@/config/wedding.placeholders";
import { getPublicGallery, getPublicSiteSettings } from "@/lib/dal/public";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Wedding Gallery",
  description:
    "Curated ceremony and celebration photographs from our wedding keepsake gallery.",
};

export default async function GalleryPage() {
  const [settingsRes, galleryRes] = await Promise.all([
    getPublicSiteSettings(),
    getPublicGallery(),
  ]);

  return (
    <section className="paper-grain min-h-[75svh] px-5 py-20 sm:px-8 sm:py-24">
      <div className="mx-auto max-w-6xl space-y-12">
        <div className="space-y-3 text-center">
          <SectionHeading
            as="h1"
            eyebrow="Captured Moments"
            title="Wedding Gallery"
            description="Cherished memories from the celebrations of Joseph George & Christymol James."
          />
          <p className="font-serif text-sm italic text-gold-ink">
            “{weddingConfig.verses.gallery.text}” — {weddingConfig.verses.gallery.reference}
          </p>
        </div>
        <GalleryClient
          configured={galleryRes.configured}
          uploadsEnabled={settingsRes.data.isGuestUploadEnabled}
          albums={galleryRes.data.albums}
          initialItems={galleryRes.data.items}
        />
      </div>
    </section>
  );
}
