import type { Metadata } from "next";
import Link from "next/link";
import { KeralaArchDivider } from "@/components/motifs/KeralaArchDivider";
import { MonogramCrest } from "@/components/motifs/MonogramCrest";
import { OliveRule } from "@/components/motifs/OliveRule";
import { SanctuarySilhouetteFallback } from "@/components/motifs/SanctuarySilhouetteFallback";
import { SyroMalabarCross } from "@/components/motifs/SyroMalabarCross";
import { WaxSealMedallion } from "@/components/motifs/WaxSealMedallion";
import {
  Badge,
  Card,
  EmptyState,
  ErrorState,
  Input,
  LoadingState,
  SectionHeading,
  buttonClasses,
} from "@/components/ui";
import { ButtonSpecimen } from "./ButtonSpecimen";
import {
  isAiPortraitConfigured,
  isEmailConfigured,
  isSupabaseAdminConfigured,
  isSupabaseConfigured,
  isTurnstileConfigured,
  isUpstashConfigured,
} from "@/config/env";
import { editorialColorTokens, weddingConfig } from "@/config/wedding.placeholders";

export const metadata: Metadata = {
  title: "Design System & Foundation",
  description:
    "Editorial color tokens, typography scale, Syro-Malabar motifs, reusable UI primitives, and runtime configuration status.",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default function DesignSystemPage() {
  const integrationStatus = [
    { label: "Supabase Public Client", ready: isSupabaseConfigured() },
    { label: "Supabase Admin Service Role", ready: isSupabaseAdminConfigured() },
    { label: "Cloudflare Turnstile (Optional)", ready: isTurnstileConfigured() },
    { label: "AI Portrait Provider (Optional)", ready: isAiPortraitConfigured() },
    { label: "Upstash Rate Limit (Optional)", ready: isUpstashConfigured() },
    { label: "Email Provider (Optional)", ready: isEmailConfigured() },
  ] as const;

  return (
    <div className="paper-grain pt-16 sm:pt-[4.5rem]">
      {/* Header */}
      <section className="border-b border-linen/60 px-5 py-16 sm:px-8 sm:py-20">
        <div className="mx-auto flex max-w-6xl flex-col items-center gap-5 text-center">
          <p className="editorial-eyebrow text-gold-ink">Phase 0 · Living Specification</p>
          <h1 className="font-serif text-[clamp(2.4rem,5.5vw,4rem)] leading-[1.06] text-obsidian">
            Design System &amp; Primitives
          </h1>
          <OliveRule className="max-w-xs" />
          <p className="max-w-2xl text-sm leading-relaxed text-ink-muted sm:text-base">
            Foundational tokens, typography, Christian motifs, accessible form controls, state
            patterns, and boolean environment readiness checks (never exposing secret values).
          </p>
          <Link href="/" className={buttonClasses({ variant: "outline", size: "sm" })}>
            Back to overview
          </Link>
        </div>
      </section>

      {/* Color Palette */}
      <section className="px-5 py-16 sm:px-8 sm:py-20">
        <div className="mx-auto max-w-6xl">
          <SectionHeading
            eyebrow="Color Tokens"
            title="Stationery palette"
            align="left"
            showRule={false}
          />
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {editorialColorTokens.map((token) => (
              <Card key={token.cssVar} tone="ivory" className="overflow-hidden p-0">
                <div
                  className="h-24 w-full border-b border-linen/60"
                  style={{ backgroundColor: token.hex }}
                  aria-hidden="true"
                />
                <div className="flex flex-col gap-1.5 p-5">
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="font-serif text-xl text-obsidian">{token.name}</h3>
                    <code className="text-xs text-gold-ink">{token.hex}</code>
                  </div>
                  <p className="text-xs font-medium text-obsidian/80">{token.role}</p>
                  <p className="text-xs leading-relaxed text-ink-muted">{token.contrastNote}</p>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Typography & Motifs */}
      <section className="border-y border-linen/60 bg-beige/40 px-5 py-16 sm:px-8 sm:py-20">
        <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-2">
          <Card tone="ivory" className="flex flex-col gap-6">
            <p className="editorial-eyebrow text-gold-ink">Typography</p>
            <div className="space-y-4">
              <div>
                <p className="text-[0.68rem] uppercase tracking-[0.18em] text-ink-muted">
                  Display Serif — Cormorant Garamond
                </p>
                <p className="font-serif text-4xl leading-tight text-obsidian">
                  Grace, Covenant &amp; Forever
                </p>
              </div>
              <div className="border-t border-linen/50 pt-4">
                <p className="text-[0.68rem] uppercase tracking-[0.18em] text-ink-muted">
                  Body Sans — Plus Jakarta Sans
                </p>
                <p className="mt-1 text-sm leading-relaxed text-ink-muted">
                  Clear, balanced body copy calibrated for mobile invitation reading from 360px
                  upwards, maintaining generous line-height and legible contrast across parchment and
                  dark chapters.
                </p>
              </div>
              <div className="border-t border-linen/50 pt-4">
                <p className="text-[0.68rem] uppercase tracking-[0.18em] text-ink-muted">
                  Optional Script — Noto Serif Malayalam
                </p>
                <p
                  className="mt-1 text-lg text-obsidian"
                  style={{ fontFamily: "var(--font-malayalam)" }}
                >
                  സ്നേഹം എന്നെന്നും നിലനിൽക്കുന്നു
                </p>
                <p className="mt-1 text-xs text-ink-muted">
                  Script specimen only — optional liturgical Malayalam copy awaits your choice.
                </p>
              </div>
            </div>
          </Card>

          <Card tone="obsidian" className="flex flex-col items-center justify-center gap-7 text-center">
            <p className="editorial-eyebrow text-gold-soft">Syro-Malabar Motifs &amp; Fallbacks</p>
            <div className="flex flex-wrap items-end justify-center gap-7">
              <div className="flex flex-col items-center gap-3">
                <div className="flex h-24 items-center justify-center">
                  <SyroMalabarCross size={44} className="text-gold-soft" label="St. Thomas Cross motif" />
                </div>
                <span className="text-[0.65rem] uppercase tracking-[0.18em] text-ivory/65">
                  Mar Thoma Cross
                </span>
              </div>
              <div className="flex flex-col items-center gap-3">
                <div className="flex h-24 items-center justify-center">
                  <MonogramCrest
                    initials={weddingConfig.couple.monogramInitials.value}
                    size="md"
                    tone="light"
                    isPlaceholder
                  />
                </div>
                <span className="text-[0.65rem] uppercase tracking-[0.18em] text-ivory/65">
                  Monogram Crest
                </span>
              </div>
              <div className="flex flex-col items-center gap-3">
                <div className="flex h-24 items-center justify-center">
                  <WaxSealMedallion initials={weddingConfig.couple.monogramInitials.value} className="h-20 w-20 sm:h-20 sm:w-20" />
                </div>
                <span className="text-[0.65rem] uppercase tracking-[0.18em] text-ivory/65">
                  Wax Seal
                </span>
              </div>
            </div>
            <KeralaArchDivider className="max-w-xs text-gold-soft" />
            <div className="w-full overflow-hidden rounded-[var(--radius-editorial)] border border-gold-soft/20">
              <SanctuarySilhouetteFallback
                label="Image fallback illustration"
                tone="dark"
                className="py-6"
              />
            </div>
          </Card>
        </div>
      </section>

      {/* Interactive Controls & States */}
      <section className="px-5 py-16 sm:px-8 sm:py-20">
        <div className="mx-auto max-w-6xl space-y-12">
          <SectionHeading
            eyebrow="Components"
            title="Controls, badges & feedback states"
            align="left"
            showRule={false}
          />

          <div className="grid gap-8 lg:grid-cols-2">
            <Card tone="ivory" className="flex flex-col gap-6">
              <p className="editorial-eyebrow text-gold-ink">Buttons &amp; Badges</p>
              <ButtonSpecimen />
            </Card>

            <Card tone="ivory" className="flex flex-col gap-5">
              <p className="editorial-eyebrow text-gold-ink">Accessible Form Field</p>
              <Input
                id="demo-rsvp-name"
                label="Display label preview"
                placeholder="Example field (read-only preview)"
                hint="All real forms use Zod v4 validation on client and server."
                readOnly
              />
              <Input
                id="demo-rsvp-error"
                label="Validation error preview"
                defaultValue=""
                error="Please provide a valid entry before continuing."
                readOnly
              />
            </Card>
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            <LoadingState label="Preparing invitation…" />
            <EmptyState
              title="No entries yet"
              description="Approved blessings, gallery photographs, and story chapters will appear here."
            />
            <ErrorState
              title="Unable to save"
              description="Actionable error messaging guides guests safely without exposing internals."
            />
          </div>
        </div>
      </section>

      {/* Runtime Environment Status (Boolean Only — Zero Secret Values) */}
      <section className="border-t border-linen/60 bg-beige/40 px-5 py-16 sm:px-8 sm:py-20">
        <div className="mx-auto max-w-6xl">
          <SectionHeading
            eyebrow="Environment Check"
            title="Integration readiness"
            description="Only boolean availability flags are rendered here. Actual keys stay strictly in server environment variables."
            align="left"
            showRule={false}
          />
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {integrationStatus.map((item) => (
              <Card key={item.label} tone="ivory" className="flex items-center justify-between gap-3 p-5">
                <span className="text-sm text-obsidian">{item.label}</span>
                <Badge tone={item.ready ? "olive" : "gold"}>
                  {item.ready ? "Configured" : "Pending"}
                </Badge>
              </Card>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
