export type WeddingPhase = "pre_wedding" | "wedding_day" | "post_wedding" | "time_capsule";

export type AdminRole = "owner" | "editor" | "moderator";

export type SyroMalabarEventType =
  | "betrothal"
  | "madhuramveppu"
  | "holy_matrimony"
  | "reception"
  | "other";

export type RsvpStatus = "attending" | "declined" | "tentative";

export type ModerationStatus = "pending" | "approved" | "rejected";

export type VenueCategory =
  | "church"
  | "reception"
  | "betrothal"
  | "home"
  | "parking"
  | "accommodation"
  | "transit";

export type InviteEventScope = "both" | "engagement" | "wedding";

export interface PlaceholderField<T> {
  readonly value: T;
  readonly isPlaceholder: boolean;
  readonly note: string;
}

export interface CeremonySlotConfig {
  readonly slug: string;
  readonly title: string;
  readonly malayalamSubtitle: string | null;
  readonly eventType: SyroMalabarEventType;
  readonly startsAtIso: string | null;
  readonly endsAtIso: string | null;
  readonly dateLabel?: string;
  readonly timeLabel?: string;
  readonly venueLabel: string;
  readonly dressCodeNote: string;
  readonly etiquetteNote: string;
  readonly isPlaceholder: boolean;
}

export interface FeatureFlagsConfig {
  readonly aiPortraitStudioEnabled: boolean;
  readonly guestPhotoUploadsEnabled: boolean;
  readonly rsvpOpen: boolean;
  readonly timeCapsuleUnlockAtIso: string | null;
}

export interface EditorialDesignToken {
  readonly name: string;
  readonly cssVar: string;
  readonly hex: string;
  readonly role: string;
  readonly contrastNote: string;
}

export interface PhaseRoadmapItem {
  readonly phase: string;
  readonly title: string;
  readonly status: "current" | "next" | "planned";
  readonly summary: string;
  readonly features: readonly string[];
}
