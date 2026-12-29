export interface NavItem {
  readonly href: string;
  readonly label: string;
}

/**
 * Navigation strictly includes implemented routes so zero dead links exist.
 */
export const primaryNavItems: readonly NavItem[] = [
  { href: "/", label: "Invitation" },
  { href: "/#pc-main-event", label: "Schedule" },
  { href: "/map", label: "Map" },
  { href: "/blessings", label: "Blessings" },
  { href: "/gallery", label: "Gallery" },
  { href: "/story", label: "Our Story" },
] as const;
