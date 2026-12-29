import { weddingConfig } from "@/config/wedding.placeholders";
import type { HouseholdSide } from "@/lib/dal/types";
import type { InviteEventScope } from "@/types/domain";

export interface CouplePresentation {
  side: HouseholdSide;
  firstName: string;
  secondName: string;
  pairLabel: string;
  monogram: string;
  parentsList: readonly string[];
  compliments: readonly string[];
}

export interface PersonBlock {
  name: string;
  lines: readonly string[];
}

export interface EventDetail {
  id: "betrothal" | "wedding";
  title: string;
  weekday: string;
  month: string;
  day: string;
  year: string;
  dateFull: string;
  time: string;
  startsAtIso: string;
  endsAtIso: string;
  venueHeading: string;
  venueName: string;
  venueSub: string;
  directionsUrl: string;
  directionsLabel: string;
  calendarTitle: string;
  calendarLocation: string;
  calendarUrl: string;
  reception: {
    heading: string;
    weekday: string;
    dateFull: string;
    hallName: string;
    timing: string;
    directionsUrl?: string;
  };
}

export interface CelebrationItem {
  title: string;
  weekday: string;
  dateFull: string;
  time?: string;
  venueLine1: string;
  venueLine2?: string;
  directionsUrl?: string;
  directionsAria?: string;
}

export interface ResidenceInfo {
  title: string;
  lines: readonly string[];
}

export interface PearlChapelContent {
  side: HouseholdSide;
  scope: InviteEventScope;
  greeting: string | null;
  firstName: string;
  secondName: string;
  pairLabel: string;
  monogram: string;
  introEyebrow: string;
  heroEyebrow: string;
  heroDateLabel: string;
  bibleVerse: string;
  bibleRef: string;
  invitationMessage: string;
  people: readonly [PersonBlock, PersonBlock];
  mainEvent: EventDetail;
  celebrations: readonly CelebrationItem[];
  defaultMapKey: "engagement" | "wedding";
  compliments: readonly string[];
  residence: ResidenceInfo;
  whatsappShareText: string;
}

/**
 * Returns side-aware couple naming, parent visibility, and best compliments
 * following Kerala Syro-Malabar wedding invitation etiquette.
 */
export function getCouplePresentation(side: HouseholdSide = "mutual"): CouplePresentation {
  const groom = weddingConfig.couple.groomDisplayName.value;
  const bride = weddingConfig.couple.brideDisplayName.value;
  const groomParents = weddingConfig.couple.groomParents.value;
  const brideParents = weddingConfig.couple.brideParents.value;

  if (side === "bride") {
    return {
      side,
      firstName: bride,
      secondName: groom,
      pairLabel: `${bride} & ${groom}`,
      monogram: "C·J",
      parentsList: [brideParents],
      compliments: weddingConfig.bestCompliments.bride,
    };
  }

  if (side === "groom") {
    return {
      side,
      firstName: groom,
      secondName: bride,
      pairLabel: `${groom} & ${bride}`,
      monogram: "J·C",
      parentsList: [groomParents],
      compliments: weddingConfig.bestCompliments.groom,
    };
  }

  return {
    side: "mutual",
    firstName: groom,
    secondName: bride,
    pairLabel: `${groom} & ${bride}`,
    monogram: weddingConfig.couple.monogramInitials.value,
    parentsList: [groomParents, brideParents],
    compliments: weddingConfig.bestCompliments.groom,
  };
}

