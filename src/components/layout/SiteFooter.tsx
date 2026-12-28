import Link from "next/link";
import { OliveRule } from "@/components/motifs/OliveRule";
import { SyroMalabarCross } from "@/components/motifs/SyroMalabarCross";
import { phaseZeroNavItems } from "@/config/navigation";
import { weddingConfig } from "@/config/wedding.placeholders";

export function SiteFooter() {
  return (
    <footer className="dark-cinema-grain border-t border-gold-soft/20 text-ivory">
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-6 px-5 py-14 text-center sm:px-8 sm:py-16">
        <SyroMalabarCross size={28} className="text-gold-soft" />
        <p className="font-serif text-2xl tracking-[0.04em] sm:text-3xl">
          {weddingConfig.brandTitle}
        </p>
        <p className="max-w-md text-xs uppercase tracking-[0.22em] text-gold-soft/85">
          {weddingConfig.traditionLabel}
        </p>
        <OliveRule tone="light" className="max-w-xs" />
        <nav aria-label="Footer navigation" className="flex flex-wrap items-center justify-center gap-x-7 gap-y-2">
          {phaseZeroNavItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="min-h-11 inline-flex items-center text-[0.72rem] uppercase tracking-[0.18em] text-ivory/75 transition-colors hover:text-gold-soft"
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <p className="max-w-lg text-xs leading-relaxed text-ivory/60">
          Phase 0 Foundation Build — Configuration placeholders are active until verified wedding
          details and Supabase credentials are supplied.
        </p>
      </div>
    </footer>
  );
}
