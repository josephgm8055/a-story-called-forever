"use client";

import { useRef } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { ArrowDown, RotateCcw, Volume2 } from "lucide-react";
import { OliveRule } from "@/components/motifs/OliveRule";
import { SyroMalabarCross } from "@/components/motifs/SyroMalabarCross";
import { useInvitationExperience } from "@/components/providers/InvitationExperienceProvider";
import { EditorialImage } from "@/components/ui/EditorialImage";
import { buttonClasses } from "@/components/ui/Button";
import { weddingConfig } from "@/config/wedding.placeholders";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/**
 * Full-screen art-directed couple photograph hero with GSAP masked typography
 * reveal, subtle scroll parallax, voice-note launcher, and envelope replay.
 */
export function CoupleHero() {
  const {
    envelopeState,
    reducedMotion,
    replayEnvelope,
    setAudioDrawerOpen,
    guestSalutation,
  } = useInvitationExperience();

  const sectionRef = useRef<HTMLElement>(null);
  const mediaWrapRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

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
        { y: 26, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.9,
          stagger: 0.1,
          clearProps: "transform,opacity",
        },
      );

      // Gentle editorial parallax on scroll (desktop & capable mobile)
      gsap.to(mediaWrapRef.current, {
        yPercent: 10,
        scale: 1.05,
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

  return (
    <section
      ref={sectionRef}
      id="hero"
      aria-label="Wedding invitation hero"
      className="relative flex min-h-[100svh] w-full flex-col justify-end overflow-hidden bg-obsidian text-ivory"
    >
      {/* Art-directed responsive editorial artwork: portrait on mobile, wide on desktop */}
      <div
        ref={mediaWrapRef}
        className="pointer-events-none absolute inset-0 h-full w-full will-change-transform"
      >
        <div className="block h-full w-full md:hidden">
          <EditorialImage
            src={weddingConfig.media.heroPortrait.src}
            alt={weddingConfig.media.heroPortrait.alt}
            fill
            priority
            sizes="100vw"
            fallbackLabel="Couple portrait artwork"
            fallbackTone="dark"
            wrapperClassName="h-full w-full"
            className="object-cover object-[50%_38%]"
          />
        </div>
        <div className="hidden h-full w-full md:block">
          <EditorialImage
            src={weddingConfig.media.heroLandscape.src}
            alt={weddingConfig.media.heroLandscape.alt}
            fill
            priority
            sizes="100vw"
            fallbackLabel="Couple courtyard artwork"
            fallbackTone="dark"
            wrapperClassName="h-full w-full"
            className="object-cover object-[50%_46%]"
          />
        </div>
      </div>

      {/* Crafted warm obsidian tonal scrim for crisp WCAG AA+ contrast */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "linear-gradient(180deg, rgba(24,25,22,0.56) 0%, rgba(24,25,22,0.28) 34%, rgba(24,25,22,0.62) 56%, rgba(24,25,22,0.82) 76%, rgba(24,25,22,0.94) 100%)",
        }}
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute inset-0 ring-1 ring-inset ring-gold-soft/20 m-3 sm:m-5"
        aria-hidden="true"
      />

      {/* Editorial Foreground Content */}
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
          <p className="font-serif text-[clamp(1.35rem,3.6vw,2.2rem)] tracking-[0.04em] text-ivory/95">
            {weddingConfig.couple.brideDisplayName.value}
            <span className="mx-3 font-serif italic text-gold-soft">&amp;</span>
            {weddingConfig.couple.groomDisplayName.value}
          </p>
          <p className="text-xs uppercase tracking-[0.22em] text-ivory/80">
            {weddingConfig.weddingSummary.dateLabel.value} ·{" "}
            {weddingConfig.weddingSummary.parishLocation.value}
          </p>
          <p className="mt-0.5 text-xs italic text-gold-soft/90">
            Prepared for {guestSalutation}
          </p>
        </div>

        {/* Action Row — All Functional */}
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
            Voice preview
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

        {/* Scroll Cue + Honest Artwork Caption */}
        <div data-hero-line className="mt-8 flex w-full flex-col items-center gap-3">
          <a
            href="#invitation"
            aria-label="Scroll to personalised invitation"
            className="inline-flex flex-col items-center gap-1.5 text-gold-soft/80 transition-colors hover:text-gold-soft"
          >
            <ArrowDown
              className={reducedMotion ? "h-4 w-4" : "scroll-cue-line h-4 w-4"}
              strokeWidth={1.3}
              aria-hidden="true"
            />
          </a>
          <p className="text-[0.65rem] uppercase tracking-[0.16em] text-ivory/50">
            Editorial preview artwork · Replace with couple photograph
          </p>
        </div>
      </div>
    </section>
  );
}
