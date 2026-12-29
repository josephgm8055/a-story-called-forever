"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowLeft, Menu, Sparkles, X } from "lucide-react";
import { SyroMalabarCross } from "@/components/motifs/SyroMalabarCross";
import { useInvitationExperience } from "@/components/providers/InvitationExperienceProvider";
import { primaryNavItems } from "@/config/navigation";
import { cn } from "@/lib/utils/cn";

/**
 * Pearl Chapel header shown on secondary feature pages (/map, /blessings,
 * /gallery, /story, /announcements, /admin). Hidden on `/` and `/invite/[code]`
 * so the main invitation preserves the full-viewport door opening with zero navbar.
 */
export function SiteHeader() {
  const pathname = usePathname();
  const { reducedMotion, toggleReducedMotion } = useInvitationExperience();
  const [menuOpen, setMenuOpen] = useState(false);

  const isInviteStage = pathname === "/" || pathname.startsWith("/invite/");

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  if (isInviteStage) return null;

  return (
    <header className="sticky top-0 z-40 border-b border-pearl-line/70 bg-pearl-paper/94 text-pearl-title backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:h-[4.25rem] sm:px-8">
        <Link
          id="brand-home-link"
          href="/"
          className="inline-flex min-h-11 items-center gap-2.5 text-pearl-title transition-colors hover:text-pearl-gold-ink"
          onClick={() => setMenuOpen(false)}
        >
          <ArrowLeft className="h-4 w-4 text-pearl-gold" strokeWidth={1.6} aria-hidden="true" />
          <SyroMalabarCross size={18} className="text-pearl-gold" />
          <span
            className="text-[1.15rem] tracking-[0.03em] sm:text-xl"
            style={{ fontFamily: "var(--font-display)" }}
          >
            Christymol &amp; Joseph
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
                  "inline-flex min-h-11 items-center px-1.5 text-[0.72rem] font-semibold uppercase tracking-[0.18em] transition-colors",
                  active
                    ? "text-pearl-gold-ink underline underline-offset-8 decoration-pearl-gold"
                    : "text-pearl-soft hover:text-pearl-title",
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <button
            id="header-motion-toggle"
            type="button"
            onClick={toggleReducedMotion}
            aria-label={reducedMotion ? "Enable full motion" : "Enable reduced motion"}
            aria-pressed={reducedMotion}
            className="hidden h-10 items-center gap-1.5 rounded-full border border-pearl-line bg-white/80 px-3.5 text-[0.65rem] font-semibold uppercase tracking-[0.14em] text-pearl-ink transition-colors hover:border-pearl-gold hover:text-pearl-title sm:inline-flex cursor-pointer"
          >
            <Sparkles className="h-3.5 w-3.5 text-pearl-gold" strokeWidth={1.6} aria-hidden="true" />
            <span>{reducedMotion ? "Reduced" : "Motion"}</span>
          </button>

          <button
            id="mobile-menu-toggle"
            type="button"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-pearl-line bg-white/80 text-pearl-title transition-colors hover:border-pearl-gold lg:hidden cursor-pointer"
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

      {menuOpen ? (
        <nav
          id="mobile-nav-drawer"
          aria-label="Mobile navigation"
          className="border-t border-pearl-line/65 bg-pearl-paper px-5 py-4 text-pearl-title shadow-[var(--shadow-paper)] lg:hidden"
        >
          <ul className="flex flex-col">
            {primaryNavItems.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="flex min-h-11 items-center border-b border-pearl-line/45 text-xs font-semibold uppercase tracking-[0.2em] text-pearl-title transition-colors hover:text-pearl-gold-ink"
                  onClick={() => setMenuOpen(false)}
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
          <button
            type="button"
            onClick={toggleReducedMotion}
            aria-pressed={reducedMotion}
            className="mt-4 inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-full border border-pearl-line bg-pearl-mist/50 px-4 text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-pearl-title cursor-pointer"
          >
            <Sparkles className="h-3.5 w-3.5 text-pearl-gold" strokeWidth={1.5} aria-hidden="true" />
            {reducedMotion ? "Reduced motion active" : "Full motion active"}
          </button>
        </nav>
      ) : null}
    </header>
  );
}
