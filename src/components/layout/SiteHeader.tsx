"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Menu, RotateCcw, Sparkles, Volume2, X } from "lucide-react";
import { SyroMalabarCross } from "@/components/motifs/SyroMalabarCross";
import { useInvitationExperience } from "@/components/providers/InvitationExperienceProvider";
import { primaryNavItems } from "@/config/navigation";
import { weddingConfig } from "@/config/wedding.placeholders";
import { cn } from "@/lib/utils/cn";

export function SiteHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const {
    reducedMotion,
    toggleReducedMotion,
    audioDrawerOpen,
    setAudioDrawerOpen,
    isAudioPlaying,
    replayEnvelope,
  } = useInvitationExperience();

  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const isHeroPage = pathname === "/";
  const isOverHero = isHeroPage && !scrolled && !menuOpen;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 48);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  const handleReplay = () => {
    setMenuOpen(false);
    if (!isHeroPage) {
      replayEnvelope();
      router.push("/");
      return;
    }
    replayEnvelope();
  };

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-40 transition-all duration-300",
        isOverHero
          ? "border-b border-ivory/10 bg-obsidian/28 text-ivory backdrop-blur-[6px]"
          : "border-b border-linen/65 bg-ivory/96 text-obsidian backdrop-blur-md",
      )}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:h-[4.5rem] sm:px-8">
        <Link
          id="brand-home-link"
          href="/"
          className={cn(
            "inline-flex min-h-11 items-center gap-2.5 transition-colors",
            isOverHero ? "text-ivory hover:text-gold-soft" : "text-obsidian hover:text-gold-ink",
          )}
          onClick={() => setMenuOpen(false)}
        >
          <SyroMalabarCross
            size={19}
            className={isOverHero ? "text-gold-soft" : "text-gold-ink"}
          />
          <span className="font-serif text-[1.08rem] tracking-[0.04em] sm:text-xl">
            {weddingConfig.brandTitle}
          </span>
        </Link>

        {/* Desktop navigation */}
        <nav aria-label="Primary navigation" className="hidden items-center gap-4 lg:flex">
          {primaryNavItems.map((item) => {
            const active = item.href === "/" ? pathname === "/" : pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "inline-flex min-h-11 items-center px-1.5 text-[0.7rem] font-medium uppercase tracking-[0.2em] transition-colors",
                  isOverHero
                    ? active
                      ? "text-gold-soft"
                      : "text-ivory/85 hover:text-ivory"
                    : active
                      ? "text-gold-ink"
                      : "text-ink-muted hover:text-obsidian",
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Utility controls (Android-friendly 44px touch targets) */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          <button
            id="header-audio-toggle"
            type="button"
            onClick={() => setAudioDrawerOpen(!audioDrawerOpen)}
            aria-label="Open background music and voice invitation controls"
            aria-pressed={audioDrawerOpen}
            className={cn(
              "inline-flex h-11 w-11 items-center justify-center rounded-[var(--radius-editorial)] border transition-colors cursor-pointer",
              isOverHero
                ? isAudioPlaying
                  ? "border-gold-soft bg-gold-soft/20 text-gold-soft"
                  : "border-ivory/25 text-ivory/85 hover:border-gold-soft hover:text-gold-soft"
                : isAudioPlaying
                  ? "border-olive bg-olive-mist text-olive-deep"
                  : "border-linen/70 text-obsidian hover:border-gold-ink hover:text-gold-ink",
            )}
          >
            <Volume2 className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
          </button>

          <button
            id="header-motion-toggle"
            type="button"
            onClick={toggleReducedMotion}
            aria-label={reducedMotion ? "Enable full motion" : "Enable reduced motion"}
            aria-pressed={reducedMotion}
            title={reducedMotion ? "Reduced motion active" : "Full motion active"}
            className={cn(
              "hidden h-11 items-center gap-1.5 rounded-[var(--radius-editorial)] border px-3 text-[0.65rem] font-medium uppercase tracking-[0.14em] transition-colors sm:inline-flex cursor-pointer",
              isOverHero
                ? "border-ivory/25 text-ivory/85 hover:border-gold-soft hover:text-gold-soft"
                : "border-linen/70 text-obsidian hover:border-gold-ink hover:text-gold-ink",
            )}
          >
            <Sparkles className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
            <span className="hidden xl:inline">{reducedMotion ? "Reduced" : "Motion"}</span>
          </button>

          <button
            id="mobile-menu-toggle"
            type="button"
            className={cn(
              "inline-flex h-11 w-11 items-center justify-center rounded-[var(--radius-editorial)] border transition-colors lg:hidden cursor-pointer",
              isOverHero
                ? "border-ivory/25 text-ivory hover:border-gold-soft"
                : "border-linen/70 text-obsidian hover:border-gold-ink",
            )}
            aria-expanded={menuOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            {menuOpen ? (
              <X className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile / Tablet Navigation Drawer */}
      {menuOpen ? (
        <nav
          id="mobile-nav-drawer"
          aria-label="Mobile navigation"
          className="border-t border-linen/65 bg-ivory px-5 py-5 text-obsidian shadow-[var(--shadow-paper)] lg:hidden"
        >
          <ul className="flex flex-col">
            {primaryNavItems.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="flex min-h-12 items-center border-b border-linen/45 text-xs font-medium uppercase tracking-[0.2em] text-obsidian transition-colors hover:text-gold-ink"
                  onClick={() => setMenuOpen(false)}
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>

          <div className="mt-4 flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={handleReplay}
              className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-[var(--radius-editorial)] border border-linen bg-ivory-soft px-3 text-[0.68rem] font-medium uppercase tracking-[0.16em] text-obsidian cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
              Replay envelope
            </button>
            <button
              type="button"
              onClick={toggleReducedMotion}
              aria-pressed={reducedMotion}
              className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-[var(--radius-editorial)] border border-linen bg-ivory-soft px-3 text-[0.68rem] font-medium uppercase tracking-[0.16em] text-obsidian cursor-pointer"
            >
              <Sparkles className="h-3.5 w-3.5 text-gold-ink" strokeWidth={1.5} aria-hidden="true" />
              {reducedMotion ? "Reduced" : "Full motion"}
            </button>
          </div>
        </nav>
      ) : null}
    </header>
  );
}
