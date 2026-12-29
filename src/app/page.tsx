import { PearlChapelInvite } from "@/components/pearl-chapel/PearlChapelInvite";
import { getPearlChapelContent } from "@/lib/couple/presentation";
import {
  parseCustomGuestName,
  parseEventScope,
  parseInviteSide,
} from "@/lib/events/scope";

export const dynamic = "force-dynamic";

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{
    event?: string | string[];
    scope?: string | string[];
    side?: string | string[];
    to?: string | string[];
    guest?: string | string[];
  }>;
}) {
  const sp = await searchParams;
  const scope = parseEventScope(sp.event ?? sp.scope);
  const side = parseInviteSide(sp.side, "bride");
  const customName = parseCustomGuestName(sp.to, sp.guest);

  const content = getPearlChapelContent({ side, scope, customName });

  return <PearlChapelInvite content={content} />;
}
