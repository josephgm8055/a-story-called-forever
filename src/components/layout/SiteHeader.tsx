"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { SyroMalabarCross } from "@/components/motifs/SyroMalabarCross";
import { phaseZeroNavItems } from "@/config/navigation";
import { weddingConfig } from "@/config/wedding.placeholders";

export function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  return (
    <header className="sticky top-0 z-40 border-b border-linen/60 bg-ivory/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5 sm:h-[4.5rem] sm:px-8">
        <Link
          id="brand-home-link"
          href="/"
          className="inline-flex min-h-11 items-center gap-2.5 text-obsidian transition-colors hover:text-gold-ink"
          onClick={() => setMenuOpen(false)}
        >
          <SyroMalabarCross size={20} className="text-gold-ink" />
          <span className="font-serif text-lg tracking-[0.04em] sm:text-xl">
            {weddingConfig.brandTitle}
          </span>
        </Link>

        <nav aria-label="Primary navigation" className="hidden items-center gap-7 md:flex">
          {phaseZeroNavItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-[0.72rem] font-medium uppercase tracking-[0.2em] text-ink-muted transition-colors hover:text-obsidian"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <button
          id="mobile-menu-toggle"
          type="button"
          className="inline-flex h-11 w-11 items-center justify-center rounded-[var(--radius-editorial)] border border-linen/70 text-obsidian transition-colors hover:border-gold-ink md:hidden cursor-pointer"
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

      {menuOpen ? (
        <nav
          id="mobile-nav-drawer"
          aria-label="Mobile navigation"
          className="border-t border-linen/60 bg-ivory px-5 py-5 md:hidden"
        >
          <ul className="flex flex-col gap-1">
            {phaseZeroNavItems.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="flex min-h-11 items-center border-b border-linen/40 text-xs font-medium uppercase tracking-[0.2em] text-obsidian transition-colors hover:text-gold-ink"
                  onClick={() => setMenuOpen(false)}
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      ) : null}
    </header>
  );
}
