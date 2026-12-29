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
    groomDisplayName: {
      value: "Joseph George",
      isPlaceholder: false,
      note: "Confirmed by the couple.",
    },
    brideDisplayName: {
      value: "Christymol James",
      isPlaceholder: false,
      note: "Confirmed by the couple.",
    },
    monogramInitials: {
      value: "J·C",
      isPlaceholder: false,
      note: "Joseph George & Christymol James.",
    },
    groomParents: {
      value: "Mr. George Joseph & Mrs. Molly George, Mukalel",
      isPlaceholder: false,
      note: "Confirmed family and house name (Mukalel).",
    },
    brideParents: {
      value: "Mr. CV James (late) & Mrs. Lissy James, Chakkalayil",
      isPlaceholder: false,
      note: "Confirmed family and house name (Chakkalayil).",
    },
  } satisfies Record<string, PlaceholderField<string>>,

  bestCompliments: ["Thomas George", "Seenamol Thomas"] as const,

  weddingSummary: {
    dateLabel: {
      value: "23 January 2027 · 11:00 AM",
      isPlaceholder: false,
      note: "Holy Matrimony (Qurbana) at 11:00 AM IST; Reception at 1:00 PM IST.",
    },
    engagementDateLabel: {
      value: "16 January 2027 · 12:00 PM",
      isPlaceholder: false,
      note: "Betrothal at 12:00 noon IST, followed by lunch at Parish Hall, Mannar.",
    },
    bothDatesLabel: {
      value: "16 & 23 January 2027",
      isPlaceholder: false,
      note: "Engagement (16 Jan 2027, 12:00 PM) and Wedding (23 Jan 2027, 11:00 AM).",
    },
    parishLocation: {
      value: "St. Thomas Mount Church · Nambiyakulam",
      isPlaceholder: false,
      note: "Verified from shared Google Maps pin (Kanakkary P.O., 686632).",
    },
    engagementParishLocation: {
      value: "St. Mary's Mount Church · Mannar",
      isPlaceholder: false,
      note: "Verified from shared Google Maps pin (Poozhikol, 686604).",
    },
    scripturePlaceholder: {
      value: "“Therefore what God has joined together, let no one separate.”",
      isPlaceholder: false,
      note: "Mark 10:9",
    },
    malayalamGreeting: {
      value: "സ്നേഹം ഒരുനാളും അവസാനിക്കുന്നില്ല.",
      isPlaceholder: false,
      note: "1 Corinthians 13:8 (Malayalam Bible).",
    },
    malayalamTranslation: {
      value: "“Love never ends.” — 1 Corinthians 13:8",
      isPlaceholder: false,
      note: "Authentic Scripture blessing paired with the Malayalam verse.",
    },
  } satisfies Record<string, PlaceholderField<string>>,

  verses: {
    hero: {
      text: "We love because he first loved us.",
      reference: "1 John 4:19",
    },
    invitation: {
      text: "And over all these virtues put on love, which binds them all together in perfect unity.",
      reference: "Colossians 3:14",
    },
    scriptureBand: {
      text: "Therefore what God has joined together, let no one separate.",
      reference: "Mark 10:9",
    },
    schedule: {
      text: "He has made everything beautiful in its time.",
      reference: "Ecclesiastes 3:11",
    },
    map: {
      text: "The heart of man plans his way, but the Lord establishes his steps.",
      reference: "Proverbs 16:9",
    },
    story: {
      text: "I have found the one whom my soul loves.",
      reference: "Song of Solomon 3:4",
    },
    blessings: {
      text: "We give thanks to God always for all of you, constantly mentioning you in our prayers.",
      reference: "1 Thessalonians 1:2",
    },
    gallery: {
      text: "The Lord has done great things for us, and we are filled with joy.",
      reference: "Psalm 126:3",
    },
    rsvp: {
      text: "A cord of three strands is not quickly broken.",
      reference: "Ecclesiastes 4:12",
    },
  } as const,

  media: {
    heroPortrait: {
      src: "/images/couple-hero-portrait.jpg",
      alt: "Joseph George and Christymol James standing together holding roses",
      isEditorialArtwork: false,
    },
    heroLandscape: {
      src: "/images/couple-hero-desktop.jpg",
      alt: "Joseph George and Christymol James standing together holding roses",
      isEditorialArtwork: false,
    },
    stationeryStillLife: {
      src: "/images/stationery-still-life.jpg",
      alt: "Ivory handmade envelope with gold wax seal, two gold wedding rings, and white jasmine sprig",
      isEditorialArtwork: true,
    },
    storyBanner: {
      src: "/images/couple-matching-jackets.jpg",
      alt: "Joseph George and Christymol James in matching beige jackets",
    },
    coupleMoments: [
      {
        src: "/images/couple-hero-portrait.jpg",
        alt: "Joseph George and Christymol James holding a bouquet of roses",
      },
      {
        src: "/images/couple-hills-close.jpg",
        alt: "Joseph George and Christymol James on a hillside drive",
      },
      {
        src: "/images/couple-hills-smile.jpg",
        alt: "Joseph George and Christymol James smiling together outdoors",
      },
      {
        src: "/images/couple-evening.jpg",
        alt: "Joseph George and Christymol James evening portrait",
      },
    ],
    galleryPortraits: [
      {
        id: "portrait-roses",
        src: "/images/couple-hero-portrait.jpg",
        alt: "Joseph George and Christymol James holding a bouquet of roses",
        caption: "With roses in hand",
      },
      {
        id: "portrait-forest",
        src: "/images/couple-forest-smile.jpg",
        alt: "Joseph George and Christymol James smiling together outdoors",
        caption: "Quiet laughter together",
      },
      {
        id: "portrait-jackets",
        src: "/images/couple-matching-jackets.jpg",
        alt: "Joseph George and Christymol James in matching beige jackets",
        caption: "Side by side",
      },
      {
        id: "portrait-hills-close",
        src: "/images/couple-hills-close.jpg",
        alt: "Joseph George and Christymol James on a hillside drive",
        caption: "Hills & open skies",
      },
      {
        id: "portrait-hills-smile",
        src: "/images/couple-hills-smile.jpg",
        alt: "Joseph George and Christymol James smiling on the hillside",
        caption: "Warm smiles outdoors",
      },
      {
        id: "portrait-evening",
        src: "/images/couple-evening.jpg",
        alt: "Joseph George and Christymol James evening portrait",
        caption: "Evening light",
      },
    ],
  },

  audio: {
    /** Supply a real HTTPS/local .m4a or .mp3 recording URL when ready. Null enables uplifting instrumental background music. */
    voiceNoteUrl: null as string | null,
    title: "Background Music & Voice Invitation",
    speakerLabel: "Joseph & Christymol",
    transcriptPlaceholder:
      "Our spoken invitation will appear here shortly. Enjoy a warm, uplifting instrumental melody in the meantime.",
  },

  ceremonySlots: [
    {
      slug: "betrothal",
      title: "Betrothal (Manassammatham)",
      malayalamSubtitle: "മനസ്സമ്മതം",
      eventType: "betrothal",
      startsAtIso: "2027-01-16T12:00:00+05:30",
      endsAtIso: null,
      dateLabel: "Saturday, 16 January 2027",
      timeLabel: "12:00 Noon · Lunch follows at Parish Hall, Mannar",
      venueLabel: "St. Mary's Mount Church & Parish Hall · Mannar",
      etiquetteNote:
        "Betrothal blessing at St. Mary's Mount Syro-Malabar Church, Mannar (Poozhikol) at 12:00 noon, followed by lunch at the Parish Hall, Mannar.",
      isPlaceholder: false,
    },
    {
      slug: "holy-matrimony",
      title: "Holy Matrimony (Syro-Malabar Qurbana)",
      malayalamSubtitle: "വിവാഹ ആശീർവ്വാദം",
      eventType: "holy_matrimony",
      startsAtIso: "2027-01-23T11:00:00+05:30",
      endsAtIso: null,
      dateLabel: "Saturday, 23 January 2027",
      timeLabel: "11:00 AM IST",
      venueLabel: "St. Thomas Mount Church · Nambiyakulam",
      etiquetteNote:
        "Sacrament of Holy Matrimony with Qurbana beginning at 11:00 AM, featuring the blessing of the rings, Minnukettu, and Manthrakodi.",
      isPlaceholder: false,
    },
    {
      slug: "reception",
      title: "Wedding Reception",
      malayalamSubtitle: "സദ്യയും സ്വീകരണവും",
      eventType: "reception",
      startsAtIso: "2027-01-23T13:00:00+05:30",
      endsAtIso: null,
      dateLabel: "Saturday, 23 January 2027",
      timeLabel: "1:00 PM IST",
      venueLabel: "St. Thomas Mount Parish Hall · Nambiyakulam",
      etiquetteNote:
        "Join our families directly beside the church at St. Thomas Mount Parish Hall at 1:00 PM for fellowship and wedding feast.",
      isPlaceholder: false,
    },
  ] satisfies readonly CeremonySlotConfig[],

  storyChaptersPreview: [
    {
      chapter: "Chapter I",
      dateLabel: "Date to be shared",
      title: "Where paths first crossed",
      location: "Kerala",
      body: "Share the story of how Joseph and Christymol first met — a quiet memory, a shared prayer, or a conversation that lingered.",
    },
    {
      chapter: "Chapter II",
      dateLabel: "Growing together",
      title: "Growing in grace & friendship",
      location: "Family & Friends",
      body: "The seasons, journeys, and family blessings that strengthened their bond and led them closer together.",
    },
    {
      chapter: "Chapter III",
      dateLabel: "16 January 2027",
      title: "A promise before God and family",
      location: "St. Mary's Mount Church · Mannar",
      body: "With gratitude to Almighty God, both families gather at Mannar to bless the betrothal ahead of Holy Matrimony on 23 January 2027 at Nambiyakulam.",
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
