import { cn } from "@/lib/utils/cn";

interface SyroMalabarCrossProps {
  className?: string;
  size?: number;
  label?: string;
}

/**
 * Minimalist single-weight SVG inspired by the St. Thomas (Mar Thoma) Cross
 * heritage of Kerala's Syro-Malabar Catholic tradition.
 * Flared trefoil arms, open central sanctuary geometry, restrained line weight.
 */
export function SyroMalabarCross({
  className,
  size = 36,
  label,
}: SyroMalabarCrossProps) {
  const isDecorative = !label;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn("shrink-0", className)}
      aria-hidden={isDecorative ? true : undefined}
      role={isDecorative ? undefined : "img"}
      aria-label={label}
    >
      {/* Vertical and horizontal flared arms */}
      <path
        d="M24 6C22.4 8.2 21.8 10.6 22.8 13.5L22.8 22.8H13.5C10.6 21.8 8.2 22.4 6 24C8.2 25.6 10.6 26.2 13.5 25.2H22.8V34.5C21.8 37.4 22.4 39.8 24 42C25.6 39.8 26.2 37.4 25.2 34.5V25.2H34.5C37.4 26.2 39.8 25.6 42 24C39.8 22.4 37.4 21.8 34.5 22.8H25.2V13.5C26.2 10.6 25.6 8.2 24 6Z"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      {/* Subtle budded terminal pearls */}
      <circle cx="24" cy="4.2" r="1.1" fill="currentColor" />
      <circle cx="24" cy="43.8" r="1.1" fill="currentColor" />
      <circle cx="4.2" cy="24" r="1.1" fill="currentColor" />
      <circle cx="43.8" cy="24" r="1.1" fill="currentColor" />
      {/* Inner lotus-inspired stepped base arc & center medallion */}
      <circle cx="24" cy="24" r="2.2" stroke="currentColor" strokeWidth="1" />
      <path
        d="M17.5 39.5C19.6 37.9 21.8 37.2 24 37.2C26.2 37.2 28.4 37.9 30.5 39.5"
        stroke="currentColor"
        strokeWidth="0.9"
        strokeLinecap="round"
        opacity="0.7"
      />
    </svg>
  );
}
