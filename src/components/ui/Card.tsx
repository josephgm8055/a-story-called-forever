import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

export type CardTone = "ivory" | "beige" | "obsidian";

const TONE_CLASSES: Record<CardTone, string> = {
  ivory: "bg-ivory border border-linen/60 text-obsidian shadow-[var(--shadow-paper)]",
  beige: "bg-beige/65 border border-linen/70 text-obsidian",
  obsidian: "bg-obsidian-soft border border-gold-soft/25 text-ivory",
};

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  tone?: CardTone;
  children: ReactNode;
}

export function Card({ tone = "ivory", className, children, ...props }: CardProps) {
  return (
    <div
      className={cn(
        "rounded-[var(--radius-card)] p-6 sm:p-8",
        TONE_CLASSES[tone],
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}
