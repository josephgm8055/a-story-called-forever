import { cn } from "@/lib/utils/cn";

interface KeralaArchDividerProps {
  className?: string;
}

/**
 * Architectural hairline arch inspired by historic Kerala Syro-Malabar parish colonnades.
 */
export function KeralaArchDivider({ className }: KeralaArchDividerProps) {
  return (
    <svg
      viewBox="0 0 360 44"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn("h-auto w-full max-w-md", className)}
      aria-hidden="true"
    >
      <path
        d="M0 36H126C136 36 142 29 148 18C156 6 168 3 180 3C192 3 204 6 212 18C218 29 224 36 234 36H360"
        stroke="currentColor"
        strokeWidth="0.9"
        opacity="0.55"
      />
      <path
        d="M28 40H134C144 40 150 32 156 22C162 12 170 9 180 9C190 9 198 12 204 22C210 32 216 40 226 40H332"
        stroke="currentColor"
        strokeWidth="0.6"
        opacity="0.32"
      />
      <circle cx="180" cy="24" r="2.1" fill="currentColor" opacity="0.7" />
      <path d="M180 14V34M172 24H188" stroke="currentColor" strokeWidth="0.7" opacity="0.5" />
    </svg>
  );
}
