import { cn } from "@/lib/utils/cn";
import { SyroMalabarCross } from "./SyroMalabarCross";

interface WaxSealMedallionProps {
  initials: string;
  className?: string;
}

/**
 * Tactile sculpted wax seal illustration featuring irregular organic rim,
 * antique bronze-gold metallic depth, recessed bevel ring, and St. Thomas Cross.
 */
export function WaxSealMedallion({ initials, className }: WaxSealMedallionProps) {
  return (
    <div className={cn("relative inline-flex h-24 w-24 items-center justify-center sm:h-28 sm:w-28", className)}>
      <svg
        viewBox="0 0 120 120"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-full w-full drop-shadow-[0_14px_24px_rgba(0,0,0,0.65)]"
        aria-hidden="true"
      >
        <defs>
          <radialGradient id="wax-outer-grad" cx="34%" cy="28%" r="72%">
            <stop offset="0%" stopColor="#D7BE88" />
            <stop offset="38%" stopColor="#A98A52" />
            <stop offset="76%" stopColor="#775C2E" />
            <stop offset="100%" stopColor="#4F3B1A" />
          </radialGradient>
          <radialGradient id="wax-inner-grad" cx="62%" cy="68%" r="70%">
            <stop offset="0%" stopColor="#C8AA72" />
            <stop offset="55%" stopColor="#8E6F3C" />
            <stop offset="100%" stopColor="#5A4420" />
          </radialGradient>
        </defs>

        {/* Organic hand-poured wax perimeter */}
        <path
          d="M60 6C69 5 77 10 85 13C93 16 102 21 107 29C112 37 111 46 113 55C115 64 114 74 109 82C104 90 99 98 91 104C83 110 73 110 64 113C55 116 45 113 36 108C27 103 19 98 14 90C9 82 9 72 7 63C5 54 7 44 12 36C17 28 22 19 31 14C40 9 50 7 60 6Z"
          fill="url(#wax-outer-grad)"
        />
        {/* Subtle specular rim catch */}
        <path
          d="M25 26C35 16 49 11 64 12C76 13 88 18 96 27"
          stroke="#F2E4C4"
          strokeOpacity="0.45"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        {/* Recessed stamp basin */}
        <circle cx="60" cy="60" r="39" fill="url(#wax-inner-grad)" stroke="#4C3817" strokeOpacity="0.55" strokeWidth="1.4" />
        <circle cx="60" cy="60" r="34.5" stroke="#EAD8B0" strokeOpacity="0.45" strokeWidth="0.9" strokeDasharray="2 3" />
      </svg>

      {/* Embossed cross & monogram */}
      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-0.5 text-[#F6ECDA]">
        <SyroMalabarCross size={20} className="drop-shadow-[0_1px_1px_rgba(45,32,12,0.75)]" />
        <span className="font-serif text-[0.78rem] tracking-[0.22em] pl-[0.22em] drop-shadow-[0_1px_1px_rgba(45,32,12,0.75)] sm:text-sm">
          {initials}
        </span>
      </div>
    </div>
  );
}
