"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { KeralaBotanicalSprig } from "@/components/motifs/KeralaBotanicalSprig";
import { OliveRule } from "@/components/motifs/OliveRule";
import { useInvitationExperience } from "@/components/providers/InvitationExperienceProvider";
import { Badge, Card } from "@/components/ui";
import { weddingConfig } from "@/config/wedding.placeholders";

gsap.registerPlugin(useGSAP, ScrollTrigger);

export function StoryChaptersPreview() {
  const { reducedMotion } = useInvitationExperience();
  const containerRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (reducedMotion) return;
      const cards = gsap.utils.toArray<HTMLElement>("[data-story-chapter]");
      cards.forEach((card) => {
        gsap.from(card, {
          y: 28,
          opacity: 0,
          duration: 0.85,
          ease: "power2.out",
          clearProps: "transform,opacity",
          scrollTrigger: {
            trigger: card,
            start: "top 82%",
            once: true,
          },
        });
      });
    },
    { scope: containerRef, dependencies: [reducedMotion] },
  );

  return (
    <div ref={containerRef} className="relative mx-auto flex max-w-4xl flex-col gap-10">
      {/* Vertical hairline spine on md+ */}
      <span
        className="pointer-events-none absolute bottom-6 left-1/2 top-6 hidden w-px -translate-x-1/2 bg-gold/35 md:block"
        aria-hidden="true"
      />

      {weddingConfig.storyChaptersPreview.map((item, idx) => (
        <article
          key={item.chapter}
          data-story-chapter
          className={`relative md:w-[calc(50%-1.5rem)] ${idx % 2 === 1 ? "md:self-end" : "md:self-start"}`}
        >
          <Card tone={idx % 2 === 0 ? "ivory" : "beige"} className="relative overflow-hidden p-7 sm:p-9">
            <KeralaBotanicalSprig
              size={64}
              flipX={idx % 2 === 1}
              className={`absolute top-1 text-olive/25 ${idx % 2 === 1 ? "right-1" : "left-1"}`}
            />
            <div className="relative z-10 flex flex-col gap-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="editorial-eyebrow text-gold-ink">{item.chapter}</span>
                <Badge tone="olive">{item.location}</Badge>
              </div>
              <h2 className="font-serif text-3xl leading-tight text-obsidian">{item.title}</h2>
              <p className="text-xs uppercase tracking-[0.18em] text-ink-muted">
                {item.dateLabel} · {item.location}
              </p>
              <OliveRule className="my-1 max-w-28 justify-start" />
              <p className="text-sm leading-relaxed text-ink-muted">{item.body}</p>
            </div>
          </Card>
        </article>
      ))}
    </div>
  );
}