function buildGoogleCalendarUrl(params: {
  title: string;
  startsAtIso: string;
  endsAtIso: string;
  location: string;
}): string {
  const fmt = (iso: string) =>
    new Date(iso).toISOString().replaceAll(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
  const query = new URLSearchParams({
    action: "TEMPLATE",
    text: params.title,
    dates: `${fmt(params.startsAtIso)}/${fmt(params.endsAtIso)}`,
    location: params.location,
  });
  return `https://calendar.google.com/calendar/render?${query.toString()}`;
}

export function formatGuestGreeting(raw?: string | null): string | null {
  if (!raw) return null;
  const cleaned = raw.trim().replace(/\s+/g, " ").slice(0, 72);
  if (!cleaned) return null;
  if (/^dear\b/i.test(cleaned)) return cleaned;
  return `Dear ${cleaned}`;
}

const BRIDE_BLOCK: PersonBlock = {
  name: "Christymol James",
  lines: [
    "Daughter of Mrs. Lissy James",
    "(Wife of Late Mr. C. V. James)",
    "Chakkalayil House",
    "Mannar, Kaduthuruthy",
  ],
};

const GROOM_BLOCK: PersonBlock = {
  name: "Joseph George",
  lines: [
    "Son of Mr. George Joseph & Mrs. Molly George",
    "Mukalel House",
    "Nambyakulam, Kothanalloor",
  ],
};

/**
 * Full dynamic content model for the Pearl Chapel wedding invitation experience.
 * Adapts names order, host message, family block, main ceremony vs secondary
 * celebrations, map target, best compliments, residence, and guest greeting.
 */
export function getPearlChapelContent(options: {
  side?: HouseholdSide;
  scope?: InviteEventScope;
  customName?: string | null;
} = {}): PearlChapelContent {
  const side: HouseholdSide = options.side ?? "bride";
  const scope: InviteEventScope = options.scope ?? "both";
  const greeting = formatGuestGreeting(options.customName);

  const isBride = side === "bride";
  const isGroom = side === "groom";

  const firstName = isBride ? "Christymol James" : "Joseph George";
  const secondName = isBride ? "Joseph George" : "Christymol James";
  const pairLabel = `${firstName} & ${secondName}`;
  const monogram = isBride ? "C·J" : "J·C";

  const people: readonly [PersonBlock, PersonBlock] = isBride
    ? [BRIDE_BLOCK, GROOM_BLOCK]
    : [GROOM_BLOCK, BRIDE_BLOCK];

  const betrothalEvent: EventDetail = {
    id: "betrothal",
    title: "Betrothal",
    weekday: "Saturday",
    month: "January",
    day: "16",
    year: "2027",
    dateFull: "16 January 2027",
    time: "12:00 PM",
    startsAtIso: "2027-01-16T12:00:00+05:30",
    endsAtIso: "2027-01-16T15:00:00+05:30",
    venueHeading: "The Church",
    venueName: "St. Mary’s Mount Church",
    venueSub: "Mannar",
    directionsUrl: "https://maps.app.goo.gl/VJc5gVV3a9TiDniWA",
    directionsLabel: "Directions: Betrothal",
    calendarTitle: `${pairLabel} – Betrothal Invitation`,
    calendarLocation: "St. Mary’s Mount Church, Mannar",
    calendarUrl: buildGoogleCalendarUrl({
      title: `${pairLabel} – Betrothal Invitation`,
      startsAtIso: "2027-01-16T12:00:00+05:30",
      endsAtIso: "2027-01-16T15:00:00+05:30",
      location: "St. Mary’s Mount Church, Mannar",
    }),
    reception: {
      heading: "Reception",
      weekday: "Saturday",
      dateFull: "16 January 2027",
      hallName: "St. George Parish Hall",
      timing: "Soon after the betrothal",
      directionsUrl: "https://maps.app.goo.gl/VJc5gVV3a9TiDniWA",
    },
  };

  const weddingEvent: EventDetail = {
    id: "wedding",
    title: "Wedding",
    weekday: "Saturday",
    month: "January",
    day: "23",
    year: "2027",
    dateFull: "23 January 2027",
    time: "11:00 AM",
    startsAtIso: "2027-01-23T11:00:00+05:30",
    endsAtIso: "2027-01-23T14:30:00+05:30",
    venueHeading: "The Church",
    venueName: "St. Thomas Mount Church",
    venueSub: "Nambyakulam",
    directionsUrl: "https://maps.app.goo.gl/bwhDvwgFPsxzjsZm9?g_st=ac",
    directionsLabel: "Directions: Wedding",
    calendarTitle: `${pairLabel} – Wedding Invitation`,
    calendarLocation: "St. Thomas Mount Church, Nambyakulam",
    calendarUrl: buildGoogleCalendarUrl({
      title: `${pairLabel} – Wedding Invitation`,
      startsAtIso: "2027-01-23T11:00:00+05:30",
      endsAtIso: "2027-01-23T14:30:00+05:30",
      location: "St. Thomas Mount Church, Nambyakulam",
    }),
    reception: {
      heading: "Wedding Reception",
      weekday: "Saturday",
      dateFull: "23 January 2027",
      hallName: "St. Thomas Mount Parish Hall",
      timing: "1:00 PM IST · Soon after the ceremony",
      directionsUrl: "https://maps.app.goo.gl/1fUPRbLTRvgJvxw79?g_st=ac",
    },
  };

  // Pick featured event & secondary celebrations based on ceremony scope and inviting side
  let mainEvent: EventDetail;
  let celebrations: readonly CelebrationItem[];
  let occasionPhrase: string;

  if (scope === "engagement") {
    mainEvent = betrothalEvent;
    celebrations = [];
    occasionPhrase = "joyful occasion of the Betrothal";
  } else if (scope === "wedding") {
    mainEvent = weddingEvent;
    celebrations = [];
    occasionPhrase = "joyful occasion of the Wedding";
  } else if (isGroom) {
    mainEvent = weddingEvent;
    celebrations = [
      {
        title: "Betrothal",
        weekday: "Saturday",
        dateFull: "16 January 2027",
        time: "12:00 PM",
        venueLine1: "St. Mary’s Mount Church",
        venueLine2: "Mannar",
        directionsUrl: "https://maps.app.goo.gl/VJc5gVV3a9TiDniWA",
        directionsAria: "Directions: Betrothal",
      },
      {
        title: "Betrothal Reception",
        weekday: "Saturday",
        dateFull: "16 January 2027",
        venueLine1: "St. George Parish Hall",
        venueLine2: "Soon after the betrothal",
      },
    ];
    occasionPhrase = "joyful occasions of the Betrothal & Wedding";
  } else {
    mainEvent = betrothalEvent;
    celebrations = [
      {
        title: "Wedding",
        weekday: "Saturday",
        dateFull: "23 January 2027",
        time: "11:00 AM",
        venueLine1: "St. Thomas Mount Church",
        venueLine2: "Nambyakulam",
        directionsUrl: "https://maps.app.goo.gl/bwhDvwgFPsxzjsZm9?g_st=ac",
        directionsAria: "Directions: Wedding",
      },
      {
        title: "Wedding Reception",
        weekday: "Saturday",
        dateFull: "23 January 2027",
        venueLine1: "Church Parish Hall",
        venueLine2: "Nambyakulam",
      },
    ];
    occasionPhrase = "joyful occasions of the Betrothal & Wedding";
  }

  let invitationMessage: string;
  if (isBride) {
    invitationMessage = `Mrs. Lissy James cordially invites you and your family to join her on the ${occasionPhrase} of her beloved daughter`;
  } else if (isGroom) {
    invitationMessage = `Mr. George Joseph & Mrs. Molly George cordially invite you and your family to join them on the ${occasionPhrase} of their beloved son`;
  } else {
    invitationMessage = `Mr. George Joseph & Mrs. Molly George together with Mrs. Lissy James cordially invite you and your family to join them on the ${occasionPhrase} of their beloved children`;
  }

  const compliments: readonly string[] = isBride
    ? weddingConfig.bestCompliments.bride
    : isGroom
      ? weddingConfig.bestCompliments.groom
      : [...weddingConfig.bestCompliments.groom, ...weddingConfig.bestCompliments.bride];

  const residence: ResidenceInfo = isBride
    ? {
        title: "Residence",
        lines: ["Chakkalayil House", "Poozhikol P.O., Mannar, Kottayam", "Mob: 9745338613"],
      }
    : isGroom
      ? {
          title: "Residence",
          lines: ["Mukalel House", "Nambyakulam, Kanakkary P.O.", "Kottayam, Kerala 686632"],
        }
      : {
          title: "Residences",
          lines: [
            "Mukalel House · Nambyakulam, Kanakkary P.O.",
            "Chakkalayil House · Poozhikol P.O., Mannar",
            "Kottayam, Kerala",
          ],
        };

  const eventWord =
    scope === "engagement"
      ? "Betrothal"
      : scope === "wedding"
        ? "Wedding"
        : mainEvent.id === "wedding"
          ? "Wedding"
          : "Betrothal";

  return {
    side,
    scope,
    greeting,
    firstName,
    secondName,
    pairLabel,
    monogram,
    introEyebrow: `You are invited to the ${eventWord} of`,
    heroEyebrow: `The ${eventWord} of`,
    heroDateLabel: mainEvent.dateFull,
    bibleVerse:
      "“So they are no longer two, but one flesh. Therefore what God has joined together, let no one separate.”",
    bibleRef: "Matthew 19:6",
    invitationMessage,
    people,
    mainEvent,
    celebrations,
    defaultMapKey: mainEvent.id === "wedding" ? "wedding" : "engagement",
    compliments,
    residence,
    whatsappShareText: `${pairLabel} invite you to their ${eventWord.toLowerCase()}`,
  };
}
