"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { useInvitationExperience } from "@/components/providers/InvitationExperienceProvider";
import { cn } from "@/lib/utils/cn";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/**
 * Prominent scroll-linked GSAP animation of two champagne-gold wedding rings:
 * wide apart when the section first enters view, gliding inward and tilting
 * together continuously as the user scrolls down until they interlock with a
 * soft diamond glint in the center.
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
      const glint = rootRef.current.querySelector("[data-ring-glint]");
      const halo = rootRef.current.querySelector("[data-ring-halo]");
      const caption = rootRef.current.querySelector("[data-ring-caption]");
      const leftLine = rootRef.current.querySelector("[data-line-left]");
      const rightLine = rootRef.current.querySelector("[data-line-right]");

      if (!leftRing || !rightRing || !rightOverArc || !glint) return;

      if (reducedMotion) {
        gsap.set([leftRing, rightRing, rightOverArc], { x: 0, rotation: 0 });
        gsap.set(glint, { opacity: 0.65, scale: 1 });
        if (halo) gsap.set(halo, { opacity: 0.45, scale: 1 });
        if (caption) gsap.set(caption, { opacity: 1, y: 0 });
        if (leftLine && rightLine) gsap.set([leftLine, rightLine], { scaleX: 1, opacity: 0.65 });
        return;
      }

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: rootRef.current,
          start: "top 95%",
          end: "center 46%",
          scrub: 0.45,
          invalidateOnRefresh: true,
        },
      });

      tl.fromTo(
        leftRing,
        { x: -115, rotation: -22, transformOrigin: "184px 70px" },
        { x: 0, rotation: 0, ease: "power2.inOut" },
        0,
      )
        .fromTo(
          [rightRing, rightOverArc],
          { x: 115, rotation: 22, transformOrigin: "236px 70px" },
          { x: 0, rotation: 0, ease: "power2.inOut" },
          0,
        );

      if (leftLine && rightLine) {
        tl.fromTo(
          [leftLine, rightLine],
          { scaleX: 0.15, opacity: 0.25 },
          { scaleX: 1, opacity: 0.65, ease: "power1.out" },
          0.15,
        );
      }

      if (halo) {
        tl.fromTo(
          halo,
          { opacity: 0, scale: 0.55, transformOrigin: "210px 70px" },
          { opacity: 0.55, scale: 1.05, ease: "power2.out" },
          0.68,
        );
      }

      tl.fromTo(
        glint,
        { opacity: 0, scale: 0.35, transformOrigin: "210px 37px" },
        { opacity: 1, scale: 1.15, ease: "power2.out" },
        0.74,
      ).to(
        glint,
        { opacity: 0.65, scale: 0.92, ease: "power1.out" },
        0.92,
      );

      if (caption) {
        tl.fromTo(
          caption,
          { opacity: 0, y: 8 },
          { opacity: 1, y: 0, ease: "power2.out" },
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
        "mx-auto flex max-w-2xl flex-col items-center justify-center overflow-x-clip py-3",
        className,
      )}
    >
      <svg
        viewBox="0 0 420 140"
        fill="none"
        className="h-auto w-full max-w-[360px] overflow-visible sm:max-w-[440px]"
      >
        <defs>
          <linearGradient id="ring-gold-a" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#f5e9c8" />
            <stop offset="30%" stopColor="#c9a85d" />
            <stop offset="68%" stopColor="#856328" />
            <stop offset="100%" stopColor="#ebd69d" />
          </linearGradient>
          <linearGradient id="ring-gold-b" x1="100%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#f8eed4" />
            <stop offset="35%" stopColor="#c2a25b" />
            <stop offset="72%" stopColor="#7a5923" />
            <stop offset="100%" stopColor="#e6d3a5" />
          </linearGradient>
          <radialGradient id="ring-union-halo" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#e8d29c" stopOpacity="0.65" />
            <stop offset="65%" stopColor="#c9a85d" stopOpacity="0.16" />
            <stop offset="100%" stopColor="#c9a85d" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Soft warm glow that blooms when the two rings meet */}
        <circle
          data-ring-halo
          cx="210"
          cy="70"
          r="64"
          fill="url(#ring-union-halo)"
          style={{ opacity: 0 }}
        />

        {/* Delicate hairline rules extending outward once joined */}
        <line
          data-line-left
          x1="14"
          y1="70"
          x2="122"
          y2="70"
          stroke="#cbbda6"
          strokeWidth="1.1"
          style={{ transformOrigin: "122px 70px" }}
        />
        <line
          data-line-right
          x1="298"
          y1="70"
          x2="406"
          y2="70"
          stroke="#cbbda6"
          strokeWidth="1.1"
          style={{ transformOrigin: "298px 70px" }}
        />

        {/* Right ring (underneath layer) */}
        <g data-ring-right>
          <circle cx="236" cy="70" r="42" stroke="rgba(24,25,22,0.16)" strokeWidth="10.2" />
          <circle cx="236" cy="70" r="42" stroke="url(#ring-gold-b)" strokeWidth="7.6" />
          <circle cx="236" cy="70" r="38.2" stroke="#fbf8f1" strokeWidth="0.85" opacity="0.72" />
          <circle cx="236" cy="70" r="45.8" stroke="#6f5222" strokeWidth="0.5" opacity="0.35" />
        </g>

        {/* Left ring (front band) */}
        <g data-ring-left>
          <circle cx="184" cy="70" r="42" stroke="rgba(24,25,22,0.16)" strokeWidth="10.2" />
          <circle cx="184" cy="70" r="42" stroke="url(#ring-gold-a)" strokeWidth="7.6" />
          <circle cx="184" cy="70" r="38.2" stroke="#fbf8f1" strokeWidth="0.85" opacity="0.78" />
          <circle cx="184" cy="70" r="45.8" stroke="#6f5222" strokeWidth="0.5" opacity="0.35" />
        </g>

        {/* Exact upper-left arc of right ring passing OVER left ring at (210, 37.02) */}
        <g data-ring-right-over>
          <path
            d="M 197.94 52.25 A 42 42 0 0 1 230.15 28.41"
            stroke="url(#ring-gold-b)"
            strokeWidth="7.6"
            strokeLinecap="butt"
          />
          <path
            d="M 201.38 53.86 A 38.2 38.2 0 0 1 230.68 32.17"
            stroke="#fbf8f1"
            strokeWidth="0.85"
            strokeLinecap="butt"
            opacity="0.72"
          />
        </g>

        {/* Diamond sparkle glint right at top interlocking point (210, 37.02) */}
        <g data-ring-glint style={{ opacity: 0 }}>
          <path
            d="M210 23 L212.5 34.5 L224 37 L212.5 39.5 L210 51 L207.5 39.5 L196 37 L207.5 34.5 Z"
            fill="#f7e9c4"
          />
          <circle cx="210" cy="37" r="3.4" fill="#ffffff" opacity="0.95" />
        </g>
      </svg>

      <p
        data-ring-caption
        style={{ opacity: 0 }}
        className="mt-1 font-serif text-xs uppercase tracking-[0.26em] text-gold-ink sm:text-[0.72rem]"
      >
        Two lives · One covenant
      </p>
    </div>
  );
}
