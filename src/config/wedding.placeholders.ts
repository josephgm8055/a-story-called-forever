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
      value: "Christymol James",
      isPlaceholder: false,
      note: "Confirmed by the couple.",
    },
    groomDisplayName: {
      value: "Joseph George",
      isPlaceholder: false,
      note: "Confirmed by the couple.",
    },
    monogramInitials: {
      value: "C·J",
      isPlaceholder: false,
      note: "Christymol James & Joseph George.",
    },
    brideParents: {
      value: "Mr. James (late) & Mrs. Lissy James",
      isPlaceholder: false,
      note: "Confirmed — optional family / Tharavad house name can be added.",
    },
    groomParents: {
      value: "Mr. George Joseph & Mrs. Molly George",
      isPlaceholder: false,
      note: "Confirmed — optional family / Tharavad house name can be added.",
    },
  } satisfies Record<string, PlaceholderField<string>>,

  weddingSummary: {
    dateLabel: {
      value: "Date To Be Announced",
      isPlaceholder: true,
      note: "ISO UTC timestamp and display date configured in Supabase.",
    },
    parishLocation: {
      value: "St. Thomas Mount Church · Kothanalloor, Kerala",
      isPlaceholder: false,
      note: "Verified from shared Google Maps pin (Kanakkary P.O., 686632).",
    },
    scripturePlaceholder: {
      value: "[Preferred Scripture Verse & Reference]",
      isPlaceholder: true,
      note: "Supply your chosen liturgical verse and translation.",
    },
    malayalamGreeting: {
      value: "സ്നേഹം എന്നെന്നും നിലനിൽക്കുന്നു",
      isPlaceholder: true,
      note: "Illustrative Malayalam line ('Love endures forever') — confirm or toggle off.",
    },
    malayalamTranslation: {
      value: "Illustrative phrase — replace with your chosen liturgical Malayalam blessing.",
      isPlaceholder: true,
      note: "Caption clarifying this is replaceable sample liturgical phrasing.",
    },
  } satisfies Record<string, PlaceholderField<string>>,

  media: {
    heroPortrait: {
      src: "/images/hero-couple-portrait.jpg",
      alt: "Back-view editorial illustration of a Kerala Christian bride and groom beneath a heritage parish church arch",
      isEditorialArtwork: true,
    },
    heroLandscape: {
      src: "/images/hero-couple-landscape.jpg",
      alt: "Wide editorial illustration of a Kerala Christian bride and groom walking hand in hand across a sunlit parish courtyard",
      isEditorialArtwork: true,
    },
    stationeryStillLife: {
      src: "/images/stationery-still-life.jpg",
      alt: "Deckled ivory cotton envelope with gold wax seal, wedding bands, fresh Kerala jasmine, and olive leaves",
      isEditorialArtwork: true,
    },
  },

  audio: {
    /** Supply a real HTTPS/local .m4a or .mp3 recording URL when ready. Null enables gentle ambient preview chord. */
    voiceNoteUrl: null as string | null,
    title: "Voice Invitation Preview",
    speakerLabel: "Christymol & Joseph (Recording Pending)",
    transcriptPlaceholder:
      "[Your personal spoken invitation transcript will appear here once recorded. In preview mode, playback sounds a quiet ambient organ-inspired chord so you can test volume, pause, and accessibility controls without autoplay.]",
  },

  ceremonySlots: [
    {
      slug: "betrothal",
      title: "Betrothal (Manassammatham)",
      malayalamSubtitle: "മനസ്സമ്മതം",
      eventType: "betrothal",
      startsAtIso: null,
      endsAtIso: null,
      venueLabel: "St. Mary's Mount Syro-Malabar Church, Mannar (Poozhikol)",
      dressCodeNote: "[Modest traditional or formal attire]",
      etiquetteNote:
        "Betrothal blessing at St. Mary's Mount Church, Mannar, followed by fellowship at the bride's home nearby.",
      isPlaceholder: true,
    },
    {
      slug: "holy-matrimony",
      title: "Holy Matrimony (Syro-Malabar Qurbana)",
      malayalamSubtitle: "വിവാഹ ആശീർവ്വാദം",
      eventType: "holy_matrimony",
      startsAtIso: null,
      endsAtIso: null,
      venueLabel: "St. Thomas Mount Syro-Malabar Catholic Church, Kothanalloor",
      dressCodeNote: "[Modest church attire — Kerala Kasavu or formal]",
      etiquetteNote:
        "Sacrament of Holy Matrimony featuring the blessing of the rings, Minnukettu, and Manthrakodi.",
      isPlaceholder: true,
    },
    {
      slug: "reception",
      title: "Wedding Reception",
      malayalamSubtitle: "സദ്യയും സ്വീകരണവും",
      eventType: "reception",
      startsAtIso: null,
      endsAtIso: null,
      venueLabel: "St. Thomas Mount Parish Hall, Kothanalloor",
      dressCodeNote: "[Evening formal or festive Kerala attire]",
      etiquetteNote:
        "Dining schedule, parking access, and family celebration notes will be confirmed here.",
      isPlaceholder: true,
    },
  ] satisfies readonly CeremonySlotConfig[],

  storyChaptersPreview: [
    {
      chapter: "Chapter I",
      dateLabel: "[First Meeting Date]",
      title: "Where paths first crossed",
      location: "[City / Parish]",
      body: "[Replace this chapter with the true story of how you met — a quiet memory, a shared prayer, or a conversation that lingered.]",
    },
    {
      chapter: "Chapter II",
      dateLabel: "[Season & Year]",
      title: "Growing in grace & friendship",
      location: "[City / Region]",
      body: "[Share the moments, journeys, and family blessings that shaped your bond and led you closer together.]",
    },
    {
      chapter: "Chapter III",
      dateLabel: "[Proposal / Engagement Date]",
      title: "A promise before God and family",
      location: "[Location]",
      body: "[Tell loved ones about the engagement or the moment both families gathered to bless your future together.]",
    },
  ] as const,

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
    hex: "#181916",
    role: "Dark cinematic staging & primary editorial ink",
    contrastNote: "Used for envelope stage, hero scrim & finale.",
  },
] as const;

export const deliveryRoadmap: readonly PhaseRoadmapItem[] = [
  {
    phase: "Phase 0",
    title: "Foundation & Design System",
    status: "current",
    summary:
      "Next.js 16, strict TypeScript, Tailwind v4 tokens, motifs, UI primitives, and Supabase wiring.",
    features: ["App Shell", "Design Tokens", "Christian Motifs", "CI & Tests"],
  },
  {
    phase: "Phase 1",
    title: "Database, Auth & Security Core",
    status: "next",
    summary:
      "PostgreSQL migrations, RLS policies, storage quarantine buckets, rate limits, and admin MFA.",
    features: ["Supabase Schema", "RLS Policies", "Admin Auth", "Audit Logs"],
  },
  {
    phase: "Phase 2",
    title: "Core Editorial Invitation",
    status: "planned",
    summary:
      "Envelope reveal, personalised links, hero, love story, illustrated map, schedule, and voice audio.",
    features: ["Envelope Opening", "Personalised Invite", "Illustrated Map", "Voice Invitation"],
  },
  {
    phase: "Phase 3",
    title: "Interactive Guest Flows",
    status: "planned",
    summary:
      "Validated RSVP, pre-moderated blessings, curated gallery with uploads, and server-graded quiz.",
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
    summary:
      "Wedding-day live feed, sealed time capsule, budget-capped AI portrait studio, thank-you finale, QA.",
    features: ["Live Mode", "Time Capsule", "AI Portrait Studio", "Thank-You Finale"],
  },
] as const;
