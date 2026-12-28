import type {
  CeremonySlotConfig,
  EditorialDesignToken,
  FeatureFlagsConfig,
  PhaseRoadmapItem,
  PlaceholderField,
  WeddingPhase,
} from "@/types/domain";

/**
 * Configuration placeholders ONLY.
 *
 * IMPORTANT: No real names, dates, venues, contact numbers, scripture selections,
 * or guest details are fabricated in this repository. Replace each value with
 * verified details (or Supabase `site_settings` records starting in Phase 1).
 */
export const weddingConfig = {
  brandTitle: "A Story Called Forever",
  traditionLabel: "Kerala Syro-Malabar Catholic Wedding",
  defaultPhase: "pre_wedding" as WeddingPhase,
  primaryTimezone: "Asia/Kolkata",

  couple: {
    brideDisplayName: {
      value: "[BRIDE_DISPLAY_NAME]",
      isPlaceholder: true,
      note: "Replace with bride's preferred display name.",
    },
    groomDisplayName: {
      value: "[GROOM_DISPLAY_NAME]",
      isPlaceholder: true,
      note: "Replace with groom's preferred display name.",
    },
    monogramInitials: {
      value: "B·G",
      isPlaceholder: true,
      note: "Replace with the couple's two-letter monogram.",
    },
    brideParents: {
      value: "[BRIDE_PARENTS_AND_HOUSE_NAME]",
      isPlaceholder: true,
      note: "Optional parents and Tharavad / parish origin.",
    },
    groomParents: {
      value: "[GROOM_PARENTS_AND_HOUSE_NAME]",
      isPlaceholder: true,
      note: "Optional parents and Tharavad / parish origin.",
    },
  } satisfies Record<string, PlaceholderField<string>>,

  weddingSummary: {
    dateLabel: {
      value: "[WEDDING_DATE_IST]",
      isPlaceholder: true,
      note: "ISO UTC timestamp and display date configured in Supabase.",
    },
    parishLocation: {
      value: "[PARISH_CHURCH_NAME · CITY, KERALA]",
      isPlaceholder: true,
      note: "Confirmed church name, diocese (optional), and city.",
    },
    scripturePlaceholder: {
      value: "[PREFERRED_SCRIPTURE_VERSE_AND_REFERENCE]",
      isPlaceholder: true,
      note: "Supply your chosen liturgical verse and translation.",
    },
    malayalamGreeting: {
      value: "[OPTIONAL_MALAYALAM_LITURGICAL_GREETING]",
      isPlaceholder: true,
      note: "Toggle off if English-only copy is preferred.",
    },
  } satisfies Record<string, PlaceholderField<string>>,

  ceremonySlots: [
    {
      slug: "betrothal",
      title: "Betrothal (Manassammatham)",
      malayalamSubtitle: null,
      eventType: "betrothal",
      startsAtIso: null,
      endsAtIso: null,
      venueLabel: "[BETROTHAL_PARISH_OR_VENUE]",
      dressCodeNote: "[DRESS_CODE_TO_BE_CONFIRMED]",
      etiquetteNote: "Include only if a separate betrothal ceremony is celebrated.",
      isPlaceholder: true,
    },
    {
      slug: "holy-matrimony",
      title: "Holy Matrimony (Syro-Malabar Qurbana)",
      malayalamSubtitle: null,
      eventType: "holy_matrimony",
      startsAtIso: null,
      endsAtIso: null,
      venueLabel: "[PARISH_CHURCH_NAME]",
      dressCodeNote: "[MODEST_CHURCH_ATTIRE_GUIDANCE]",
      etiquetteNote: "Minnukettu, Manthrakodi, and liturgical photography notes go here.",
      isPlaceholder: true,
    },
    {
      slug: "reception",
      title: "Wedding Reception",
      malayalamSubtitle: null,
      eventType: "reception",
      startsAtIso: null,
      endsAtIso: null,
      venueLabel: "[RECEPTION_HALL_NAME]",
      dressCodeNote: "[RECEPTION_ATTIRE_GUIDANCE]",
      etiquetteNote: "Seating, parking, and dining schedule notes go here.",
      isPlaceholder: true,
    },
  ] satisfies readonly CeremonySlotConfig[],

  features: {
    aiPortraitStudioEnabled: false,
    guestPhotoUploadsEnabled: false,
    rsvpOpen: false,
    timeCapsuleUnlockAtIso: null,
  } satisfies FeatureFlagsConfig,
} as const;

