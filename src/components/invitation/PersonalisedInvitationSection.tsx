"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { KeralaBotanicalSprig } from "@/components/motifs/KeralaBotanicalSprig";
import { MonogramCrest } from "@/components/motifs/MonogramCrest";
import { OliveRule } from "@/components/motifs/OliveRule";
import { SyroMalabarCross } from "@/components/motifs/SyroMalabarCross";
import { useInvitationExperience } from "@/components/providers/InvitationExperienceProvider";
import { Badge, EditorialImage } from "@/components/ui";
import { weddingConfig } from "@/config/wedding.placeholders";
import type { InviteEventScope } from "@/types/domain";

gsap.registerPlugin(useGSAP, ScrollTrigger);

export function PersonalisedInvitationSection({
  initialSalutation,
  initialRelationshipLabel,
  verifiedMode = false,
  eventScope = "both",
}: {
  initialCode?: string;
  initialSalutation?: string;
  initialRelationshipLabel?: string;
  verifiedMode?: boolean;
  eventScope?: InviteEventScope;
}) {
  const {
    guestSalutation,
    guestRelationshipLabel,
    reducedMotion,
  } = useInvitationExperience();

  const displayedSalutation =
    verifiedMode && initialSalutation ? initialSalutation : guestSalutation;
  const displayedRelationship =
    verifiedMode && initialRelationshipLabel
      ? initialRelationshipLabel
      : guestRelationshipLabel;

  const sectionRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (reducedMotion) return;
      gsap.from("[data-invite-reveal]", {
        y: 24,
        opacity: 0,
        duration: 0.85,
        stagger: 0.1,
        ease: "power2.out",
        clearProps: "transform,opacity",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 78%",
          once: true,
        },
      });
    },
    { scope: sectionRef, dependencies: [reducedMotion] },
  );

  const sacramentCopy =
    eventScope === "engagement"
      ? "Betrothal (Manassammatham)"
      : "Sacrament of Holy Matrimony";

  const parishCopy =
    eventScope === "engagement"
      ? weddingConfig.weddingSummary.engagementParishLocation.value
      : eventScope === "wedding"
        ? weddingConfig.weddingSummary.parishLocation.value
        : "St. Mary's Mount, Mannar & St. Thomas Mount, Nambiyakulam";

  return (
    <section
      ref={sectionRef}
      id="invitation"
      aria-labelledby="invitation-heading"
      className="paper-grain relative scroll-mt-0 snap-start px-5 py-16 sm:px-8 sm:py-24"
    >
      <div className="mx-auto max-w-6xl">
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-14">
          {/* Couple / Stationery Image Frame */}
          <div data-invite-reveal className="lg:col-span-5">
            <div className="relative border border-linen/70 bg-ivory p-2.5 shadow-[var(--shadow-paper)]">
              <EditorialImage
                src={weddingConfig.media.stationeryStillLife.src}
                alt={weddingConfig.media.stationeryStillLife.alt}
                width={960}
                height={720}
                sizes="(max-width: 1024px) 100vw, 42vw"
                fallbackTone="light"
                fallbackLabel="Joseph George & Christymol James"
                wrapperClassName="aspect-[3/4] w-full bg-beige"
                className="h-full w-full object-cover object-[50%_18%]"
              />
              <div className="mt-3 flex items-center justify-between gap-2 px-1 pb-1 text-[0.66rem] uppercase tracking-[0.16em] text-ink-muted">
                <span>
                  {weddingConfig.couple.groomDisplayName.value} &amp;{" "}
                  {weddingConfig.couple.brideDisplayName.value}
                </span>
                <span>{weddingConfig.couple.monogramInitials.value}</span>
              </div>
            </div>
          </div>

          {/* Letterpress Personalised Invitation Card */}
          <div data-invite-reveal className="lg:col-span-7">
            <article className="parchment-card relative border border-gold/45 p-2 shadow-[var(--shadow-paper)] sm:p-3">
              <div className="relative border border-gold/25 px-6 py-12 text-center sm:px-12 sm:py-14">
                <KeralaBotanicalSprig
                  size={74}
                  className="absolute left-1 top-1 text-olive/35 sm:left-3 sm:top-3"
                />
                <KeralaBotanicalSprig
                  size={74}
                  flipX
                  flipY
                  className="absolute bottom-1 right-1 text-olive/35 sm:bottom-3 sm:right-3"
                />

                <div className="relative z-10 flex flex-col items-center gap-4">
                  <MonogramCrest
                    initials={weddingConfig.couple.monogramInitials.value}
                    size="sm"
                    tone="dark"
                  />

                  <div className="flex flex-wrap items-center justify-center gap-2">
                    <Badge tone="gold">
                      {verifiedMode ? "Verified Invitation" : "Syro-Malabar Matrimony"}
                    </Badge>
                    <Badge tone="neutral">{displayedRelationship}</Badge>
                  </div>

                  <p className="editorial-eyebrow pt-1 text-gold-ink">
                    Together with their families
                  </p>

                  <h2
                    id="invitation-heading"
                    className="letterpress-subtle font-serif text-[clamp(1.9rem,4.5vw,3rem)] leading-[1.12] text-obsidian"
                  >
                    {displayedSalutation}
                  </h2>

                  <div className="flex flex-col items-center gap-1 pt-1">
                    <p
                      className="text-lg text-olive-deep sm:text-xl"
                      style={{ fontFamily: "var(--font-malayalam)" }}
                    >
                      {weddingConfig.weddingSummary.malayalamGreeting.value}
                    </p>
                    <p className="font-serif text-xs italic text-ink-muted sm:text-sm">
                      {weddingConfig.weddingSummary.malayalamTranslation.value}
                    </p>
                  </div>

                  <OliveRule className="my-2 max-w-xs" />

                  <p className="max-w-lg text-sm leading-[1.85] text-ink-muted sm:text-[0.95rem]">
                    With gratitude to Almighty God and the blessings of{" "}
                    <span className="font-medium text-obsidian">
                      {weddingConfig.couple.groomParents.value}
                    </span>{" "}
                    and{" "}
                    <span className="font-medium text-obsidian">
                      {weddingConfig.couple.brideParents.value}
                    </span>
                    , we joyfully invite you to witness and bless the {sacramentCopy} uniting{" "}
                    <span className="whitespace-nowrap font-serif text-lg text-obsidian">
                      {weddingConfig.couple.groomDisplayName.value}
                    </span>{" "}
                    and{" "}
                    <span className="whitespace-nowrap font-serif text-lg text-obsidian">
                      {weddingConfig.couple.brideDisplayName.value}
                    </span>
                    .
                  </p>

                  <div className="mt-2 flex items-center gap-2 text-[0.72rem] uppercase tracking-[0.18em] text-gold-ink">
                    <SyroMalabarCross size={16} />
                    <span>{parishCopy}</span>
                  </div>

                  <blockquote className="mt-3 max-w-md border-t border-linen/60 pt-4 font-serif text-sm italic leading-relaxed text-ink-muted">
                    “{weddingConfig.verses.invitation.text}”{" "}
                    <span className="not-italic text-gold-ink">
                      — {weddingConfig.verses.invitation.reference}
                    </span>
                  </blockquote>
                </div>
              </div>
            </article>
          </div>
        </div>
      </div>
    </section>
  );
}
