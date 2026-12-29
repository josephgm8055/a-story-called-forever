import type { Metadata } from "next";
import Link from "next/link";
import { ShieldAlert } from "lucide-react";
import { InviteSideSync } from "@/components/invitation/InviteSideSync";
import { PearlChapelInvite } from "@/components/pearl-chapel/PearlChapelInvite";
import { Badge, buttonClasses, Card, ErrorState } from "@/components/ui";
import { getPearlChapelContent } from "@/lib/couple/presentation";
import { getInvitationByRawToken } from "@/lib/dal/invitations";
import {
  deriveInviteScopeFromEvents,
  parseCustomGuestName,
  parseEventScope,
  parseInviteSide,
} from "@/lib/events/scope";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
  searchParams,
}: {
  params: Promise<{ code: string }>;
  searchParams: Promise<{
    event?: string | string[];
    side?: string | string[];
  }>;
}): Promise<Metadata> {
  const [{ code }, sp] = await Promise.all([params, searchParams]);
  const result = await getInvitationByRawToken(code);

  const scope =
    result.status === "valid"
      ? deriveInviteScopeFromEvents(result.invitation.events)
      : parseEventScope(sp.event);
  const side =
    result.status === "valid"
      ? result.invitation.side
      : parseInviteSide(sp.side, "bride");
  const content = getPearlChapelContent({ side, scope });
  const sideKey = side === "groom" ? "groom" : "bride";
  const ogImage = `/og/${scope}-${sideKey}.jpg`;
  const title = `${content.pairLabel} | ${content.eventTitleLabel} Invitation`;
  const description =
    scope === "engagement"
      ? `${content.pairLabel} invite you to celebrate their betrothal on 16 January 2027 at St. Mary’s Mount Church, Mannar.`
      : scope === "wedding"
        ? `${content.pairLabel} invite you to celebrate their wedding on 23 January 2027 at St. Thomas Mount Church, Nambyakulam.`
        : `${content.pairLabel} invite you to celebrate their betrothal on 16 January 2027 at St. Mary’s Mount Church and wedding on 23 January 2027 at St. Thomas Mount Church.`;

  return {
    title,
    description,
    robots: { index: false, follow: false },
    openGraph: {
      title,
      description,
      type: "website",
      siteName: "A Story Called Forever",
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 630,
          alt: `${content.pairLabel} — ${content.eventTitleLabel}`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImage],
    },
  };
}

export default async function InvitePage({
  params,
  searchParams,
}: {
  params: Promise<{ code: string }>;
  searchParams: Promise<{
    event?: string | string[];
    side?: string | string[];
    to?: string | string[];
    guest?: string | string[];
  }>;
}) {
  const [{ code }, sp] = await Promise.all([params, searchParams]);
  const result = await getInvitationByRawToken(code);

  if (result.status === "unconfigured") {
    const fallbackScope = parseEventScope(sp.event);
    const fallbackSide = parseInviteSide(sp.side, "bride");
    const customName = parseCustomGuestName(sp.to, sp.guest);
    const content = getPearlChapelContent({
      side: fallbackSide,
      scope: fallbackScope,
      customName,
    });
    return <PearlChapelInvite content={content} />;
  }

  if (result.status === "invalid") {
    return (
      <section className="paper-grain flex min-h-[75svh] items-center justify-center px-5 py-20">
        <Card tone="ivory" className="max-w-lg border-pearl-line text-center">
          <ShieldAlert
            className="mx-auto mb-4 h-8 w-8 text-pearl-gold"
            strokeWidth={1.5}
            aria-hidden="true"
          />
          <Badge tone="gold" className="mb-3">
            Link Unavailable
          </Badge>
          <h1
            className="text-3xl text-pearl-title sm:text-4xl"
            style={{ fontFamily: "var(--font-display)" }}
          >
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
      <section className="paper-grain flex min-h-[75svh] items-center justify-center px-5 py-20">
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
  const eventScope = deriveInviteScopeFromEvents(invitation.events);
  const content = getPearlChapelContent({
    side: invitation.side,
    scope: eventScope,
    customName: invitation.salutation,
  });

  return (
    <>
      <InviteSideSync side={invitation.side} />
      <PearlChapelInvite content={content} />
    </>
  );
}
