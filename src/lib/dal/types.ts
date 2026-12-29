export type WeddingPhase =
  | "pre_wedding"
  | "wedding_day"
  | "post_wedding"
  | "time_capsule";

export type RsvpStatus = "attending" | "declined" | "tentative";
export type ModerationStatus = "pending" | "approved" | "rejected";
export type AnnouncementSeverity = "info" | "important" | "urgent";
export type HouseholdSide = "bride" | "groom" | "mutual";

export interface PublicSiteSettings {
  weddingPhase: WeddingPhase;
  isRsvpOpen: boolean;
  rsvpDeadlineAt: string | null;
  isGuestUploadEnabled: boolean;
  isBlessingWallOpen: boolean;
  primaryTimezone: string;
}

export interface PublicWeddingEvent {
  id: string;
  slug: string;
  title: string;
  subtitle: string | null;
  eventType: string;
  startsAt: string | null;
  endsAt: string | null;
  venueName: string;
  venueAddress: string | null;
  dressCode: string | null;
  sortOrder: number;
}

export interface InvitationEventRsvp {
  status: RsvpStatus;
  guestCount: number;
  attendeeNames: string[];
  dietaryNotes: string | null;
  travelNotes: string | null;
  needsAccommodation: boolean;
  message: string | null;
  updatedAt: string;
}

export interface InvitationEventItem {
  eventId: string;
  slug: string;
  title: string;
  subtitle: string | null;
  eventType: string;
  startsAt: string | null;
  endsAt: string | null;
  venueName: string;
  venueAddress: string | null;
  dressCode: string | null;
  maxSeats: number;
  rsvp: InvitationEventRsvp | null;
}

export interface VerifiedInvitation {
  displayLabel: string;
  salutation: string;
  side: HouseholdSide;
  languagePref: "en" | "ml";
  maxSeats: number;
  isRsvpOpen: boolean;
  rsvpDeadlineAt: string | null;
  isDeadlinePassed: boolean;
  weddingPhase: WeddingPhase;
  primaryTimezone: string;
  events: InvitationEventItem[];
}

export interface PublicBlessing {
  id: string;
  authorName: string;
  relationshipLabel: string | null;
  message: string;
  scriptureRef: string | null;
  isPinned: boolean;
  amenCount: number;
  createdAt: string;
}

export interface PublicGalleryAlbum {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  sortOrder: number;
}

export interface PublicGalleryItem {
  id: string;
  albumId: string;
  albumSlug: string | null;
  imageUrl: string;
  mimeType: string;
  caption: string | null;
  altText: string;
  uploaderName: string | null;
  source: "curated" | "guest_upload";
  createdAt: string;
}

export interface PublicAnnouncement {
  id: string;
  eventId: string | null;
  title: string;
  body: string;
  severity: AnnouncementSeverity;
  isPinned: boolean;
  expiresAt: string | null;
  createdAt: string;
}
