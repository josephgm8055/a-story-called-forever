import type { Metadata } from "next";
import { BlessingWallClient } from "@/components/blessings/BlessingWallClient";
import { SectionHeading } from "@/components/ui";
import { weddingConfig } from "@/config/wedding.placeholders";
import { getApprovedBlessings, getPublicSiteSettings } from "@/lib/dal/public";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Digital Blessing Wall",
  description:
    "Share prayers, Scripture wishes, and heartfelt blessings for the couple.",
};

export default async function BlessingsPage() {
  const [settingsRes, blessingsRes] = await Promise.all([
    getPublicSiteSettings(),
    getApprovedBlessings(80),
  ]);

  return (
    <section className="paper-grain min-h-[75svh] px-5 py-20 sm:px-8 sm:py-24">
      <div className="mx-auto max-w-6xl space-y-12">
        <div className="space-y-3 text-center">
          <SectionHeading
            as="h1"
            eyebrow="Prayers & Wishes"
            title="Digital Blessing Wall"
            description="Leave a cherished prayer, note, or blessing for Joseph George & Christymol James. Messages appear once reviewed by the family."
          />
          <p className="font-serif text-sm italic text-gold-ink">
            “{weddingConfig.verses.blessings.text}” — {weddingConfig.verses.blessings.reference}
          </p>
        </div>
        <BlessingWallClient
          configured={blessingsRes.configured}
          isOpen={settingsRes.data.isBlessingWallOpen}
          initialBlessings={blessingsRes.data}
        />
      </div>
    </section>
  );
}
