"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { Sparkles } from "lucide-react";
import { KeralaBotanicalSprig } from "@/components/motifs/KeralaBotanicalSprig";
import { MonogramCrest } from "@/components/motifs/MonogramCrest";
import { OliveRule } from "@/components/motifs/OliveRule";
import { SyroMalabarCross } from "@/components/motifs/SyroMalabarCross";
import { WaxSealMedallion } from "@/components/motifs/WaxSealMedallion";
import { useInvitationExperience } from "@/components/providers/InvitationExperienceProvider";
import { weddingConfig } from "@/config/wedding.placeholders";
import { cn } from "@/lib/utils/cn";

gsap.registerPlugin(useGSAP);

/**
 * Full-screen cinematic cotton-paper envelope experience with bespoke sculpted
 * wax seal interaction, 3D GSAP opening choreography, loading veil,
 * Skip Intro, and Reduced-Motion compliance.
 */
export function CinematicEnvelope({ isVerified = false }: { isVerified?: boolean }) {
  const {
    envelopeState,
    envelopeReady,
    setEnvelopeState,
    skipEnvelope,
    reducedMotion,
    toggleReducedMotion,
    guestSalutation,
    guestRelationshipLabel,
  } = useInvitationExperience();

  const [introLoaded, setIntroLoaded] = useState(false);
  const isOpening = envelopeState === "opening";

  const stageRef = useRef<HTMLDivElement>(null);
  const envelopeBoxRef = useRef<HTMLDivElement>(null);
  const flapRef = useRef<HTMLDivElement>(null);
  const sealRef = useRef<HTMLButtonElement>(null);
  const letterRef = useRef<HTMLDivElement>(null);
  const sparklesRef = useRef<HTMLDivElement>(null);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);

  // Brief graceful loading veil once hydrated
  useEffect(() => {
    if (!envelopeReady || envelopeState === "revealed") return;
    const timeout = window.setTimeout(() => setIntroLoaded(true), reducedMotion ? 40 : 80);
    return () => window.clearTimeout(timeout);
  }, [envelopeReady, envelopeState, reducedMotion]);

  // Reset GSAP transforms whenever user replays the envelope
  useEffect(() => {
    if (envelopeState === "sealed") {
      if (envelopeBoxRef.current) gsap.set(envelopeBoxRef.current, { clearProps: "all" });
      if (flapRef.current) gsap.set(flapRef.current, { clearProps: "all" });
      if (sealRef.current) gsap.set(sealRef.current, { clearProps: "all" });
      if (letterRef.current) gsap.set(letterRef.current, { clearProps: "all" });
      if (stageRef.current) gsap.set(stageRef.current, { clearProps: "opacity,transform" });
    }
  }, [envelopeState]);

  // Lock body scroll & support Escape key while the envelope covers the viewport
  useEffect(() => {
    if (envelopeState === "revealed") return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        timelineRef.current?.kill();
        skipEnvelope();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [envelopeState, skipEnvelope]);

  // Subtle idle entrance when envelope becomes visible
  useGSAP(
    () => {
      if (!introLoaded || envelopeState !== "sealed" || reducedMotion) return;
      gsap.from(envelopeBoxRef.current, {
        y: 26,
        opacity: 0,
        scale: 0.96,
        duration: 0.95,
        ease: "power3.out",
        clearProps: "transform,opacity",
      });
    },
    { scope: stageRef, dependencies: [introLoaded, envelopeState, reducedMotion] },
  );

  // Clean up any running timeline on unmount
  useEffect(() => {
    return () => {
      timelineRef.current?.kill();
    };
  }, []);

  if (envelopeReady && envelopeState === "revealed") {
    return null;
  }

  const handleOpenEnvelope = () => {
    if (isOpening) return;
    setEnvelopeState("opening");

    // Subtle tactile haptic cue on supported Android devices when full motion is active
    if (
      !reducedMotion &&
      typeof navigator !== "undefined" &&
      typeof navigator.vibrate === "function"
    ) {
      navigator.vibrate(18);
    }

    if (reducedMotion) {
      gsap.to(stageRef.current, {
        opacity: 0,
        duration: 0.25,
        ease: "power1.out",
        onComplete: () => setEnvelopeState("revealed"),
      });
      return;
    }

    const tl = gsap.timeline({
      onComplete: () => setEnvelopeState("revealed"),
    });
    timelineRef.current = tl;

    // 1. Anticipation press on the wax seal & release upward
    tl.to(sealRef.current, {
      scale: 0.92,
      duration: 0.14,
      ease: "power2.in",
    })
      .to(sealRef.current, {
        scale: 1.08,
        y: -16,
        opacity: 0,
        duration: 0.42,
        ease: "power2.out",
      })
      // Subtle antique-gold dust burst
      .fromTo(
        sparklesRef.current?.querySelectorAll("[data-spark]") ?? [],
        { scale: 0, opacity: 0, x: 0, y: 0 },
        {
          scale: 1,
          opacity: 0.9,
          x: (i: number) => Math.cos((i * Math.PI * 2) / 8) * 58,
          y: (i: number) => Math.sin((i * Math.PI * 2) / 8) * 44 - 14,
          duration: 0.55,
          stagger: 0.02,
          ease: "power2.out",
        },
        "<",
      )
      .to(
        sparklesRef.current?.querySelectorAll("[data-spark]") ?? [],
        {
          opacity: 0,
          duration: 0.35,
          ease: "power1.out",
        },
        "-=0.22",
      )
      // 2. Smooth 3D hinged flap fold open
      .to(
        flapRef.current,
        {
          rotateX: -176,
          duration: 0.88,
          ease: "power2.inOut",
        },
        "-=0.58",
      )
      // Drop flap behind the rising invitation card at midpoint
      .set(flapRef.current, { zIndex: 5 }, "-=0.44")
      // 3. Nested letter slides up out of the cotton pocket
      .to(
        letterRef.current,
        {
          yPercent: -52,
          scale: 1.04,
          duration: 0.85,
          ease: "power3.out",
        },
        "-=0.28",
      )
      // 4. Lower envelope recedes while letter holds momentarily in light
      .to(
        envelopeBoxRef.current,
        {
          y: 28,
          duration: 0.85,
          ease: "power2.inOut",
        },
        "<",
      )
      // 5. Gentle pause so guest reads personalized salutation, then dissolve into hero
      .to(
        letterRef.current,
        {
          scale: 1.09,
          duration: 0.65,
          ease: "power1.inOut",
        },
        "+=0.22",
      )
      .to(
        stageRef.current,
        {
          opacity: 0,
          duration: 0.68,
          ease: "power2.inOut",
        },
        "-=0.35",
      );
  };

  const handleSkip = () => {
    timelineRef.current?.kill();
    skipEnvelope();
  };

  return (
    <div
      ref={stageRef}
      id="cinematic-envelope-overlay"
      role="dialog"
      aria-modal="true"
      aria-label="Wedding invitation envelope"
      className="dark-cinema-grain fixed inset-0 z-50 flex min-h-dvh flex-col items-center justify-between overflow-hidden px-4 py-6 sm:px-8 sm:py-8"
    >
      {/* Subtle botanical corner filigree */}
      <KeralaBotanicalSprig
        size={112}
        className="absolute left-0 top-0 h-16 w-16 text-gold-soft/20 sm:left-6 sm:top-6 sm:h-28 sm:w-28 sm:text-gold-soft/28"
      />
      <KeralaBotanicalSprig
        size={112}
        flipX
        flipY
        className="absolute bottom-0 right-0 h-16 w-16 text-gold-soft/20 sm:bottom-6 sm:right-6 sm:h-28 sm:w-28 sm:text-gold-soft/28"
      />

      {/* Loading veil before reveal */}
      {!introLoaded ? (
        <div
          id="invitation-loader"
          role="status"
          aria-live="polite"
          className="absolute inset-0 z-40 flex flex-col items-center justify-center gap-4 bg-obsidian"
        >
          <SyroMalabarCross size={34} className="text-gold-soft animate-pulse" />
          <p className="editorial-eyebrow text-gold-soft/80">Preparing your invitation…</p>
        </div>
      ) : null}

      {/* Top utility controls: Reduced motion + Skip intro */}
      <div className="relative z-30 flex w-full max-w-5xl items-center justify-between gap-3">
        <button
          id="envelope-motion-toggle"
          type="button"
          onClick={toggleReducedMotion}
          aria-pressed={reducedMotion}
          className="inline-flex min-h-11 items-center gap-2 rounded-[var(--radius-editorial)] border border-gold-soft/25 bg-obsidian-soft/65 px-3.5 text-[0.68rem] uppercase tracking-[0.16em] text-ivory/80 transition-colors hover:border-gold-soft hover:text-ivory cursor-pointer"
        >
          <Sparkles className="h-3.5 w-3.5 text-gold-soft" strokeWidth={1.5} aria-hidden="true" />
          {reducedMotion ? "Motion: Reduced" : "Motion: Full"}
        </button>

        <button
          id="envelope-skip-button"
          type="button"
          onClick={handleSkip}
          className="inline-flex min-h-11 items-center rounded-[var(--radius-editorial)] border border-gold-soft/35 bg-obsidian-soft/65 px-4 text-[0.68rem] uppercase tracking-[0.18em] text-ivory transition-colors hover:border-gold-soft hover:bg-gold-soft/15 cursor-pointer"
        >
          Skip intro
        </button>
      </div>

      {/* Center Stage: Personalised Envelope */}
      <div className="relative z-20 flex w-full flex-1 flex-col items-center justify-center gap-7 py-6 sm:gap-9">
        <div className="flex flex-col items-center gap-2 text-center">
          <p className="editorial-eyebrow text-gold-soft/85">{weddingConfig.traditionLabel}</p>
          <p className="font-serif text-xl italic text-ivory/90 sm:text-2xl">
            {guestSalutation}
          </p>
        </div>

        {/* Tactile 3D Cotton Envelope */}
        <div className="envelope-stage relative flex w-full max-w-[330px] items-center justify-center sm:max-w-[460px]">
          {/* Soft warm spotlight beneath envelope (radial-gradient avoids GPU blur overdraw on Android) */}
          <div
            className="pointer-events-none absolute -inset-x-8 -bottom-10 h-28 rounded-full"
            style={{
              background:
                "radial-gradient(ellipse at center, rgba(194,166,110,0.22) 0%, rgba(194,166,110,0) 70%)",
            }}
            aria-hidden="true"
          />

          <div
            ref={envelopeBoxRef}
            className="relative aspect-[1.45/1] w-full shadow-[var(--shadow-envelope)]"
          >
            {/* 1. Back Pocket Base & Gold Foil Liner */}
            <div className="absolute inset-0 z-10 overflow-hidden rounded-[3px] border border-linen/60 bg-[#e6dccb]">
              <div className="parchment-card absolute inset-0" />
              {/* Subtle antique inner gold rim */}
              <div className="pointer-events-none absolute inset-2 border border-gold/30" />
            </div>

            {/* 2. Nested Personalised Invitation Card (slides upward) */}
            <div
              ref={letterRef}
              className="parchment-card absolute inset-x-[6%] bottom-[6%] top-[6%] z-20 flex flex-col items-center justify-between rounded-[2px] border border-gold/55 px-4 py-4 text-center shadow-[0_12px_36px_-18px_rgba(24,25,22,0.45)] sm:px-8 sm:py-6"
            >
              <div className="pointer-events-none absolute inset-1.5 border border-gold/30" />
              <SyroMalabarCross size={18} className="text-gold-ink" />
              <div className="flex flex-col items-center gap-1">
                <p className="editorial-eyebrow text-[0.58rem] text-gold-ink sm:text-[0.62rem]">
                  You are cordially invited
                </p>
                <p className="font-serif text-lg leading-tight text-obsidian sm:text-2xl">
                  {guestSalutation}
                </p>
                <p className="text-[0.62rem] uppercase tracking-[0.18em] text-ink-muted">
                  {guestRelationshipLabel}
                </p>
              </div>
              <OliveRule className="max-w-[140px]" />
              <p className="font-serif text-xs tracking-[0.06em] text-obsidian/80 sm:text-sm">
                {weddingConfig.couple.brideDisplayName.value} &amp;{" "}
                {weddingConfig.couple.groomDisplayName.value}
              </p>
            </div>

            {/* 3. Front Envelope Pocket Flaps (Left, Right, Bottom SVG shading) */}
            <svg
              viewBox="0 0 460 317"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="pointer-events-none absolute inset-0 z-30 h-full w-full rounded-[3px]"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              {/* Left flap */}
              <polygon points="0,0 232,164 0,317" fill="#efe8db" />
              <polygon points="0,0 232,164 0,317" stroke="#cbbda6" strokeWidth="1" />
              {/* Right flap */}
              <polygon points="460,0 228,164 460,317" fill="#ebe3d4" />
              <polygon points="460,0 228,164 460,317" stroke="#cbbda6" strokeWidth="1" />
              {/* Bottom flap */}
              <polygon points="0,317 230,152 460,317" fill="#f7f3eb" />
              <path
                d="M0 317L230 152L460 317"
                stroke="#c2a66e"
                strokeOpacity="0.48"
                strokeWidth="1.1"
              />
              {/* Subtle crease shadow */}
              <path
                d="M8 313L230 157L452 313"
                stroke="#181916"
                strokeOpacity="0.06"
                strokeWidth="3"
              />
            </svg>

            {/* 4. Top Hinged Triangular Flap (3D rotateX) */}
            <div
              ref={flapRef}
              className="envelope-flap-3d pointer-events-none absolute inset-x-0 top-0 z-40 h-[56%]"
            >
              {/* Front cotton-paper exterior face */}
              <svg
                viewBox="0 0 460 178"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className="envelope-face-front absolute inset-0 h-full w-full drop-shadow-[0_10px_14px_rgba(24,25,22,0.16)]"
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                <polygon points="0,0 460,0 230,174" fill="#f5f0e6" />
                <path
                  d="M0 0L230 174L460 0"
                  stroke="#c2a66e"
                  strokeOpacity="0.58"
                  strokeWidth="1.2"
                />
                <path
                  d="M16 2L230 164L444 2"
                  stroke="#c2a66e"
                  strokeOpacity="0.22"
                  strokeWidth="0.8"
                />
              </svg>

              {/* Back antique gold-olive botanical liner visible once open */}
              <svg
                viewBox="0 0 460 178"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className="envelope-face-back absolute inset-0 h-full w-full"
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                <polygon points="0,0 460,0 230,174" fill="#3a4232" />
                <path
                  d="M22 4L230 160L438 4"
                  stroke="#c2a66e"
                  strokeOpacity="0.5"
                  strokeWidth="1"
                />
              </svg>
            </div>

            {/* 5. Gold Dust Particle Micro-Burst (static centered wrapper) */}
            <div
              className="pointer-events-none absolute inset-x-0 top-[52%] z-50 flex justify-center"
              style={{ transform: "translateY(-50%)" }}
              aria-hidden="true"
            >
              <div ref={sparklesRef} className="relative h-0 w-0">
                {Array.from({ length: 8 }).map((_, i) => (
                  <span
                    key={i}
                    data-spark
                    className="absolute -left-[3px] -top-[3px] h-1.5 w-1.5 rounded-full bg-gold-soft opacity-0"
                  />
                ))}
              </div>
            </div>

            {/* 6. Interactive Sculpted Wax Seal Trigger (static centered wrapper avoids GSAP/translate clash) */}
            <div
              className="pointer-events-none absolute inset-x-0 top-[52%] z-50 flex justify-center"
              style={{ transform: "translateY(-50%)" }}
            >
              <button
                ref={sealRef}
                id="wax-seal-open-button"
                type="button"
                onClick={handleOpenEnvelope}
                disabled={isOpening}
                aria-label="Break wax seal to open wedding invitation"
                className={cn(
                  "pointer-events-auto rounded-full transition-transform duration-300 hover:scale-105 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold-soft cursor-pointer",
                  !reducedMotion && !isOpening ? "seal-breathe" : "",
                )}
              >
                <WaxSealMedallion initials={weddingConfig.couple.monogramInitials.value} />
              </button>
            </div>
          </div>
        </div>

        {/* Instruction & Monogram Context */}
        <div className="flex flex-col items-center gap-3 text-center">
          <p className="text-xs uppercase tracking-[0.24em] text-gold-soft/90">
            {isOpening ? "Opening your invitation…" : "Tap the wax seal to open"}
          </p>
          <div className="opacity-70">
            <MonogramCrest
              initials={weddingConfig.couple.monogramInitials.value}
              size="sm"
              tone="light"
              isPlaceholder
            />
          </div>
        </div>
      </div>

      {/* Bottom subtle notice */}
      <p className="relative z-20 safe-pb text-center text-[0.68rem] tracking-[0.14em] text-ivory/50">
        {weddingConfig.brandTitle} ·{" "}
        {isVerified ? "Personalised Invitation" : "Interactive Visual Preview"}
      </p>
    </div>
  );
}