export const editorialColorTokens: readonly EditorialDesignToken[] = [
  {
    name: "Ivory Parchment",
    cssVar: "--color-ivory",
    hex: "#F8F5EF",
    role: "Primary light canvas",
    contrastNote: "Use Obsidian-Olive ink for 14.9:1 contrast.",
  },
  {
    name: "Warm Beige",
    cssVar: "--color-beige",
    hex: "#E9E1D3",
    role: "Secondary editorial band & stationery cards",
    contrastNote: "Subtle elevation without heavy drop shadows.",
  },
  {
    name: "Champagne Gold",
    cssVar: "--color-gold",
    hex: "#C2A66E",
    role: "Hairline rules, wax seal sheen & decorative accents",
    contrastNote: "Decorative on ivory; use Antique Gold for text.",
  },
  {
    name: "Antique Gold",
    cssVar: "--color-gold-ink",
    hex: "#7A6332",
    role: "Accessible gold typography & focus indicators on ivory",
    contrastNote: "Meets WCAG AA contrast on light parchment.",
  },
  {
    name: "Muted Olive",
    cssVar: "--color-olive",
    hex: "#5C6650",
    role: "Kerala botanical accent & primary CTA fill",
    contrastNote: "Paired with Ivory text for readable actions.",
  },
  {
    name: "Obsidian Olive",
    cssVar: "--color-obsidian",
    hex: "#1B1C19",
    role: "Dark cinematic staging & primary editorial ink",
    contrastNote: "Used for envelope stage, hero scrim & finale.",
  },
] as const;

export const deliveryRoadmap: readonly PhaseRoadmapItem[] = [
  {
    phase: "Phase 0",
    title: "Foundation & Design System",
    status: "current",
    summary: "Next.js 16, strict TypeScript, Tailwind v4 tokens, motifs, UI primitives, and Supabase wiring.",
    features: ["App Shell", "Design Tokens", "Christian Motifs", "CI & Tests"],
  },
  {
    phase: "Phase 1",
    title: "Database, Auth & Security Core",
    status: "next",
    summary: "PostgreSQL migrations, RLS policies, storage quarantine buckets, rate limits, and admin MFA.",
    features: ["Supabase Schema", "RLS Policies", "Admin Auth", "Audit Logs"],
  },
  {
    phase: "Phase 2",
    title: "Core Editorial Invitation",
    status: "planned",
    summary: "Envelope reveal, personalised links, hero, love story, illustrated map, schedule, and voice audio.",
    features: ["Envelope Opening", "Personalised Invite", "Illustrated Map", "Voice Invitation"],
  },
  {
    phase: "Phase 3",
    title: "Interactive Guest Flows",
    status: "planned",
    summary: "Validated RSVP, pre-moderated blessings, curated gallery with uploads, and server-graded quiz.",
    features: ["RSVP", "Blessing Wall", "Wedding Gallery", "Couple Quiz"],
  },
  {
    phase: "Phase 4",
    title: "Administration Dashboard",
    status: "planned",
    summary: "Household CRM, CSV import/export, WhatsApp share links, moderation queues, and live CMS.",
    features: ["Guest CRM", "Moderation", "Content CMS", "Exports"],
  },
  {
    phase: "Phase 5–6",
    title: "Live Mode, Keepsakes & Launch",
    status: "planned",
    summary: "Wedding-day live feed, sealed time capsule, budget-capped AI portrait studio, thank-you finale, QA.",
    features: ["Live Mode", "Time Capsule", "AI Portrait Studio", "Thank-You Finale"],
  },
] as const;
