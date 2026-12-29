"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { useInvitationExperience } from "@/components/providers/InvitationExperienceProvider";
import { cn } from "@/lib/utils/cn";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/**
 * Scroll-linked editorial motif of two champagne-gold wedding rings that glide
 * together and interlock as the guest scrolls into the invitation section.
 * Respects reduced-motion by displaying the rings peacefully joined.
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

      if (!leftRing || !rightRing || !rightOverArc || !glint) return;

      if (reducedMotion) {
        gsap.set([leftRing, rightRing, rightOverArc], { x: 0 });
        gsap.set(glint, { opacity: 0.55, scale: 1 });
        return;
      }

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: rootRef.current,
          start: "top 92%",
          end: "top 38%",
          scrub: 0.65,
        },
      });

      tl.fromTo(
        leftRing,
        { x: -34, rotation: -12, transformOrigin: "center center" },
        { x: 0, rotation: 0, ease: "power2.inOut" },
        0,
      )
        .fromTo(
          [rightRing, rightOverArc],
          { x: 34, rotation: 12, transformOrigin: "center center" },
          { x: 0, rotation: 0, ease: "power2.inOut" },
          0,
        )
        .fromTo(
          glint,
          { opacity: 0, scale: 0.4, transformOrigin: "center center" },
          { opacity: 0.9, scale: 1.05, ease: "power2.out" },
          0.62,
        )
        .to(
          glint,
          { opacity: 0.25, scale: 0.9, ease: "power1.out" },
          0.88,
        );
    },
    { scope: rootRef, dependencies: [reducedMotion] },
  );

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      className={cn("flex flex-col items-center justify-center py-2", className)}
    >
      <svg
        viewBox="0 0 220 84"
        fill="none"
        className="h-16 w-auto overflow-visible sm:h-18"
      >
        <defs>
          <linearGradient id="ring-gold-a" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#efe2bd" />
            <stop offset="35%" stopColor="#c9a85d" />
            <stop offset="72%" stopColor="#8d6c2f" />
            <stop offset="100%" stopColor="#e5cf94" />
          </linearGradient>
          <linearGradient id="ring-gold-b" x1="100%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#f3e8c9" />
            <stop offset="40%" stopColor="#c2a25b" />
            <stop offset="75%" stopColor="#7f5f27" />
            <stop offset="100%" stopColor="#dfd0ae" />
          </linearGradient>
        </defs>

        {/* Subtle hairline rules flanking the rings */}
        <line x1="10" y1="42" x2="48" y2="42" stroke="#cbbda6" strokeWidth="0.9" opacity="0.7" />
        <line x1="172" y1="42" x2="210" y2="42" stroke="#cbbda6" strokeWidth="0.9" opacity="0.7" />

        {/* Right ring (underneath layer) */}
        <g data-ring-right>
          <circle cx="126" cy="42" r="24" stroke="rgba(24,25,22,0.14)" strokeWidth="6.2" />
          <circle cx="126" cy="42" r="24" stroke="url(#ring-gold-b)" strokeWidth="4.6" />
          <circle cx="126" cy="42" r="21.6" stroke="#f8f5ef" strokeWidth="0.55" opacity="0.7" />
        </g>

        {/* Left ring (front band) */}
        <g data-ring-left>
          <circle cx="94" cy="42" r="24" stroke="rgba(24,25,22,0.14)" strokeWidth="6.2" />
          <circle cx="94" cy="42" r="24" stroke="url(#ring-gold-a)" strokeWidth="4.6" />
          <circle cx="94" cy="42" r="21.6" stroke="#f8f5ef" strokeWidth="0.55" opacity="0.75" />
        </g>

        {/* Right ring upper-left arc so the two bands genuinely interlock */}
        <g data-ring-right-over>
          <path
            d="M 104.25 31.86 A 24 24 0 0 1 123.91 18.09"
            stroke="url(#ring-gold-b)"
            strokeWidth="4.6"
            strokeLinecap="butt"
          />
          <path
            d="M 106.42 32.87 A 21.6 21.6 0 0 1 124.12 20.48"
            stroke="#f8f5ef"
            strokeWidth="0.55"
            strokeLinecap="butt"
            opacity="0.72"
          />
        </g>

        {/* Soft diamond glint when rings meet */}
        <g data-ring-glint style={{ opacity: 0 }}>
          <path
            d="M110 16.5 L111.4 22.7 L117.6 24.1 L111.4 25.5 L110 31.7 L108.6 25.5 L102.4 24.1 L108.6 22.7 Z"
            fill="#f5e7c2"
          />
          <circle cx="110" cy="24.1" r="2.1" fill="#ffffff" opacity="0.92" />
        </g>
      </svg>
    </div>
  );
}
