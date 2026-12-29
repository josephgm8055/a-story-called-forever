export interface NavItem {
  readonly href: string;
  readonly label: string;
}

/**
 * Navigation strictly includes implemented routes so zero dead links exist.
 */
export const primaryNavItems: readonly NavItem[] = [
  { href: "/", label: "Invitation" },
  { href: "/#schedule", label: "Schedule" },
  { href: "/map", label: "Map" },
  { href: "/story", label: "Our Story" },
  { href: "/design-system", label: "Design System" },
] as const;
