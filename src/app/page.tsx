import Link from "next/link";
import { ArrowDownRight } from "lucide-react";
import { MonogramCrest } from "@/components/motifs/MonogramCrest";
import { OliveRule } from "@/components/motifs/OliveRule";
import { SyroMalabarCross } from "@/components/motifs/SyroMalabarCross";
import { Badge, Card, EditorialReveal, SectionHeading, buttonClasses } from "@/components/ui";
import {
  deliveryRoadmap,
  weddingConfig,
} from "@/config/wedding.placeholders";

const architecturalPillars = [
  {
    number: "01",
    title: "Reverent Editorial Craft",
    body: "Ivory parchment, warm beige, antique gold, muted olive, and subtle obsidian chapters paired with St. Thomas Cross hairlines and restrained typography.",
  },
  {
    number: "02",
    title: "Mobile-First Resilience",
    body: "Designed from 360px upwards with server-rendered schedules, zero-layout-shift fonts, low-bandwidth church resilience, and full reduced-motion support.",
  },
  {
    number: "03",
    title: "Production Security",
    body: "Next.js 16 App Router, strict TypeScript, server-only secret boundaries, Zod v4 validation, Row Level Security, and quarantined guest uploads.",
  },
] as const;

export default function HomePage() {
  return (
    <>
      {/* Cinematic Dark Stationery Hero — Zero fabricated couple/event data */}
      <section
        id="hero"
        className="dark-cinema-grain relative flex min-h-[calc(100dvh-4.5rem)] items-center justify-center px-5 py-10 sm:px-8 sm:py-12"
      >
        <div className="relative mx-auto w-full max-w-4xl border border-gold-soft/30 p-2 sm:p-2.5">
          <div className="border border-gold-soft/20 px-6 py-10 text-center sm:px-14 sm:py-12">
            <EditorialReveal className="flex flex-col items-center gap-4 sm:gap-5">
              <div data-reveal>
                <MonogramCrest
                  initials={weddingConfig.couple.monogramInitials.value}
                  size="md"
                  tone="light"
                  isPlaceholder
                />
              </div>

              <p data-reveal className="editorial-eyebrow text-gold-soft">
                {weddingConfig.traditionLabel}
              </p>

              <h1
                data-reveal
                className="font-serif text-[clamp(2.4rem,6vw,4.5rem)] leading-[1.03] tracking-[0.01em] text-ivory"
              >
                {weddingConfig.brandTitle}
              </h1>

              <OliveRule tone="light" className="max-w-xs" />

              <div data-reveal className="flex flex-col items-center gap-1.5 text-ivory/85">
                <p className="font-serif text-xl tracking-[0.04em] sm:text-2xl">
                  {weddingConfig.couple.brideDisplayName.value}
                  <span className="mx-3 text-gold-soft italic">&amp;</span>
                  {weddingConfig.couple.groomDisplayName.value}
                </p>
                <p className="text-xs uppercase tracking-[0.2em] text-ivory/65">
                  {weddingConfig.weddingSummary.dateLabel.value}
                </p>
                <p className="text-xs tracking-[0.14em] text-ivory/60">
                  {weddingConfig.weddingSummary.parishLocation.value}
                </p>
              </div>

              <div data-reveal className="flex flex-col items-center gap-3 pt-1 sm:flex-row sm:gap-4">
                <Link
                  id="hero-explore-ceremonies"
                  href="#ceremonies"
                  className={buttonClasses({ variant: "dark", size: "lg" })}
                >
                  View ceremony slots
                  <ArrowDownRight className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                </Link>
                <Link
                  id="hero-open-design-system"
                  href="/design-system"
                  className={buttonClasses({
                    variant: "outline",
                    size: "lg",
                    className: "border-gold-soft/45 text-ivory hover:border-gold-soft hover:text-gold-soft",
                  })}
                >
                  Design system
                </Link>
              </div>

              <p data-reveal className="max-w-lg pt-1 text-[0.72rem] leading-relaxed text-gold-soft/75">
                Phase 0 Foundation Preview — Bracketed labels mark configuration placeholders. No
                couple, ceremony, or guest data has been fabricated.
              </p>
            </EditorialReveal>
          </div>
        </div>
      </section>

      {/* Architectural Vision Section */}
      <section id="vision" className="paper-grain px-5 py-20 sm:px-8 sm:py-28">
        <div className="mx-auto max-w-6xl">
          <SectionHeading
            eyebrow="Editorial Architecture"
            title="Built as a keepsake, engineered for production"
            description="Every layer separates timeless stationery aesthetics from server-verified data, privacy-first personalisation, and strict Row Level Security."
          />

          <div className="mt-14 grid gap-10 border-t border-linen/70 pt-10 md:grid-cols-3 md:gap-12">
            {architecturalPillars.map((pillar) => (
              <article key={pillar.number} className="flex flex-col gap-3">
                <span className="font-serif text-sm tracking-[0.22em] text-gold-ink">
                  {pillar.number}
                </span>
                <h3 className="font-serif text-2xl text-obsidian">{pillar.title}</h3>
                <p className="text-sm leading-relaxed text-ink-muted">{pillar.body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Configurable Syro-Malabar Ceremony Slots */}
      <section id="ceremonies" className="border-y border-linen/60 bg-beige/45 px-5 py-20 sm:px-8 sm:py-28">
        <div className="mx-auto max-w-6xl">
          <SectionHeading
            eyebrow="Liturgical Structure"
            title="Ceremony slot configuration"
            description="Dates, IST timings, parish locations, and optional Malayalam subtitles remain blank placeholders until you confirm the final schedule."
          />

          <div className="mt-14 grid gap-6 md:grid-cols-3">
            {weddingConfig.ceremonySlots.map((slot) => (
              <Card key={slot.slug} tone="ivory" className="flex flex-col justify-between gap-6">
                <div className="flex flex-col gap-3">
                  <div className="flex items-center justify-between gap-2">
                    <Badge tone="gold">Placeholder</Badge>
                    <span className="text-[0.68rem] uppercase tracking-[0.18em] text-ink-muted">
                      {slot.eventType.replace("_", " ")}
                    </span>
                  </div>
                  <h3 className="font-serif text-[1.7rem] leading-snug text-obsidian">
                    {slot.title}
                  </h3>
                  <p className="text-xs uppercase tracking-[0.16em] text-gold-ink">
                    {slot.venueLabel}
                  </p>
                  <p className="text-sm leading-relaxed text-ink-muted">{slot.etiquetteNote}</p>
                </div>

                <div className="border-t border-linen/60 pt-4 text-xs leading-relaxed text-ink-muted">
                  <p>
                    <span className="font-medium text-obsidian">Time:</span> Not yet scheduled (
                    {weddingConfig.primaryTimezone})
                  </p>
                  <p className="mt-1">
                    <span className="font-medium text-obsidian">Attire:</span> {slot.dressCodeNote}
                  </p>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Subtle Scripture Placeholder Band */}
      <section className="dark-cinema-grain px-5 py-20 text-center sm:px-8 sm:py-24">
        <div className="mx-auto flex max-w-2xl flex-col items-center gap-5">
          <SyroMalabarCross size={28} className="text-gold-soft" />
          <p className="editorial-eyebrow text-gold-soft">Scripture Selection</p>
          <blockquote className="font-serif text-[clamp(1.5rem,3.4vw,2.35rem)] italic leading-snug text-ivory/90">
            {weddingConfig.weddingSummary.scripturePlaceholder.value}
          </blockquote>
          <p className="text-xs tracking-[0.12em] text-ivory/60">
            {weddingConfig.weddingSummary.scripturePlaceholder.note}
          </p>
        </div>
      </section>

      {/* Phased Implementation Roadmap */}
      <section id="roadmap" className="paper-grain px-5 py-20 sm:px-8 sm:py-28">
        <div className="mx-auto max-w-6xl">
          <SectionHeading
            eyebrow="Delivery Plan"
            title="Six phases to production launch"
            description="Every feature ships on verified foundations with zero dead buttons, strict validation, and automated CI checks on pull requests."
          />

          <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {deliveryRoadmap.map((step) => (
              <Card
                key={step.phase}
                tone={step.status === "current" ? "beige" : "ivory"}
                className="flex flex-col gap-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="editorial-eyebrow text-gold-ink">{step.phase}</span>
                  <Badge
                    tone={
                      step.status === "current"
                        ? "olive"
                        : step.status === "next"
                          ? "gold"
                          : "neutral"
                    }
                  >
                    {step.status === "current"
                      ? "Active"
                      : step.status === "next"
                        ? "Up Next"
                        : "Planned"}
                  </Badge>
                </div>
                <h3 className="font-serif text-2xl leading-snug text-obsidian">{step.title}</h3>
                <p className="text-sm leading-relaxed text-ink-muted">{step.summary}</p>
                <div className="mt-auto flex flex-wrap items-center gap-x-2 gap-y-1 border-t border-linen/60 pt-4 text-[0.68rem] uppercase tracking-[0.14em] text-ink-muted">
                  {step.features.map((feature, index) => (
                    <span key={feature} className="inline-flex items-center gap-2">
                      {index > 0 ? (
                        <span className="text-gold" aria-hidden="true">
                          ·
                        </span>
                      ) : null}
                      <span>{feature}</span>
                    </span>
                  ))}
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
