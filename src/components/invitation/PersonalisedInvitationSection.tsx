"use client";

import { useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { RotateCcw, SlidersHorizontal } from "lucide-react";
import { KeralaBotanicalSprig } from "@/components/motifs/KeralaBotanicalSprig";
import { MonogramCrest } from "@/components/motifs/MonogramCrest";
import { OliveRule } from "@/components/motifs/OliveRule";
import { SyroMalabarCross } from "@/components/motifs/SyroMalabarCross";
import { useInvitationExperience } from "@/components/providers/InvitationExperienceProvider";
import { Badge, Button, EditorialImage, Input } from "@/components/ui";
import { weddingConfig } from "@/config/wedding.placeholders";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const SAMPLE_SIDES = [
  "Family & Friends",
  "Bride's Family",
  "Groom's Family",
  "Parish Community",
] as const;

export function PersonalisedInvitationSection({
  initialCode,
  initialSalutation,
  initialRelationshipLabel,
  verifiedMode = false,
}: {
  initialCode?: string;
  initialSalutation?: string;
  initialRelationshipLabel?: string;
  verifiedMode?: boolean;
}) {
  const {
    guestSalutation,
    setGuestSalutation,
    guestRelationshipLabel,
    setGuestRelationshipLabel,
    replayEnvelope,
    reducedMotion,
  } = useInvitationExperience();

  const displayedSalutation =
    verifiedMode && initialSalutation ? initialSalutation : guestSalutation;
  const displayedRelationship =
    verifiedMode && initialRelationshipLabel
      ? initialRelationshipLabel
      : guestRelationshipLabel;

  const [previewOpen, setPreviewOpen] = useState(false);
  const [draftName, setDraftName] = useState("");
  const [showMalayalam, setShowMalayalam] = useState(true);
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

  const handleApplyPreview = (e: React.FormEvent) => {
    e.preventDefault();
    setGuestSalutation(draftName || "Dear Honoured Guest");
  };

  return (
    <section
      ref={sectionRef}
      id="invitation"
      aria-labelledby="invitation-heading"
      className="paper-grain relative px-5 py-20 sm:px-8 sm:py-28"
    >
      <div className="mx-auto max-w-6xl">
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-14">
          {/* Editorial Flat-Lay Still Life Column */}
          <div data-invite-reveal className="lg:col-span-5">
            <div className="relative border border-linen/70 bg-ivory p-2.5 shadow-[var(--shadow-paper)]">
              <EditorialImage
                src={weddingConfig.media.stationeryStillLife.src}
                alt={weddingConfig.media.stationeryStillLife.alt}
                width={960}
                height={720}
                sizes="(max-width: 1024px) 100vw, 42vw"
                fallbackTone="light"
                fallbackLabel="Wedding stationery artwork"
                wrapperClassName="aspect-[4/3] w-full bg-beige"
                className="h-full w-full object-cover"
              />
              <div className="mt-3 flex items-center justify-between gap-2 px-1 pb-1 text-[0.66rem] uppercase tracking-[0.16em] text-ink-muted">
                <span>Editorial Still Life</span>
                <span>Ivory · Gold · Mullappoo</span>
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
                    isPlaceholder
                  />

                  <div className="flex flex-wrap items-center justify-center gap-2">
                    <Badge tone="gold">
                      {verifiedMode
                        ? "Verified Invitation"
                        : initialCode
                          ? `Invite Preview · ${initialCode}`
                          : "Personalised Reveal"}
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

                  {showMalayalam ? (
                    <div className="flex flex-col items-center gap-1 pt-1">
                      <p
                        className="text-lg text-olive-deep sm:text-xl"
                        style={{ fontFamily: "var(--font-malayalam)" }}
                      >
                        {weddingConfig.weddingSummary.malayalamGreeting.value}
                      </p>
                      <p className="text-[0.68rem] text-ink-muted">
                        {weddingConfig.weddingSummary.malayalamTranslation.value}
                      </p>
                    </div>
                  ) : null}

                  <OliveRule className="my-2 max-w-xs" />

                  <p className="max-w-lg text-sm leading-[1.85] text-ink-muted sm:text-[0.95rem]">
                    With gratitude to Almighty God and the blessings of{" "}
                    <span className="font-medium text-obsidian">
                      {weddingConfig.couple.brideParents.value}
                    </span>{" "}
                    and{" "}
                    <span className="font-medium text-obsidian">
                      {weddingConfig.couple.groomParents.value}
                    </span>
                    , we joyfully invite you to witness and bless the Sacrament of Holy Matrimony
                    uniting{" "}
                    <span className="whitespace-nowrap font-serif text-lg text-obsidian">
                      {weddingConfig.couple.brideDisplayName.value}
                    </span>{" "}
                    and{" "}
                    <span className="whitespace-nowrap font-serif text-lg text-obsidian">
                      {weddingConfig.couple.groomDisplayName.value}
                    </span>
                    .
                  </p>

                  <div className="mt-2 flex items-center gap-2 text-[0.72rem] uppercase tracking-[0.18em] text-gold-ink">
                    <SyroMalabarCross size={16} />
                    <span>{weddingConfig.weddingSummary.parishLocation.value}</span>
                  </div>

                  {/* Honest Personalisation & Language Controls */}
                  <div className="mt-5 flex flex-wrap items-center justify-center gap-3 border-t border-linen/60 pt-5">
                    {!verifiedMode ? (
                      <Button
                        id="toggle-personalisation-preview"
                        variant="outline"
                        size="sm"
                        onClick={() => setPreviewOpen((prev) => !prev)}
                        aria-expanded={previewOpen}
                      >
                        <SlidersHorizontal className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                        Preview personalisation
                      </Button>
                    ) : null}

                    <Button
                      id="toggle-malayalam-greeting"
                      variant="ghost"
                      size="sm"
                      onClick={() => setShowMalayalam((prev) => !prev)}
                      aria-pressed={showMalayalam}
                    >
                      {showMalayalam ? "Hide Malayalam" : "Show Malayalam"}
                    </Button>
                  </div>

                  {!verifiedMode && previewOpen ? (
                    <form
                      id="personalisation-preview-form"
                      onSubmit={handleApplyPreview}
                      className="mt-3 w-full max-w-md rounded-[var(--radius-editorial)] border border-linen/80 bg-ivory p-4 text-left"
                    >
                      <p className="mb-3 text-xs leading-relaxed text-ink-muted">
                        Client-side preview only — personalised household links
                        (/invite/&lt;code&gt;) load verified salutations and RSVP seats directly
                        from Supabase.
                      </p>

                      <Input
                        id="preview-salutation-input"
                        label="Sample greeting"
                        value={draftName}
                        onChange={(e) => setDraftName(e.target.value)}
                        placeholder="e.g. Dear Family & Friends"
                        className="text-base"
                        maxLength={72}
                      />

                      <div className="mt-3">
                        <p className="mb-2 text-[0.68rem] font-medium uppercase tracking-[0.16em] text-ink-muted">
                          Sample group label
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {SAMPLE_SIDES.map((side) => (
                            <button
                              key={side}
                              type="button"
                              onClick={() => setGuestRelationshipLabel(side)}
                              className={`min-h-11 rounded-[var(--radius-editorial)] border px-3 text-[0.68rem] uppercase tracking-[0.12em] transition-colors cursor-pointer ${
                                guestRelationshipLabel === side
                                  ? "border-olive bg-olive text-ivory"
                                  : "border-linen bg-ivory-soft text-ink-muted hover:border-gold-ink"
                              }`}
                            >
                              {side}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="mt-4 flex flex-wrap gap-2">
                        <Button type="submit" variant="primary" size="sm">
                          Apply preview
                        </Button>
                        <Button
                          type="button"
                          variant="gold"
                          size="sm"
                          onClick={() => {
                            if (draftName.trim()) setGuestSalutation(draftName);
                            replayEnvelope();
                          }}
                        >
                          <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                          Replay envelope
                        </Button>
                      </div>
                    </form>
                  ) : null}
                </div>
              </div>
            </article>
          </div>
        </div>
      </div>
    </section>
  );
}
