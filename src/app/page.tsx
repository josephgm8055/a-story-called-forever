import type { Metadata } from "next";
import { PearlChapelInvite } from "@/components/pearl-chapel/PearlChapelInvite";
import { getPearlChapelContent } from "@/lib/couple/presentation";
import {
  parseCustomGuestName,
  parseEventScope,
  parseInviteSide,
} from "@/lib/events/scope";

export const dynamic = "force-dynamic";

type HomeSearchParams = Promise<{
  event?: string | string[];
  scope?: string | string[];
  side?: string | string[];
  to?: string | string[];
  guest?: string | string[];
}>;

export async function generateMetadata({
  searchParams,
}: {
  searchParams: HomeSearchParams;
}): Promise<Metadata> {
  const sp = await searchParams;
  const scope = parseEventScope(sp.event ?? sp.scope);
  const side = parseInviteSide(sp.side, "bride");
  const customName = parseCustomGuestName(sp.to, sp.guest);
  const content = getPearlChapelContent({ side, scope, customName });

  return {
    title: `${content.pairLabel} | ${content.eventTitleLabel} Invitation`,
    description: `${content.invitationMessage} — ${content.heroDateLabel}.`,
  };
}

export default async function HomePage({
  searchParams,
}: {
  searchParams: HomeSearchParams;
}) {
  const sp = await searchParams;
  const scope = parseEventScope(sp.event ?? sp.scope);
  const side = parseInviteSide(sp.side, "bride");
  const customName = parseCustomGuestName(sp.to, sp.guest);

  const content = getPearlChapelContent({ side, scope, customName });

  return <PearlChapelInvite content={content} />;
}
