import { cn } from "@/lib/utils/cn";

interface OliveRuleProps {
  className?: string;
  tone?: "gold" | "olive" | "light";
}

/**
 * Restrained horizontal hairline divider with subtle olive-leaf diamond center.
 */
export function OliveRule({ className, tone = "gold" }: OliveRuleProps) {
  const colorClass =
    tone === "light"
      ? "text-gold-soft/75"
      : tone === "olive"
        ? "text-olive/60"
        : "text-gold";

  return (
    <div
      className={cn("flex w-full items-center justify-center gap-3", colorClass, className)}
      aria-hidden="true"
    >
      <span className="h-px flex-1 max-w-24 bg-current opacity-50" />
      <svg width="26" height="10" viewBox="0 0 26 10" fill="none">
        <path
          d="M1 5H9M17 5H25"
          stroke="currentColor"
          strokeWidth="0.9"
          strokeLinecap="round"
          opacity="0.65"
        />
        <path
          d="M13 1.4L16.2 5L13 8.6L9.8 5L13 1.4Z"
          stroke="currentColor"
          strokeWidth="0.9"
        />
        <circle cx="13" cy="5" r="0.9" fill="currentColor" />
      </svg>
      <span className="h-px flex-1 max-w-24 bg-current opacity-50" />
    </div>
  );
}
