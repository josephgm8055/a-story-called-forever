import type { Metadata } from "next";
import { CinematicEnvelope } from "@/components/envelope/CinematicEnvelope";
import { CoupleHero } from "@/components/hero/CoupleHero";
import { PersonalisedInvitationSection } from "@/components/invitation/PersonalisedInvitationSection";
import { CountdownScheduleSection } from "@/components/schedule/CountdownScheduleSection";

export const metadata: Metadata = {
  title: "Personalised Invitation Preview",
  robots: { index: false, follow: false },
};

export default async function InvitePreviewPage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  const safeCode = code.replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 24) || "PREVIEW";

  return (
    <>
      <CinematicEnvelope />
      <CoupleHero />
      <PersonalisedInvitationSection initialCode={safeCode} />
      <CountdownScheduleSection />
    </>
  );
}
