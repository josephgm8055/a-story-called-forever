"use client";

import { Church, Heart } from "lucide-react";
import type { CeremonyTabKey } from "@/lib/events/scope";
import { cn } from "@/lib/utils/cn";

export function EventScopeSwitcher({
  value,
  onChange,
  tone = "dark",
  idPrefix = "scope-tab",
  className,
}: {
  value: CeremonyTabKey;
  onChange: (next: CeremonyTabKey) => void;
  tone?: "dark" | "light";
  idPrefix?: string;
  className?: string;
}) {
  const options: readonly { id: CeremonyTabKey; title: string; subtitle: string; icon: typeof Heart }[] = [
    { id: "engagement", title: "Engagement", subtitle: "16 Jan 2027 · Mannar", icon: Heart },
    { id: "wedding", title: "Wedding", subtitle: "23 Jan 2027 · Nambiyakulam", icon: Church },
  ];

  return (
    <div
      role="tablist"
      aria-label="Choose ceremony view"
      className={cn(
        "mx-auto grid w-full max-w-lg grid-cols-2 gap-1.5 rounded-full border p-1",
        tone === "dark"
          ? "border-gold-soft/35 bg-obsidian-soft/75"
          : "border-gold/45 bg-beige/70",
        className,
      )}
    >
      {options.map((opt) => {
        const active = value === opt.id;
        const Icon = opt.icon;
        return (
          <button
            key={opt.id}
            id={`${idPrefix}-${opt.id}`}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(opt.id)}
            className={cn(
              "flex min-h-12 flex-col items-center justify-center rounded-full px-3 py-1.5 text-center transition-colors cursor-pointer",
              active
                ? tone === "dark"
                  ? "bg-gold-soft text-obsidian shadow-sm"
                  : "bg-obsidian text-gold-soft shadow-sm"
                : tone === "dark"
                  ? "text-ivory/80 hover:text-gold-soft"
                  : "text-obsidian/80 hover:text-gold-ink",
            )}
          >
            <span className="inline-flex items-center gap-1.5 text-[0.68rem] font-semibold uppercase tracking-[0.14em] sm:text-xs">
              <Icon className="h-3.5 w-3.5 shrink-0" strokeWidth={1.6} aria-hidden="true" />
              {opt.title}
            </span>
            <span className="text-[0.58rem] tracking-[0.06em] opacity-80 sm:text-[0.62rem]">
              {opt.subtitle}
            </span>
          </button>
        );
      })}
    </div>
  );
}
