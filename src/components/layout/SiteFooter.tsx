"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { RotateCcw, Sparkles, Volume2 } from "lucide-react";
import { OliveRule } from "@/components/motifs/OliveRule";
import { SyroMalabarCross } from "@/components/motifs/SyroMalabarCross";
import { useInvitationExperience } from "@/components/providers/InvitationExperienceProvider";
import { primaryNavItems } from "@/config/navigation";
import { weddingConfig } from "@/config/wedding.placeholders";
import { getCouplePresentation } from "@/lib/couple/presentation";

export function SiteFooter() {
  const pathname = usePathname();
  const router = useRouter();
  const { replayEnvelope, setAudioDrawerOpen, reducedMotion, toggleReducedMotion, inviteSide } =
    useInvitationExperience();
  const couple = getCouplePresentation(inviteSide);

  const handleReplay = () => {
    const isHeroPage = pathname === "/" || pathname.startsWith("/invite/");
    replayEnvelope();
    if (!isHeroPage) router.push("/");
  };

  return (
    <footer className="dark-cinema-grain border-t border-gold-soft/20 text-ivory safe-pb">
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-6 px-5 py-14 text-center sm:px-8 sm:py-16">
        <SyroMalabarCross size={28} className="text-gold-soft" />
        <p className="font-serif text-2xl tracking-[0.04em] sm:text-3xl">
          {weddingConfig.brandTitle}
        </p>
        <p className="max-w-md text-xs uppercase tracking-[0.22em] text-gold-soft/85">
          {weddingConfig.traditionLabel}
        </p>
        <OliveRule tone="light" className="max-w-xs" />

        <div className="w-full max-w-sm rounded-[var(--radius-editorial)] border border-gold-soft/30 bg-obsidian-soft/55 px-6 py-4">
          <p className="text-[0.6rem] uppercase tracking-[0.24em] text-gold-soft/85">
            With Best Compliments From
          </p>
          <p className="mt-1.5 font-serif text-lg leading-snug text-ivory sm:text-xl">
            {weddingConfig.bestCompliments[0]}
            <span className="mx-2 italic text-gold-soft">&amp;</span>
            {weddingConfig.bestCompliments[1]}
          </p>
        </div>

        <nav
          aria-label="Footer navigation"
          className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2"
        >
          {primaryNavItems.map((item) => {
            const active = item.href === "/" ? pathname === "/" : pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className="inline-flex min-h-11 min-w-11 items-center justify-center px-2 text-[0.72rem] uppercase tracking-[0.18em] text-ivory/80 transition-colors hover:text-gold-soft"
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={handleReplay}
            className="inline-flex min-h-11 items-center gap-2 rounded-[var(--radius-editorial)] border border-gold-soft/30 px-4 text-[0.68rem] uppercase tracking-[0.16em] text-ivory/85 transition-colors hover:border-gold-soft hover:text-gold-soft cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
            Replay envelope
          </button>
          <button
            type="button"
            onClick={() => setAudioDrawerOpen(true)}
            className="inline-flex min-h-11 items-center gap-2 rounded-[var(--radius-editorial)] border border-gold-soft/30 px-4 text-[0.68rem] uppercase tracking-[0.16em] text-ivory/85 transition-colors hover:border-gold-soft hover:text-gold-soft cursor-pointer"
          >
            <Volume2 className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
            Voice invitation
          </button>
          <button
            type="button"
            onClick={toggleReducedMotion}
            aria-pressed={reducedMotion}
            className="inline-flex min-h-11 items-center gap-2 rounded-[var(--radius-editorial)] border border-gold-soft/30 px-4 text-[0.68rem] uppercase tracking-[0.16em] text-ivory/85 transition-colors hover:border-gold-soft hover:text-gold-soft cursor-pointer"
          >
            <Sparkles className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
            {reducedMotion ? "Motion: Reduced" : "Motion: Full"}
          </button>
        </div>

        <p className="max-w-lg text-xs leading-relaxed text-ivory/70">
          {couple.pairLabel} ·{" "}
          {weddingConfig.weddingSummary.bothDatesLabel.value} · St. Mary&apos;s Mount Church,
          Mannar &amp; St. Thomas Mount Church, Nambiyakulam.
        </p>
      </div>
    </footer>
  );
}
