import type { ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

export type BadgeTone = "neutral" | "olive" | "gold" | "dark";

const TONE_CLASSES: Record<BadgeTone, string> = {
  neutral: "bg-beige text-ink-muted border-linen/70",
  olive: "bg-olive-mist text-olive-deep border-olive/25",
  gold: "bg-ivory-soft text-gold-ink border-gold/45",
  dark: "bg-obsidian-muted text-gold-soft border-gold-soft/30",
};

interface BadgeProps {
  tone?: BadgeTone;
  className?: string;
  children: ReactNode;
}

export function Badge({ tone = "neutral", className, children }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-[var(--radius-editorial)] border px-2.5 py-1 text-[0.68rem] font-medium uppercase tracking-[0.16em] whitespace-nowrap",
        TONE_CLASSES[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}
