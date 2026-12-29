"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { getImageProps } from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { ArrowDown, RotateCcw, Volume2 } from "lucide-react";
import { OliveRule } from "@/components/motifs/OliveRule";
import { SanctuarySilhouetteFallback } from "@/components/motifs/SanctuarySilhouetteFallback";
import { SyroMalabarCross } from "@/components/motifs/SyroMalabarCross";
import { useInvitationExperience } from "@/components/providers/InvitationExperienceProvider";
import { buttonClasses } from "@/components/ui/Button";
import { weddingConfig } from "@/config/wedding.placeholders";
import { getCouplePresentation } from "@/lib/couple/presentation";
import type { HouseholdSide } from "@/lib/dal/types";
import type { InviteEventScope } from "@/types/domain";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/**
 * Full-screen couple hero with masked typography reveal, subtle scroll
 * parallax, scoped Engagement / Wedding date lines, and voice-note launcher.
 * Uses `<picture>` + `getImageProps` so mobile devices download strictly ONE image.
 */
export function CoupleHero({
  eventScope = "both",
  initialSalutation,
  side = "mutual",
}: {
  eventScope?: InviteEventScope;
  initialSalutation?: string;
  side?: HouseholdSide;
}) {
  const {
    envelopeState,
    reducedMotion,
    replayEnvelope,
    setAudioDrawerOpen,
    guestSalutation,
  } = useInvitationExperience();

  const displayedSalutation = initialSalutation?.trim() || guestSalutation;
  const couple = getCouplePresentation(side);

  const [imageFailed, setImageFailed] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);
  const mediaWrapRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  const { props: desktopProps } = getImageProps({
    alt: weddingConfig.media.heroLandscape.alt,
    src: weddingConfig.media.heroLandscape.src,
    fill: true,
    sizes: "100vw",
    quality: 80,
  });
  const { props: mobileProps } = getImageProps({
    alt: weddingConfig.media.heroPortrait.alt,
    src: weddingConfig.media.heroPortrait.src,
    fill: true,
    sizes: "100vw",
    quality: 78,
    priority: true,
  });

  useGSAP(
    () => {
      if (envelopeState !== "revealed") return;

      if (reducedMotion) {
        gsap.set("[data-hero-line]", { yPercent: 0, opacity: 1 });
        return;
      }

      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
      tl.fromTo(
        "[data-hero-line]",
        { y: 20, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.7,
          stagger: 0.08,
          clearProps: "transform,opacity",
        },
      );

      gsap.to(mediaWrapRef.current, {
        yPercent: 8,
        scale: 1.04,
        ease: "none",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top top",
          end: "bottom top",
          scrub: true,
        },
      });
    },
    { scope: sectionRef, dependencies: [envelopeState, reducedMotion] },
  );

  const dateLine =
    eventScope === "engagement"
      ? `${weddingConfig.weddingSummary.engagementDateLabel.value} · ${weddingConfig.weddingSummary.engagementParishLocation.value}`
      : eventScope === "wedding"
        ? `${weddingConfig.weddingSummary.dateLabel.value} · ${weddingConfig.weddingSummary.parishLocation.value}`
        : `${weddingConfig.weddingSummary.bothDatesLabel.value} · Mannar & Nambiyakulam`;

  return (
    <section
      ref={sectionRef}
      id="hero"
      aria-label="Wedding invitation hero"
      className="relative flex min-h-[100svh] w-full flex-col justify-end overflow-hidden bg-obsidian text-ivory"
    >
      <div
        ref={mediaWrapRef}
        className="pointer-events-none absolute inset-0 h-full w-full will-change-transform"
      >
        {imageFailed ? (
          <SanctuarySilhouetteFallback
            label="Couple portrait"
            tone="dark"
            className="absolute inset-0"
          />
        ) : (
          <picture className="block h-full w-full">
            <source media="(min-width: 768px)" srcSet={desktopProps.srcSet} />
            <img
              {...mobileProps}
              alt={weddingConfig.media.heroPortrait.alt}
              fetchPriority="high"
              decoding="async"
              onError={() => setImageFailed(true)}
              className="h-full w-full object-cover object-[50%_20%] md:object-[50%_16%]"
            />
          </picture>
        )}
      </div>

      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "linear-gradient(180deg, rgba(24,25,22,0.68) 0%, rgba(24,25,22,0.46) 34%, rgba(24,25,22,0.68) 56%, rgba(24,25,22,0.84) 76%, rgba(24,25,22,0.95) 100%)",
        }}
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute inset-0 m-3 ring-1 ring-inset ring-gold-soft/20 sm:m-5"
        aria-hidden="true"
      />

      <div
        ref={contentRef}
        className="relative z-10 mx-auto flex w-full max-w-5xl flex-col items-center px-6 pb-10 pt-28 text-center sm:px-10 sm:pb-14 sm:pt-32"
      >
        <div data-hero-line className="mb-3 flex flex-col items-center gap-2.5">
          <SyroMalabarCross size={24} className="text-gold-soft drop-shadow-[0_2px_10px_rgba(0,0,0,0.65)]" />
          <p className="editorial-eyebrow text-gold-soft drop-shadow-[0_2px_10px_rgba(0,0,0,0.75)]">
            {weddingConfig.traditionLabel}
          </p>
        </div>

        <h1
          data-hero-line
          className="font-serif text-[clamp(2.6rem,7.2vw,5.4rem)] leading-[1.01] tracking-[0.005em] text-ivory drop-shadow-[0_4px_24px_rgba(0,0,0,0.45)]"
        >
          {weddingConfig.brandTitle}
        </h1>

        <div data-hero-line className="my-4 w-full max-w-xs">
          <OliveRule tone="light" />
        </div>

        <div data-hero-line className="flex flex-col items-center gap-1.5">
          <p className="flex flex-col items-center font-serif text-[clamp(1.45rem,3.6vw,2.2rem)] leading-tight tracking-[0.04em] text-ivory/95 sm:flex-row sm:gap-3">
            <span className="whitespace-nowrap">{couple.firstName}</span>
            <span className="font-serif text-lg italic text-gold-soft sm:text-[1em]">&amp;</span>
            <span className="whitespace-nowrap">{couple.secondName}</span>
          </p>
          <p className="text-xs uppercase tracking-[0.2em] text-ivory/85">
            {dateLine}
          </p>
          <div className="mt-3 inline-flex max-w-full flex-col items-center gap-0.5 rounded-full border border-gold-soft/45 bg-obsidian/55 px-6 py-2.5 shadow-[0_12px_32px_-12px_rgba(0,0,0,0.65)] backdrop-blur-md">
            <span className="text-[0.58rem] font-medium uppercase tracking-[0.26em] text-gold-soft/90">
              Cordially Welcoming
            </span>
            <span className="font-serif text-[clamp(1.15rem,3.2vw,1.5rem)] leading-tight text-ivory">
              {displayedSalutation}
            </span>
          </div>
        </div>

        <div
          data-hero-line
          className="mt-7 flex w-full max-w-md flex-col items-center justify-center gap-3 sm:max-w-none sm:flex-row sm:gap-3.5"
        >
          <Link
            id="hero-view-invitation"
            href="#invitation"
            className={buttonClasses({
              variant: "dark",
              size: "md",
              className: "w-full sm:w-auto",
            })}
          >
            Read invitation
          </Link>

          <button
            id="hero-open-audio"
            type="button"
            onClick={() => setAudioDrawerOpen(true)}
            className={buttonClasses({
              variant: "outline",
              size: "md",
              className:
                "w-full border-gold-soft/55 bg-obsidian/45 text-ivory backdrop-blur-sm hover:border-gold-soft hover:bg-obsidian/70 hover:text-gold-soft sm:w-auto",
            })}
          >
            <Volume2 className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
            Voice invitation
          </button>

          <button
            id="hero-replay-envelope"
            type="button"
            onClick={replayEnvelope}
            className="inline-flex min-h-11 items-center justify-center gap-2 px-4 text-[0.72rem] font-medium uppercase tracking-[0.18em] text-ivory/80 transition-colors hover:text-gold-soft cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
            Replay envelope
          </button>
        </div>

        <div data-hero-line className="mt-8 flex w-full flex-col items-center gap-3">
          <a
            href="#invitation"
            aria-label="Scroll to personalised invitation"
            className="inline-flex min-h-11 min-w-11 flex-col items-center justify-center gap-1.5 text-gold-soft/80 transition-colors hover:text-gold-soft"
          >
            <ArrowDown
              className={reducedMotion ? "h-4 w-4" : "scroll-cue-line h-4 w-4"}
              strokeWidth={1.3}
              aria-hidden="true"
            />
          </a>
          <p className="font-serif text-xs italic tracking-[0.06em] text-ivory/70">
            “{weddingConfig.verses.hero.text}” — {weddingConfig.verses.hero.reference}
          </p>
        </div>
      </div>
    </section>
  );
}
