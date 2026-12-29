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
