"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { primaryNavItems } from "@/config/navigation";
import { weddingConfig } from "@/config/wedding.placeholders";

/**
 * Pearl Chapel footer for secondary pages (/map, /blessings, /gallery, /story,
 * /announcements, /admin). Hidden on `/` and `/invite/[code]` which render the
 * full watercolor garlands + floral cross farewell footer.
 */
export function SiteFooter() {
  const pathname = usePathname();
  if (pathname === "/" || pathname.startsWith("/invite/")) return null;

  return (
    <footer className="dark-cinema-grain border-t border-pearl-line/40 text-ivory safe-pb">
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-4 px-5 py-10 text-center sm:px-8">
        <p
          className="text-2xl tracking-[0.04em] text-[#fffaf0]"
          style={{ fontFamily: "var(--font-display)" }}
        >
          Christymol James &amp; Joseph George
        </p>
        <p className="text-xs uppercase tracking-[0.2em] text-[#fffaf0]/80">
          {weddingConfig.weddingSummary.bothDatesLabel.value}
        </p>
        <nav
          aria-label="Footer navigation"
          className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 pt-2"
        >
          {primaryNavItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-[0.7rem] font-semibold uppercase tracking-[0.16em] text-[#fffaf0]/85 transition-colors hover:text-white"
            >
              {item.label}
            </Link>
          ))}
          <Link
            href="/announcements"
            className="text-[0.7rem] font-semibold uppercase tracking-[0.16em] text-[#fffaf0]/85 transition-colors hover:text-white"
          >
            Updates
          </Link>
        </nav>
      </div>
    </footer>
  );
}
