export interface NavItem {
  readonly href: string;
  readonly label: string;
}

/**
 * Phase 0 navigation only links to live, implemented routes.
 * Feature routes (/story, /map, /gallery, /blessings, /studio, /quiz, /live,
 * /time-capsule, /thank-you, /admin) are added as each phase ships so no dead links exist.
 */
export const phaseZeroNavItems: readonly NavItem[] = [
  { href: "/#vision", label: "Vision" },
  { href: "/#ceremonies", label: "Ceremonies" },
  { href: "/#roadmap", label: "Roadmap" },
  { href: "/design-system", label: "Design System" },
] as const;
