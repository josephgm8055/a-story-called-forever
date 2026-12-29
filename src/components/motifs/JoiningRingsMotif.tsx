"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { useInvitationExperience } from "@/components/providers/InvitationExperienceProvider";
import { cn } from "@/lib/utils/cn";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/**
 * Luxury scroll-linked GSAP choreography of two sculpted wedding rings:
 * - Starts far apart with gentle tilt and a dotted golden path between them.
 * - Triggers later in the viewport (`top 76%` -> `center 24%`) with silky
 *   `scrub: 1.55` damping so guests watch the rings glide slowly together in
 *   full view before interlocking.
 * - Culminates with a solitaire diamond gleam, warm radial halo bloom, delicate
 *   multi-star sparkle burst, and a cross-fade to "Two lives · One covenant".
 */
export function JoiningRingsMotif({ className }: { className?: string }) {
  const { reducedMotion } = useInvitationExperience();
  const rootRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (!rootRef.current) return;
      const leftRing = rootRef.current.querySelector("[data-ring-left]");
      const rightRing = rootRef.current.querySelector("[data-ring-right]");
      const rightOverArc = rootRef.current.querySelector("[data-ring-right-over]");
      const solitaire = rootRef.current.querySelector("[data-ring-solitaire]");
      const guidePath = rootRef.current.querySelector("[data-ring-guide]");
      const halo = rootRef.current.querySelector("[data-ring-halo]");
      const bursts = rootRef.current.querySelectorAll("[data-ring-burst]");
      const preCaption = rootRef.current.querySelector("[data-ring-pre-caption]");
      const caption = rootRef.current.querySelector("[data-ring-caption]");
      const sideLines = rootRef.current.querySelectorAll("[data-ring-line]");

      if (!leftRing || !rightRing || !rightOverArc) return;

      if (reducedMotion) {
        gsap.set([leftRing, rightRing, rightOverArc], { x: 0, rotation: 0 });
        if (solitaire) gsap.set(solitaire, { x: 0, opacity: 1 });
        if (guidePath) gsap.set(guidePath, { opacity: 0 });
        if (halo) gsap.set(halo, { opacity: 0.55, scale: 1 });
        gsap.set(bursts, { opacity: 0.75, scale: 1 });
        if (preCaption) gsap.set(preCaption, { opacity: 0 });
        if (caption) gsap.set(caption, { opacity: 1, y: 0 });
        gsap.set(sideLines, { scaleX: 1, opacity: 0.7 });
        return;
      }

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: rootRef.current,
          start: "top 78%",
          end: "center 24%",
          scrub: 1.55,
          invalidateOnRefresh: true,
        },
      });

      // Rings glide slowly from far left/right with graceful rotation & slight arc
      tl.fromTo(
        leftRing,
        { x: -136, y: 12, rotation: -32, transformOrigin: "202px 82px" },
        { x: 0, y: 0, rotation: 0, ease: "power2.inOut", duration: 0.8 },
        0,
      )
        .fromTo(
          [rightRing, rightOverArc],
          { x: 136, y: -12, rotation: 32, transformOrigin: "258px 82px" },
          { x: 0, y: 0, rotation: 0, ease: "power2.inOut", duration: 0.8 },
          0,
        );

      if (solitaire) {
        tl.fromTo(
          solitaire,
          { x: 136, y: -12, rotation: 32, transformOrigin: "258px 82px" },
          { x: 0, y: 0, rotation: 0, ease: "power2.inOut", duration: 0.8 },
          0,
        );
      }

      if (guidePath) {
        tl.fromTo(
          guidePath,
          { opacity: 0.55, scaleX: 1, transformOrigin: "center center" },
          { opacity: 0, scaleX: 0.12, ease: "power1.in", duration: 0.65 },
          0.08,
        );
      }

      if (preCaption) {
        tl.fromTo(
          preCaption,
          { opacity: 0.78, y: 0 },
          { opacity: 0, y: -6, ease: "power1.in", duration: 0.35 },
          0.35,
        );
      }

      // Golden side hairlines unfurl outward as union completes
      tl.fromTo(
        sideLines,
        { scaleX: 0, opacity: 0 },
        { scaleX: 1, opacity: 0.72, ease: "power2.out", duration: 0.36 },
        0.66,
      );

      // Warm radial halo blooms gently right as the bands interlock
      if (halo) {
        tl.fromTo(
          halo,
          { opacity: 0, scale: 0.4, transformOrigin: "230px 82px" },
          { opacity: 0.72, scale: 1.15, ease: "power2.out", duration: 0.28 },
          0.72,
        ).to(
          halo,
          { opacity: 0.52, scale: 1.0, ease: "power1.out", duration: 0.12 },
          0.9,
        );
      }

      // Multi-sparkle diamond glint burst at interlocking point (230, 48)
      tl.fromTo(
        bursts,
        { opacity: 0, scale: 0.25, transformOrigin: "center center" },
        { opacity: 1, scale: 1.2, ease: "power2.out", stagger: 0.03, duration: 0.2 },
        0.74,
      ).to(
        bursts,
        { opacity: 0.72, scale: 0.95, ease: "power1.out", duration: 0.14 },
        0.92,
      );

      if (caption) {
        tl.fromTo(
          caption,
          { opacity: 0, y: 10 },
          { opacity: 1, y: 0, ease: "power2.out", duration: 0.24 },
          0.76,
        );
      }
    },
    { scope: rootRef, dependencies: [reducedMotion] },
  );

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      className={cn(
        "mx-auto flex max-w-3xl flex-col items-center justify-center overflow-x-clip py-6 sm:py-10",
        className,
      )}
    >
      <svg
        viewBox="0 0 460 164"
        fill="none"
        className="h-auto w-full max-w-[360px] overflow-visible sm:max-w-[490px]"
      >
        <defs>
          <linearGradient id="groom-band-gold" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#fbf1d2" />
            <stop offset="28%" stopColor="#d2b163" />
            <stop offset="58%" stopColor="#8d6a2b" />
            <stop offset="82%" stopColor="#efd89b" />
            <stop offset="100%" stopColor="#a78139" />
          </linearGradient>
          <linearGradient id="bride-band-rose-gold" x1="100%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#fcf2e4" />
            <stop offset="26%" stopColor="#dab382" />
            <stop offset="60%" stopColor="#94693a" />
            <stop offset="85%" stopColor="#f0d9b8" />
            <stop offset="100%" stopColor="#8a6234" />
          </linearGradient>
          <linearGradient id="diamond-facet" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="48%" stopColor="#f7ebd0" />
            <stop offset="100%" stopColor="#d8c390" />
          </linearGradient>
          <radialGradient id="ring-union-aura" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#f0d897" stopOpacity="0.78" />
            <stop offset="55%" stopColor="#c9a85d" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#c9a85d" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Soft radiant union halo */}
        <circle
          data-ring-halo
          cx="230"
          cy="82"
          r="76"
          fill="url(#ring-union-aura)"
          style={{ opacity: 0 }}
        />

        {/* Delicate golden dotted guide thread between separated rings */}
        <line
          data-ring-guide
          x1="126"
          y1="82"
          x2="334"
          y2="82"
          stroke="#c2a66e"
          strokeWidth="1.2"
          strokeDasharray="3 6"
          strokeLinecap="round"
        />

        {/* Side hairline flourishes unfurling when united */}
        <line
          data-ring-line
          x1="18"
          y1="82"
          x2="132"
          y2="82"
          stroke="#c2a66e"
          strokeWidth="1.1"
          style={{ transformOrigin: "132px 82px", opacity: 0 }}
        />
        <line
          data-ring-line
          x1="328"
          y1="82"
          x2="442"
          y2="82"
          stroke="#c2a66e"
          strokeWidth="1.1"
          style={{ transformOrigin: "328px 82px", opacity: 0 }}
        />

        {/* Right ring (Bride's rose-champagne band — underneath layer) */}
        <g data-ring-right>
          <circle cx="258" cy="84" r="44" stroke="rgba(24,25,22,0.14)" strokeWidth="11.5" />
          <circle cx="258" cy="82" r="44" stroke="url(#bride-band-rose-gold)" strokeWidth="8.2" />
          <circle cx="258" cy="82" r="40" stroke="#fffaf0" strokeWidth="0.95" opacity="0.78" />
          <circle cx="258" cy="82" r="48.1" stroke="#6f4f28" strokeWidth="0.55" opacity="0.4" />
        </g>

        {/* Left ring (Groom's champagne-gold band — front layer) */}
        <g data-ring-left>
          <circle cx="202" cy="84" r="44" stroke="rgba(24,25,22,0.16)" strokeWidth="11.5" />
          <circle cx="202" cy="82" r="44" stroke="url(#groom-band-gold)" strokeWidth="8.2" />
          <circle cx="202" cy="82" r="40" stroke="#fffaf0" strokeWidth="0.95" opacity="0.82" />
          <circle cx="202" cy="82" r="48.1" stroke="#664b1e" strokeWidth="0.55" opacity="0.4" />
        </g>

        {/* Exact upper-left arc of right ring passing OVER left ring at (230, 48.06) */}
        <g data-ring-right-over>
          <path
            d="M 217.20 65.52 A 44 44 0 0 1 253.40 38.24"
            stroke="url(#bride-band-rose-gold)"
            strokeWidth="8.2"
            strokeLinecap="butt"
          />
          <path
            d="M 220.91 67.02 A 40 40 0 0 1 253.82 42.22"
            stroke="#fffaf0"
            strokeWidth="0.95"
            strokeLinecap="butt"
            opacity="0.78"
          />
        </g>

        {/* Solitaire diamond crown resting gracefully on the bride's ring */}
        <g data-ring-solitaire>
          <ellipse cx="258" cy="36" rx="5.5" ry="2.2" fill="#8f6a34" opacity="0.5" />
          <polygon
            points="258,20 266,27.5 258,36.5 250,27.5"
            fill="url(#diamond-facet)"
            stroke="#b4924e"
            strokeWidth="0.9"
          />
          <polygon points="258,20 262.2,27.5 258,32.5 253.8,27.5" fill="#ffffff" opacity="0.85" />
        </g>

        {/* Sparkling starburst at top interlocking point (230, 48) */}
        <path
          data-ring-burst
          style={{ opacity: 0 }}
          d="M230 30 L232.8 45.2 L248 48 L232.8 50.8 L230 66 L227.2 50.8 L212 48 L227.2 45.2 Z"
          fill="#faecc6"
        />
        <circle
          data-ring-burst
          style={{ opacity: 0 }}
          cx="230"
          cy="48"
          r="3.8"
          fill="#ffffff"
        />
        <path
          data-ring-burst
          style={{ opacity: 0 }}
          d="M196 34 L197.4 39 L202.4 40.4 L197.4 41.8 L196 46.8 L194.6 41.8 L189.6 40.4 L194.6 39 Z"
          fill="#f2dfa9"
        />
        <path
          data-ring-burst
          style={{ opacity: 0 }}
          d="M274 22 L275.3 26.2 L279.5 27.5 L275.3 28.8 L274 33 L272.7 28.8 L268.5 27.5 L272.7 26.2 Z"
          fill="#ffffff"
        />
        <path
          data-ring-burst
          style={{ opacity: 0 }}
          d="M230 112 L231.5 116 L235.5 117.5 L231.5 119 L230 123 L228.5 119 L224.5 117.5 L228.5 116 Z"
          fill="#f4e2ad"
        />
      </svg>

      {/* Cross-fading caption */}
      <div className="relative mt-2 flex h-6 items-center justify-center">
        <p
          data-ring-pre-caption
          className="absolute whitespace-nowrap text-[0.65rem] uppercase tracking-[0.26em] text-ink-muted/75"
        >
          Scroll gently to unite
        </p>
        <p
          data-ring-caption
          style={{ opacity: 0 }}
          className="whitespace-nowrap font-serif text-xs uppercase tracking-[0.28em] text-gold-ink sm:text-[0.76rem]"
        >
          Two lives · One covenant
        </p>
      </div>
    </div>
  );
}
