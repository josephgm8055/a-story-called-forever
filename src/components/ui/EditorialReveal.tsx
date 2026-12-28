"use client";

import { useRef, type ReactNode } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP);

interface EditorialRevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
}

/**
 * Restrained GSAP entrance animation respecting prefers-reduced-motion.
 * Children remain readable in SSR HTML even before hydration.
 */
export function EditorialReveal({
  children,
  className,
  delay = 0,
}: EditorialRevealProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from("[data-reveal]", {
          y: 18,
          opacity: 0,
          duration: 0.85,
          delay,
          stagger: 0.09,
          ease: "power2.out",
          clearProps: "transform,opacity",
        });
      });

      return () => mm.revert();
    },
    { scope: containerRef },
  );

  return (
    <div ref={containerRef} className={className}>
      {children}
    </div>
  );
}
