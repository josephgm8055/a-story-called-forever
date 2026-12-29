"use client";

import { useRef, type ReactNode } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { useInvitationExperience } from "@/components/providers/InvitationExperienceProvider";

gsap.registerPlugin(useGSAP);

/**
 * Editorial route transition executed on every App Router navigation.
 * Gracefully disabled when reduced-motion mode is active.
 */
export default function Template({ children }: { children: ReactNode }) {
  const { reducedMotion } = useInvitationExperience();
  const wrapperRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (reducedMotion || !wrapperRef.current) return;
      gsap.fromTo(
        wrapperRef.current,
        { opacity: 0.92, y: 8 },
        {
          opacity: 1,
          y: 0,
          duration: 0.45,
          ease: "power2.out",
          clearProps: "transform,opacity",
        },
      );
    },
    { scope: wrapperRef, dependencies: [reducedMotion] },
  );

  return <div ref={wrapperRef}>{children}</div>;
}
