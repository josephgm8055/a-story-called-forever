import { cn } from "@/lib/utils/cn";
import { SyroMalabarCross } from "./SyroMalabarCross";

interface MonogramCrestProps {
  initials: string;
  size?: "sm" | "md" | "lg";
  tone?: "dark" | "light";
  isPlaceholder?: boolean;
  className?: string;
}

const SIZE_CLASSES = {
  sm: "h-12 w-12 text-xs",
  md: "h-20 w-20 text-base",
  lg: "h-28 w-28 text-xl",
} as const;

/**
 * Editorial wedding monogram crest framing a St. Thomas Cross mark above
 * configurable initials (uses placeholder initials until real couple names are supplied).
 */
export function MonogramCrest({
  initials,
  size = "md",
  tone = "dark",
  isPlaceholder = false,
  className,
}: MonogramCrestProps) {
  return (
    <div
      className={cn(
        "relative inline-flex flex-col items-center justify-center rounded-full border",
        SIZE_CLASSES[size],
        tone === "light"
          ? "border-gold-soft/55 bg-obsidian-soft/50 text-ivory"
          : "border-gold/65 bg-ivory/80 text-obsidian",
        className,
      )}
      aria-label={isPlaceholder ? `Placeholder wedding monogram ${initials}` : `Wedding monogram ${initials}`}
    >
      <span
        className={cn(
          "pointer-events-none absolute inset-1.5 rounded-full border",
          tone === "light" ? "border-gold-soft/25" : "border-gold/30",
        )}
        aria-hidden="true"
      />
      <SyroMalabarCross
        size={size === "sm" ? 14 : size === "md" ? 18 : 22}
        className={tone === "light" ? "text-gold-soft mb-0.5" : "text-gold-ink mb-0.5"}
      />
      <span className="font-serif tracking-[0.22em] pl-[0.22em] leading-none">{initials}</span>
    </div>
  );
}
