import { z } from "zod";
import { ALLOWED_IMAGE_MIME_TYPES, MAX_GUEST_UPLOAD_BYTES } from "@/lib/security/files";

const emptyToUndefined = (value: unknown) =>
  typeof value === "string" && value.trim() === "" ? undefined : value;

export const invitationTokenSchema = z
  .string()
  .trim()
  .min(12, "Invitation code appears incomplete.")
  .max(64, "Invitation code is invalid.")
  .regex(/^[A-Za-z0-9_-]+$/, "Invitation code contains invalid characters.");

export const phoneE164Schema = z.preprocess(
  emptyToUndefined,
  z
    .string()
    .trim()
    .regex(/^\+[1-9][0-9]{7,14}$/, "Use international E.164 format, e.g. +919876543210.")
    .optional(),
);

export const optionalEmailSchema = z.preprocess(
  emptyToUndefined,
  z.email("Enter a valid email address.").max(254).optional(),
);

export const optionalText = (maxLen: number) =>
  z.preprocess(emptyToUndefined, z.string().trim().max(maxLen).optional());

export const householdCreateSchema = z.object({
  displayLabel: z.string().trim().min(2, "Display label is required.").max(120),
  salutation: z.string().trim().min(2, "Salutation is required.").max(120),
  side: z.enum(["bride", "groom", "mutual"]).default("mutual"),
  languagePref: z.enum(["en", "ml"]).default("en"),
  maxSeats: z.number().int().min(1).max(25).default(2),
  phoneE164: phoneE164Schema,
  email: optionalEmailSchema,
  notes: optionalText(1000),
  eventIds: z.array(z.uuid()).min(1, "Assign at least one event."),
  inviteScope: z.enum(["both", "engagement", "wedding"]).default("both"),
  customSlug: z.preprocess(
    emptyToUndefined,
    z
      .string()
      .trim()
      .toLowerCase()
      .max(24, "Custom URL name must be 24 characters or fewer.")
      .regex(/^[a-z0-9-]+$/, "Use lowercase letters, numbers, and hyphens only.")
      .optional(),
  ),
  isActive: z.boolean().default(true),
});

export const householdUpdateSchema = householdCreateSchema
  .partial()
  .extend({
    eventIds: z.array(z.uuid()).min(1).optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "Provide at least one field to update.",
  });

export const rsvpSubmitSchema = z
  .object({
    token: invitationTokenSchema,
    eventId: z.uuid("Invalid event identifier."),
    status: z.enum(["attending", "declined", "tentative"]),
    guestCount: z.number().int().min(0).max(25),
    attendeeNames: z
      .array(z.string().trim().min(1).max(80))
      .max(25)
      .default([]),
    dietaryNotes: optionalText(500),
    travelNotes: optionalText(500),
    needsAccommodation: z.boolean().default(false),
    message: optionalText(1000),
    website: z.string().optional(), // honeypot silently dropped in route handler
  })
  .superRefine((data, ctx) => {
    if (data.status === "declined" && data.guestCount !== 0) {
      ctx.addIssue({
        code: "custom",
        path: ["guestCount"],
        message: "Guest count must be 0 when declining.",
      });
    }
    if (data.status === "attending" && data.guestCount < 1) {
      ctx.addIssue({
        code: "custom",
        path: ["guestCount"],
        message: "Please indicate at least 1 attending guest.",
      });
    }
  });

export const blessingSubmitSchema = z.object({
  authorName: z.string().trim().min(2, "Please enter your name.").max(80),
  relationshipLabel: optionalText(60),
  message: z
    .string()
    .trim()
    .min(2, "Please write a brief blessing or wish.")
    .max(1000),
  scriptureRef: optionalText(80),
  inviteToken: z.preprocess(emptyToUndefined, invitationTokenSchema.optional()),
  website: z.string().optional(), // honeypot silently dropped in route handler
});

export const galleryUploadRequestSchema = z.object({
  albumSlug: z.string().trim().min(1).max(80).regex(/^[a-z0-9-]+$/),
  mimeType: z.enum(ALLOWED_IMAGE_MIME_TYPES),
  fileSizeBytes: z
    .number()
    .int()
    .min(1)
    .max(MAX_GUEST_UPLOAD_BYTES, "Photographs must be 8 MB or smaller."),
  uploaderName: optionalText(80),
  caption: optionalText(240),
  inviteToken: z.preprocess(emptyToUndefined, invitationTokenSchema.optional()),
});

export const galleryCompleteSchema = z.object({
  albumSlug: z.string().trim().min(1).max(80).regex(/^[a-z0-9-]+$/),
  storagePath: z.string().trim().min(5).max(260),
  uploaderName: optionalText(80),
  caption: optionalText(240),
  altText: optionalText(200),
  inviteToken: z.preprocess(emptyToUndefined, invitationTokenSchema.optional()),
});

export const moderationDecisionSchema = z.object({
  status: z.enum(["approved", "rejected", "pending"]),
  isPinned: z.boolean().optional(),
  caption: optionalText(240),
  altText: optionalText(200),
});

export const announcementSchema = z.object({
  eventId: z.preprocess(emptyToUndefined, z.uuid().optional()).nullable(),
  title: z.string().trim().min(2, "Title is required.").max(120),
  body: z.string().trim().min(2, "Announcement message is required.").max(1000),
  severity: z.enum(["info", "important", "urgent"]).default("info"),
  isPinned: z.boolean().default(false),
  isActive: z.boolean().default(true),
  expiresAt: z.preprocess(
    emptyToUndefined,
    z.iso.datetime({ offset: true }).optional(),
  ).nullable(),
});

export const siteSettingsUpdateSchema = z.object({
  weddingPhase: z
    .enum(["pre_wedding", "wedding_day", "post_wedding", "time_capsule"])
    .optional(),
  isRsvpOpen: z.boolean().optional(),
  rsvpDeadlineAt: z
    .preprocess(emptyToUndefined, z.iso.datetime({ offset: true }).optional())
    .nullable(),
  isGuestUploadEnabled: z.boolean().optional(),
  isBlessingWallOpen: z.boolean().optional(),
});

export const qrRequestSchema = z.object({
  path: z
    .string()
    .trim()
    .regex(
      /^\/invite\/[A-Za-z0-9_-]{12,64}(\?event=(engagement|wedding|both))?$/,
      "QR codes can only be generated for valid invitation paths.",
    ),
  format: z.enum(["svg", "png"]).default("svg"),
});
