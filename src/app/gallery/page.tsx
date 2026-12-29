import type { Metadata } from "next";
import { GalleryClient } from "@/components/gallery/GalleryClient";
import { SectionHeading } from "@/components/ui";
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
        <SectionHeading
          as="h1"
          eyebrow="Captured Moments"
          title="Wedding Gallery"
          description="Every guest upload is quarantined, checked by file signature, stripped of EXIF metadata, and reviewed before publication."
        />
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
