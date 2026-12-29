import { cn } from "@/lib/utils/cn";

interface KeralaBotanicalSprigProps {
  className?: string;
  size?: number;
  flipX?: boolean;
  flipY?: boolean;
}

/**
 * Hand-drawn-style minimalist Kerala olive & jasmine corner filigree.
 * Used sparingly to frame stationery corners without clutter.
 */
export function KeralaBotanicalSprig({
  className,
  size = 84,
  flipX = false,
  flipY = false,
}: KeralaBotanicalSprigProps) {
  const transform =
    flipX || flipY ? `scale(${flipX ? -1 : 1}, ${flipY ? -1 : 1})` : undefined;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn("pointer-events-none select-none", className)}
      style={transform ? { transform } : undefined}
      aria-hidden="true"
    >
      {/* Main sweeping vine arc */}
      <path
        d="M8 108C14 70 38 38 82 22C94 18 104 14 112 10"
        stroke="currentColor"
        strokeWidth="0.95"
        strokeLinecap="round"
        opacity="0.72"
      />
      {/* Delicate olive leaves along the branch */}
      <path
        d="M28 66C18 62 12 52 14 44C23 48 30 56 28 66Z"
        stroke="currentColor"
        strokeWidth="0.85"
        fill="currentColor"
        fillOpacity="0.12"
      />
      <path
        d="M42 50C40 38 46 28 54 24C54 34 49 44 42 50Z"
        stroke="currentColor"
        strokeWidth="0.85"
        fill="currentColor"
        fillOpacity="0.12"
      />
      <path
        d="M52 40C62 42 70 50 72 58C62 56 54 49 52 40Z"
        stroke="currentColor"
        strokeWidth="0.85"
        fill="currentColor"
        fillOpacity="0.1"
      />
      <path
        d="M72 28C74 18 82 12 90 10C88 18 80 25 72 28Z"
        stroke="currentColor"
        strokeWidth="0.85"
        fill="currentColor"
        fillOpacity="0.1"
      />
      {/* Subtle 5-petal mullappoo (jasmine) buds */}
      <circle cx="34" cy="74" r="2.2" stroke="currentColor" strokeWidth="0.8" />
      <circle cx="34" cy="74" r="0.7" fill="currentColor" />
      <circle cx="66" cy="24" r="1.9" stroke="currentColor" strokeWidth="0.8" />
      <circle cx="88" cy="30" r="1.4" fill="currentColor" opacity="0.55" />
    </svg>
  );
}
