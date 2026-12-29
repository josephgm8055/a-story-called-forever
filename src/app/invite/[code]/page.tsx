import type { Metadata } from "next";
import Link from "next/link";
import { ShieldAlert } from "lucide-react";
import { CinematicEnvelope } from "@/components/envelope/CinematicEnvelope";
import { CoupleHero } from "@/components/hero/CoupleHero";
import { InviteSideSync } from "@/components/invitation/InviteSideSync";
import { PersonalisedInvitationSection } from "@/components/invitation/PersonalisedInvitationSection";
import { MapTeaserSection } from "@/components/map/MapTeaserSection";
import { CountdownScheduleSection } from "@/components/schedule/CountdownScheduleSection";
import { Badge, buttonClasses, Card, ErrorState } from "@/components/ui";
import { getInvitationByRawToken } from "@/lib/dal/invitations";
import { deriveInviteScopeFromEvents, parseEventScope } from "@/lib/events/scope";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Personalised Invitation — Joseph George & Christymol James",
  robots: { index: false, follow: false },
};

const SIDE_LABEL = {
  bride: "Bride's Family",
  groom: "Groom's Family",
  mutual: "Family & Friends",
} as const;

export default async function InvitePage({
  params,
  searchParams,
}: {
  params: Promise<{ code: string }>;
  searchParams: Promise<{ event?: string | string[] }>;
}) {
  const [{ code }, sp] = await Promise.all([params, searchParams]);
  const result = await getInvitationByRawToken(code);

  if (result.status === "unconfigured") {
    const safeCode = code.replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 24) || "INVITE";
    const fallbackScope = parseEventScope(sp.event);
    return (
      <>
        <CinematicEnvelope eventScope={fallbackScope} />
        <CoupleHero eventScope={fallbackScope} />
        <PersonalisedInvitationSection initialCode={safeCode} eventScope={fallbackScope} />
        <CountdownScheduleSection eventScope={fallbackScope} />
        <MapTeaserSection eventScope={fallbackScope} />
      </>
    );
  }

  if (result.status === "invalid") {
    return (
      <section className="paper-grain flex min-h-[70svh] items-center justify-center px-5 py-20">
        <Card tone="ivory" className="max-w-lg border-gold/35 text-center">
          <ShieldAlert
            className="mx-auto mb-4 h-8 w-8 text-gold-ink"
            strokeWidth={1.4}
            aria-hidden="true"
          />
          <Badge tone="gold" className="mb-3">
            Link Unavailable
          </Badge>
          <h1 className="font-serif text-3xl text-obsidian sm:text-4xl">
            Invitation Not Found
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-ink-muted">
            This personalised link may be incomplete, mistyped, or replaced by a newer
            invitation from the family. Please check the latest link shared with you or
            explore our public wedding invitation.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link href="/" className={buttonClasses({ variant: "primary" })}>
              View Public Invitation
            </Link>
            <Link href="/map" className={buttonClasses({ variant: "outline" })}>
              Venue Map
            </Link>
          </div>
        </Card>
      </section>
    );
  }

  if (result.status === "error") {
    return (
      <section className="paper-grain flex min-h-[70svh] items-center justify-center px-5 py-20">
        <ErrorState
          title="Unable to verify invitation"
          description={result.message}
          action={
            <Link href="/" className={buttonClasses({ variant: "outline" })}>
              Return home
            </Link>
          }
        />
      </section>
    );
  }

  const { invitation } = result;
  // Ceremony scope is resolved strictly from Supabase — never exposed in the URL.
  const eventScope = deriveInviteScopeFromEvents(invitation.events);
  const sideLabel = SIDE_LABEL[invitation.side];

  return (
    <>
      <InviteSideSync side={invitation.side} />
      <CinematicEnvelope
        isVerified
        eventScope={eventScope}
        side={invitation.side}
        initialSalutation={invitation.salutation}
        initialRelationshipLabel={sideLabel}
      />
      <CoupleHero
        eventScope={eventScope}
        side={invitation.side}
        initialSalutation={invitation.salutation}
      />
      <PersonalisedInvitationSection
        initialSalutation={invitation.salutation}
        initialRelationshipLabel={sideLabel}
        verifiedMode
        eventScope={eventScope}
        side={invitation.side}
      />
      <CountdownScheduleSection eventScope={eventScope} />
      <MapTeaserSection eventScope={eventScope} />
    </>
  );
}
