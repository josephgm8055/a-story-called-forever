"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { Sparkles } from "lucide-react";
import { KeralaBotanicalSprig } from "@/components/motifs/KeralaBotanicalSprig";
import { MonogramCrest } from "@/components/motifs/MonogramCrest";
import { OliveRule } from "@/components/motifs/OliveRule";
import { SyroMalabarCross } from "@/components/motifs/SyroMalabarCross";
import { WaxSealMedallion } from "@/components/motifs/WaxSealMedallion";
import { useInvitationExperience } from "@/components/providers/InvitationExperienceProvider";
import { weddingConfig } from "@/config/wedding.placeholders";
import { getCouplePresentation } from "@/lib/couple/presentation";
import type { HouseholdSide } from "@/lib/dal/types";
import { cn } from "@/lib/utils/cn";
import type { InviteEventScope } from "@/types/domain";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const AUTO_OPEN_SECONDS = 5;

/**
 * Full-screen cinematic cotton-paper envelope experience with bespoke sculpted
 * wax seal interaction, 5-second auto-open countdown ring, full 100% card
 * extraction choreography (letter clears pocket rim, flips to front z-layer,
 * centers full-size with golden sheen while pocket recedes), Skip Intro, and
 * Reduced-Motion compliance.
 */
export function CinematicEnvelope({
  isVerified = false,
  eventScope = "both",
  initialSalutation,
  initialRelationshipLabel,
  side = "mutual",
}: {
  isVerified?: boolean;
  eventScope?: InviteEventScope;
  initialSalutation?: string;
  initialRelationshipLabel?: string;
  side?: HouseholdSide;
}) {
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

  const displayedSalutation = initialSalutation?.trim() || guestSalutation;
  const displayedRelationship = initialRelationshipLabel?.trim() || guestRelationshipLabel;
  const couple = getCouplePresentation(side);

  const [introLoaded, setIntroLoaded] = useState(false);
  const [countdownSec, setCountdownSec] = useState(AUTO_OPEN_SECONDS);
  const isOpening = envelopeState === "opening";

  const stageRef = useRef<HTMLDivElement>(null);
  const envelopeBoxRef = useRef<HTMLDivElement>(null);
  const pocketBackRef = useRef<HTMLDivElement>(null);
  const pocketFrontRef = useRef<SVGSVGElement>(null);
  const flapRef = useRef<HTMLDivElement>(null);
  const sealRef = useRef<HTMLButtonElement>(null);
  const sealRingRef = useRef<HTMLDivElement>(null);
  const letterRef = useRef<HTMLDivElement>(null);
  const sheenRef = useRef<HTMLDivElement>(null);
  const sparklesRef = useRef<HTMLDivElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);
  const autoOpenTimerRef = useRef<number | null>(null);
  const autoTickRef = useRef<number | null>(null);

  const clearAutoTimers = useCallback(() => {
    if (autoOpenTimerRef.current !== null) {
      window.clearTimeout(autoOpenTimerRef.current);
      autoOpenTimerRef.current = null;
    }
    if (autoTickRef.current !== null) {
      window.clearInterval(autoTickRef.current);
      autoTickRef.current = null;
    }
  }, []);

  // Brief graceful loading veil once hydrated
  useEffect(() => {
    if (!envelopeReady || envelopeState === "revealed") return;
    const timeout = window.setTimeout(() => setIntroLoaded(true), reducedMotion ? 40 : 80);
    return () => window.clearTimeout(timeout);
  }, [envelopeReady, envelopeState, reducedMotion]);

  // Reset GSAP transforms cleanly whenever user replays the envelope
  useEffect(() => {
    if (envelopeState === "sealed") {
      if (envelopeBoxRef.current) gsap.set(envelopeBoxRef.current, { clearProps: "all" });
      if (pocketBackRef.current) gsap.set(pocketBackRef.current, { clearProps: "all" });
      if (pocketFrontRef.current) gsap.set(pocketFrontRef.current, { clearProps: "all" });
      if (flapRef.current) gsap.set(flapRef.current, { clearProps: "all" });
      if (sealRef.current) gsap.set(sealRef.current, { clearProps: "all" });
      if (sealRingRef.current) gsap.set(sealRingRef.current, { clearProps: "all" });
      if (letterRef.current) gsap.set(letterRef.current, { clearProps: "all" });
      if (sheenRef.current) gsap.set(sheenRef.current, { clearProps: "all" });
      if (glowRef.current) gsap.set(glowRef.current, { clearProps: "all" });
      if (stageRef.current) gsap.set(stageRef.current, { clearProps: "opacity,transform" });
    } else if (envelopeState === "revealed") {
      const refreshId = window.setTimeout(() => ScrollTrigger.refresh(), 140);
      return () => window.clearTimeout(refreshId);
    }
  }, [envelopeState]);

  const handleOpenEnvelope = useCallback((fromUserGesture = false) => {
    clearAutoTimers();
    if (envelopeState !== "sealed") return;
    setEnvelopeState("opening");

    // Subtle tactile haptic cue strictly on manual tap (avoids Chromium intervention on auto-open)
    if (
      fromUserGesture &&
      !reducedMotion &&
      typeof navigator !== "undefined" &&
      typeof navigator.vibrate === "function"
    ) {
      navigator.vibrate(20);
    }

    if (reducedMotion) {
      gsap.to(stageRef.current, {
        opacity: 0,
        duration: 0.28,
        ease: "power1.out",
        onComplete: () => setEnvelopeState("revealed"),
      });
      return;
    }

    const tl = gsap.timeline({
      onComplete: () => setEnvelopeState("revealed"),
    });
    timelineRef.current = tl;

    // Act 1: Wax seal anticipation press, glow flare & antique-gold shimmer burst
    tl.to(sealRingRef.current, { opacity: 0, scale: 1.15, duration: 0.18, ease: "power2.out" })
      .to(
        sealRef.current,
        {
          scale: 0.88,
          duration: 0.13,
          ease: "power2.in",
        },
        "<",
      )
      .to(sealRef.current, {
        scale: 1.14,
        y: -20,
        rotation: 8,
        opacity: 0,
        duration: 0.44,
        ease: "power2.out",
      })
      .fromTo(
        glowRef.current,
        { opacity: 0, scale: 0.5 },
        { opacity: 0.85, scale: 1.75, duration: 0.55, ease: "power2.out" },
        "<",
      )
      .to(glowRef.current, { opacity: 0, duration: 0.45, ease: "power1.out" }, "-=0.22")
      .fromTo(
        sparklesRef.current?.querySelectorAll("[data-spark]") ?? [],
        { scale: 0, opacity: 0, x: 0, y: 0 },
        {
          scale: (i: number) => (i % 2 === 0 ? 1.25 : 0.85),
          opacity: 0.95,
          x: (i: number) => Math.cos((i * Math.PI * 2) / 14) * (i % 2 === 0 ? 84 : 56),
          y: (i: number) => Math.sin((i * Math.PI * 2) / 14) * (i % 2 === 0 ? 64 : 42) - 18,
          duration: 0.72,
          stagger: 0.015,
          ease: "power3.out",
        },
        "-=0.78",
      )
      .to(
        sparklesRef.current?.querySelectorAll("[data-spark]") ?? [],
        { opacity: 0, duration: 0.4, ease: "power1.out" },
        "-=0.3",
      )
      // Act 2: Smooth 3D hinged flap unfolds fully to -180° revealing olive-gold liner
      .to(
        flapRef.current,
        {
          rotateX: -180,
          duration: 0.82,
          ease: "power2.inOut",
        },
        "-=0.92",
      )
      .set(flapRef.current, { zIndex: 5 }, "-=0.41")
      // Act 3: Letter extracts 100% completely clear ABOVE the envelope pocket rim
      // (pocket drops downward simultaneously so the bottom edge clears completely even on 360px phones)
      .to(
        letterRef.current,
        {
          yPercent: -82,
          rotation: -1.2,
          duration: 0.78,
          ease: "power3.out",
        },
        "-=0.18",
      )
      .to(
        [pocketBackRef.current, pocketFrontRef.current, flapRef.current],
        {
          y: 112,
          scale: 0.93,
          duration: 0.78,
          ease: "power2.inOut",
        },
        "<",
      )
      // Act 4: Z-layer handoff — extracted card floats in FRONT of the pocket, glides back to dead center
      .set(letterRef.current, { zIndex: 60 })
      .to(letterRef.current, {
        yPercent: -4,
        rotation: 0,
        scale: 1.15,
        duration: 0.82,
        ease: "power3.inOut",
      })
      .to(
        [pocketBackRef.current, pocketFrontRef.current, flapRef.current],
        {
          y: 220,
          scale: 0.84,
          opacity: 0,
          duration: 0.74,
          ease: "power2.in",
        },
        "<",
      )
      // Golden diagonal satin light sheen sweeping across the full revealed card
      .fromTo(
        sheenRef.current,
        { xPercent: -140, opacity: 0 },
        { xPercent: 180, opacity: 0.65, duration: 0.9, ease: "power2.inOut" },
        "-=0.35",
      )
      .to(sheenRef.current, { opacity: 0, duration: 0.2 }, "-=0.15")
      // Act 5: Generous pause so guest reads full card (couple names & salutation), then dissolve into Hero
      .to(
        letterRef.current,
        {
          yPercent: -10,
          scale: 1.21,
          duration: 0.56,
          ease: "power2.in",
        },
        "+=0.85",
      )
      .to(
        stageRef.current,
        {
          opacity: 0,
          duration: 0.58,
          ease: "power2.inOut",
        },
        "-=0.32",
      );
  }, [clearAutoTimers, envelopeState, reducedMotion, setEnvelopeState]);

  // 5-second auto-open countdown once envelope finishes hydrating/loading
  useEffect(() => {
    if (!envelopeReady || !introLoaded || envelopeState !== "sealed") {
      clearAutoTimers();
      return;
    }

    const startMs = Date.now();
    const resetTimer = window.setTimeout(() => setCountdownSec(AUTO_OPEN_SECONDS), 0);
    autoTickRef.current = window.setInterval(() => {
      const elapsedSec = Math.floor((Date.now() - startMs) / 1000);
      setCountdownSec(Math.max(0, AUTO_OPEN_SECONDS - elapsedSec));
    }, 250);

    autoOpenTimerRef.current = window.setTimeout(() => {
      handleOpenEnvelope(false);
    }, AUTO_OPEN_SECONDS * 1000);

    return () => {
      window.clearTimeout(resetTimer);
      clearAutoTimers();
    };
  }, [envelopeReady, introLoaded, envelopeState, handleOpenEnvelope, clearAutoTimers]);

  // Lock body scroll & support Escape key while the envelope covers the viewport
  useEffect(() => {
    if (envelopeState === "revealed") return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        clearAutoTimers();
        timelineRef.current?.kill();
        skipEnvelope();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [envelopeState, skipEnvelope, clearAutoTimers]);

  // Subtle idle entrance when envelope becomes visible
  useGSAP(
    () => {
      if (!introLoaded || envelopeState !== "sealed" || reducedMotion) return;
      gsap.from(envelopeBoxRef.current, {
        y: 28,
        opacity: 0,
        scale: 0.95,
        duration: 0.9,
        ease: "power3.out",
        clearProps: "transform,opacity",
      });
    },
    { scope: stageRef, dependencies: [introLoaded, envelopeState, reducedMotion] },
  );

  // Clean up running timeline on unmount
  useEffect(() => {
    return () => {
      clearAutoTimers();
      timelineRef.current?.kill();
    };
  }, [clearAutoTimers]);

  if (envelopeReady && envelopeState === "revealed") {
    return null;
  }

  const handleSkip = () => {
    clearAutoTimers();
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
          className="absolute inset-0 z-[80] flex flex-col items-center justify-center gap-4 bg-obsidian"
        >
          <SyroMalabarCross size={34} className="text-gold-soft animate-pulse" />
          <p className="editorial-eyebrow text-gold-soft/80">Preparing your invitation…</p>
        </div>
      ) : null}

      {/* Top utility controls: remain above z-60 extracted card */}
      <div className="relative z-[70] flex w-full max-w-5xl items-center justify-between gap-3">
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
        <div
          className={cn(
            "flex flex-col items-center gap-2 text-center transition-opacity duration-500",
            isOpening ? "opacity-0" : "opacity-100",
          )}
        >
          <p className="editorial-eyebrow text-gold-soft/85">{weddingConfig.traditionLabel}</p>
          {displayedSalutation ? (
            <p className="font-serif text-xl italic text-ivory/90 sm:text-2xl">
              {displayedSalutation}
            </p>
          ) : null}
        </div>

        {/* Tactile 3D Cotton Envelope */}
        <div className="envelope-stage relative flex w-full max-w-[328px] items-center justify-center sm:max-w-[460px]">
          {/* Soft warm spotlight beneath envelope */}
          <div
            className="pointer-events-none absolute -inset-x-8 -bottom-10 h-28 rounded-full"
            style={{
              background:
                "radial-gradient(ellipse at center, rgba(194,166,110,0.26) 0%, rgba(194,166,110,0) 70%)",
            }}
            aria-hidden="true"
          />

          <div
            ref={envelopeBoxRef}
            className="relative aspect-[1.45/1] w-full overflow-visible"
          >
            {/* 1. Back Pocket Base & Gold Foil Liner (recedes independently) */}
            <div
              ref={pocketBackRef}
              className="absolute inset-0 z-10 overflow-hidden rounded-[3px] border border-linen/60 bg-[#e6dccb] shadow-[var(--shadow-envelope)]"
            >
              <div className="parchment-card absolute inset-0" />
              <div className="pointer-events-none absolute inset-2 border border-gold/30" />
            </div>

            {/* 2. Nested Full Invitation Card (extracts 100% clear above rim, flips to z-60, centers cleanly!) */}
            <div
              ref={letterRef}
              className="parchment-card absolute inset-x-[4%] bottom-[4%] top-[4%] z-20 flex flex-col items-center justify-between overflow-hidden rounded-[3px] border border-gold/70 px-4 py-3.5 text-center shadow-[0_24px_60px_-20px_rgba(0,0,0,0.55)] sm:px-8 sm:py-5"
            >
              {/* Diagonal satin light sheen layer */}
              <div
                ref={sheenRef}
                aria-hidden="true"
                className="pointer-events-none absolute -inset-y-8 left-0 w-1/2 -skew-x-24 opacity-0"
                style={{
                  background:
                    "linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,244,210,0.65) 50%, rgba(255,255,255,0) 100%)",
                }}
              />
              <div className="pointer-events-none absolute inset-1.5 border border-gold/35" />
              <SyroMalabarCross size={18} className="text-gold-ink" />
              <div className="relative z-10 flex flex-col items-center gap-0.5 sm:gap-1">
                <p className="editorial-eyebrow text-[0.52rem] text-gold-ink sm:text-[0.6rem]">
                  Together with their families
                </p>
                <p className="font-serif text-[1.12rem] leading-tight text-obsidian sm:text-[1.6rem]">
                  {couple.firstName}
                  <span className="mx-1.5 italic text-gold-ink">&amp;</span>
                  {couple.secondName}
                </p>
                {displayedSalutation ? (
                  <p className="mt-0.5 font-serif text-xs italic text-ink-muted sm:text-sm">
                    {displayedSalutation} · {displayedRelationship}
                  </p>
                ) : null}
              </div>
              <OliveRule className="max-w-[140px]" />
              <p className="text-[0.55rem] uppercase tracking-[0.16em] text-gold-ink sm:text-[0.62rem]">
                {eventScope === "engagement"
                  ? "16 January 2027 · St. Mary's Mount Church · Mannar"
                  : eventScope === "wedding"
                    ? "23 January 2027 · St. Thomas Mount Church · Nambiyakulam"
                    : "16 & 23 January 2027 · Mannar & Nambiyakulam"}
              </p>
            </div>

            {/* 3. Front Envelope Pocket Flaps (Left, Right, Bottom SVG shading — recedes independently) */}
            <svg
              ref={pocketFrontRef}
              viewBox="0 0 460 317"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="pointer-events-none absolute inset-0 z-30 h-full w-full rounded-[3px]"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <polygon points="0,0 232,164 0,317" fill="#efe8db" />
              <polygon points="0,0 232,164 0,317" stroke="#cbbda6" strokeWidth="1" />
              <polygon points="460,0 228,164 460,317" fill="#ebe3d4" />
              <polygon points="460,0 228,164 460,317" stroke="#cbbda6" strokeWidth="1" />
              <polygon points="0,317 230,152 460,317" fill="#f7f3eb" />
              <path
                d="M0 317L230 152L460 317"
                stroke="#c2a66e"
                strokeOpacity="0.52"
                strokeWidth="1.2"
              />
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
                  strokeOpacity="0.62"
                  strokeWidth="1.3"
                />
                <path
                  d="M16 2L230 164L444 2"
                  stroke="#c2a66e"
                  strokeOpacity="0.24"
                  strokeWidth="0.8"
                />
              </svg>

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
                  strokeOpacity="0.58"
                  strokeWidth="1.1"
                />
              </svg>
            </div>

            {/* 5. Warm Golden Light Flare & Gold Dust Particle Burst */}
            <div
              className="pointer-events-none absolute inset-x-0 top-[52%] z-50 flex justify-center"
              style={{ transform: "translateY(-50%)" }}
              aria-hidden="true"
            >
              <div
                ref={glowRef}
                className="absolute -left-16 -top-16 h-32 w-32 rounded-full opacity-0"
                style={{
                  background:
                    "radial-gradient(circle, rgba(248,225,155,0.85) 0%, rgba(194,166,110,0.35) 45%, rgba(194,166,110,0) 75%)",
                }}
              />
              <div ref={sparklesRef} className="relative h-0 w-0">
                {Array.from({ length: 14 }).map((_, i) => (
                  <span
                    key={i}
                    data-spark
                    className={cn(
                      "absolute -left-[3px] -top-[3px] rounded-full opacity-0",
                      i % 2 === 0 ? "h-2 w-2 bg-amber-200" : "h-1.5 w-1.5 bg-gold-soft",
                    )}
                  />
                ))}
              </div>
            </div>

            {/* 6. Interactive Wax Seal + Delicate 5-Second Auto-Open Progress Ring */}
            <div
              className="pointer-events-none absolute inset-x-0 top-[52%] z-50 flex items-center justify-center"
              style={{ transform: "translateY(-50%)" }}
            >
              {/* Animated SVG countdown ring surrounding the wax seal */}
              <div
                ref={sealRingRef}
                aria-hidden="true"
                className="pointer-events-none absolute flex items-center justify-center"
              >
                {introLoaded && !isOpening ? (
                  <svg
                    key={`ring-${envelopeState}`}
                    viewBox="0 0 100 100"
                    className="h-[104px] w-[104px] -rotate-90 sm:h-[118px] sm:w-[118px]"
                  >
                    <circle
                      cx="50"
                      cy="50"
                      r="44"
                      fill="none"
                      stroke="#dfd0ae"
                      strokeOpacity="0.24"
                      strokeWidth="2"
                    />
                    <circle
                      cx="50"
                      cy="50"
                      r="44"
                      fill="none"
                      stroke="#e6c881"
                      strokeWidth="2.4"
                      strokeLinecap="round"
                      className={reducedMotion ? undefined : "envelope-auto-ring"}
                    />
                  </svg>
                ) : null}
              </div>

              <button
                ref={sealRef}
                id="wax-seal-open-button"
                type="button"
                onClick={() => handleOpenEnvelope(true)}
                disabled={isOpening}
                aria-label="Break wax seal to open wedding invitation"
                className={cn(
                  "pointer-events-auto rounded-full transition-transform duration-300 hover:scale-105 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold-soft cursor-pointer",
                  !reducedMotion && !isOpening ? "seal-breathe" : "",
                )}
              >
                <WaxSealMedallion initials={couple.monogram} />
              </button>
            </div>
          </div>
        </div>

        {/* Instruction, Auto-Open Countdown & Real Monogram */}
        <div
          className={cn(
            "flex flex-col items-center gap-3 text-center transition-opacity duration-500",
            isOpening ? "opacity-0" : "opacity-100",
          )}
        >
          <p className="text-xs uppercase tracking-[0.22em] text-gold-soft/95">
            {isOpening
              ? "Opening your invitation…"
              : countdownSec > 0
                ? `Tap wax seal · Opening in ${countdownSec}s`
                : "Opening your invitation…"}
          </p>
          <div className="opacity-80">
            <MonogramCrest
              initials={couple.monogram}
              size="sm"
              tone="light"
            />
          </div>
        </div>
      </div>

      {/* Bottom subtle notice */}
      <p className="relative z-20 safe-pb text-center text-[0.68rem] tracking-[0.14em] text-ivory/50">
        {weddingConfig.brandTitle} ·{" "}
        {isVerified ? "Personalised Invitation" : couple.pairLabel}
      </p>
    </div>
  );
}
