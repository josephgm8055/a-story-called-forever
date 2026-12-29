import type { Metadata } from "next";
import Link from "next/link";
import { ShieldAlert, Sparkles } from "lucide-react";
import { CinematicEnvelope } from "@/components/envelope/CinematicEnvelope";
import { CoupleHero } from "@/components/hero/CoupleHero";
import { PersonalisedInvitationSection } from "@/components/invitation/PersonalisedInvitationSection";
import { MapTeaserSection } from "@/components/map/MapTeaserSection";
import { VerifiedInviteRsvp } from "@/components/rsvp/VerifiedInviteRsvp";
import { CountdownScheduleSection } from "@/components/schedule/CountdownScheduleSection";
import { Badge, buttonClasses, Card, ErrorState } from "@/components/ui";
import { getInvitationByRawToken } from "@/lib/dal/invitations";
import { parseEventScope, resolveEffectiveInviteScope } from "@/lib/events/scope";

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
  const eventScope = resolveEffectiveInviteScope(sp.event, invitation.events);

  return (
    <>
      <CinematicEnvelope isVerified eventScope={eventScope} />
      <CoupleHero eventScope={eventScope} />
      <div className="border-b border-gold/30 bg-ivory-soft px-5 py-3 text-center text-xs text-obsidian">
        <span className="inline-flex items-center gap-1.5 font-medium text-olive-deep">
          <Sparkles className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
          Verified invitation for {invitation.salutation} ({SIDE_LABEL[invitation.side]})
        </span>
      </div>
      <PersonalisedInvitationSection
        initialSalutation={invitation.salutation}
        initialRelationshipLabel={SIDE_LABEL[invitation.side]}
        verifiedMode
        eventScope={eventScope}
      />
      <VerifiedInviteRsvp
        rawToken={code}
        invitation={invitation}
        deadlinePassed={invitation.isDeadlinePassed}
      />
      <CountdownScheduleSection eventScope={eventScope} />
      <MapTeaserSection eventScope={eventScope} />
    </>
  );
}
