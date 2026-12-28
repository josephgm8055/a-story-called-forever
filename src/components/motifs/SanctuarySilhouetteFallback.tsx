import { cn } from "@/lib/utils/cn";
import { SyroMalabarCross } from "./SyroMalabarCross";

interface SanctuarySilhouetteFallbackProps {
  label?: string;
  className?: string;
  tone?: "light" | "dark";
}

/**
 * Bespoke Kerala heritage church arch & palm parchment illustration
 * displayed whenever a couple photograph fails to load or is not yet supplied.
 */
export function SanctuarySilhouetteFallback({
  label = "Editorial image unavailable — awaiting photograph",
  className,
  tone = "dark",
}: SanctuarySilhouetteFallbackProps) {
  const isDark = tone === "dark";

  return (
    <div
      className={cn(
        "flex h-full w-full flex-col items-center justify-center gap-5 px-6 py-10 text-center",
        isDark ? "dark-cinema-grain text-gold-soft" : "parchment-card text-gold-ink",
        className,
      )}
      role="img"
      aria-label={label}
    >
      <svg
        viewBox="0 0 260 160"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full max-w-[230px] opacity-80"
        aria-hidden="true"
      >
        {/* Outer colonnade arch */}
        <path
          d="M36 148V82C36 42 78 16 130 16C182 16 224 42 224 82V148"
          stroke="currentColor"
          strokeWidth="1.2"
        />
        <path
          d="M52 148V86C52 52 86 30 130 30C174 30 208 52 208 86V148"
          stroke="currentColor"
          strokeWidth="0.7"
          opacity="0.55"
        />
        {/* Ground stone line */}
        <line x1="16" y1="148" x2="244" y2="148" stroke="currentColor" strokeWidth="1" opacity="0.7" />
        {/* Delicate palm frond lines */}
        <path d="M24 148C26 116 32 96 42 82M42 82C30 82 22 86 16 94M42 82C36 74 28 70 18 70" stroke="currentColor" strokeWidth="0.75" opacity="0.45" />
        <path d="M236 148C234 116 228 96 218 82M218 82C230 82 238 86 244 94M218 82C224 74 232 70 242 70" stroke="currentColor" strokeWidth="0.75" opacity="0.45" />
      </svg>
      <SyroMalabarCross size={24} />
      <p
        className={cn(
          "max-w-xs text-[0.7rem] uppercase tracking-[0.2em]",
          isDark ? "text-ivory/65" : "text-ink-muted",
        )}
      >
        {label}
      </p>
    </div>
  );
}
