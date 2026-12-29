"use client";

import { useState } from "react";
import { Check, Compass, Copy, ExternalLink, MapPin, Navigation, X } from "lucide-react";
import { SanctuarySilhouetteFallback } from "@/components/motifs/SanctuarySilhouetteFallback";
import { Badge, Card, EditorialImage } from "@/components/ui";
import type { VenueLocation } from "@/config/venues.placeholders";
import {
  buildNavigationLinks,
  formatCoordinates,
  hasValidCoordinates,
} from "@/lib/maps/geo";
import { cn } from "@/lib/utils/cn";

interface VenueDetailPanelProps {
  venue: VenueLocation;
  straightLineKm?: number | null;
  onCloseMobile?: () => void;
  className?: string;
}

export function VenueDetailPanel({
  venue,
  straightLineKm = null,
  onCloseMobile,
  className,
}: VenueDetailPanelProps) {
  const [copied, setCopied] = useState(false);

  const navLinks = buildNavigationLinks(venue);
  const hasRealNav = Boolean(navLinks.googleMaps || navLinks.appleMaps || navLinks.waze);
  const coordLabel = formatCoordinates(venue.latitude, venue.longitude);
  const copyTarget = venue.address ?? (hasValidCoordinates(venue.latitude, venue.longitude) ? `${venue.latitude},${venue.longitude}` : null);

  const handleCopy = async () => {
    if (!copyTarget || typeof navigator === "undefined" || !navigator.clipboard) return;
    try {
      await navigator.clipboard.writeText(copyTarget);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <Card
      tone="ivory"
      className={cn(
        "parchment-card overflow-hidden border border-gold/45 p-0 shadow-[var(--shadow-paper)]",
        className,
      )}
    >
      {/* Editorial Venue Photograph or Graceful Architectural Fallback */}
      <div className="relative border-b border-linen/60">
        {venue.imageSrc ? (
          <EditorialImage
            src={venue.imageSrc}
            alt={venue.imageAlt ?? venue.name}
            width={800}
            height={600}
            sizes="(max-width: 640px) 92vw, (max-width: 1024px) 50vw, 380px"
            fallbackTone="light"
            fallbackLabel={venue.name}
            wrapperClassName="aspect-[4/3] w-full bg-beige"
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="aspect-[4/3] w-full">
            <SanctuarySilhouetteFallback
              tone="light"
              label={`${venue.eventLabel} photograph pending`}
            />
          </div>
        )}

        <div className="absolute left-3 top-3 flex items-center gap-2">
          <Badge tone="olive">{venue.eventLabel}</Badge>
          <Badge tone={venue.isPlaceholder ? "gold" : "olive"}>
            {venue.isPlaceholder ? "Placeholder" : "Verified Pin"}
          </Badge>
        </div>

        {onCloseMobile ? (
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close venue details"
            className="absolute right-3 top-3 inline-flex h-10 w-10 items-center justify-center rounded-full border border-ivory/40 bg-obsidian/70 text-ivory backdrop-blur-sm transition-colors hover:bg-obsidian cursor-pointer lg:hidden"
          >
            <X className="h-4 w-4" strokeWidth={1.6} aria-hidden="true" />
          </button>
        ) : null}

        {venue.imageSrc ? (
          <p className="absolute bottom-0 inset-x-0 bg-obsidian/62 px-3 py-1.5 text-[0.62rem] uppercase tracking-[0.14em] text-ivory/85 backdrop-blur-[2px]">
            Editorial preview artwork · Replace with venue photo
          </p>
        ) : null}
      </div>

      {/* Details Body */}
      <div className="flex flex-col gap-5 p-6">
        <div>
          <h3 className="font-serif text-[1.55rem] leading-tight text-obsidian sm:text-[1.75rem]">{venue.name}</h3>
          <p className="mt-1 text-xs uppercase tracking-[0.16em] text-gold-ink">{venue.subtitle}</p>
        </div>

        {/* Address & Verified Coordinates */}
        <div className="space-y-2 border-t border-linen/60 pt-4 text-sm">
          <p className="flex items-start gap-2.5 text-obsidian/90">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold-ink" strokeWidth={1.5} aria-hidden="true" />
            <span>{venue.address ?? venue.addressPlaceholder}</span>
          </p>
          <p className="flex items-center gap-2.5 text-xs text-ink-muted">
            <Compass className="h-3.5 w-3.5 shrink-0 text-olive" strokeWidth={1.5} aria-hidden="true" />
            <span>{coordLabel ?? "GPS coordinates pending confirmation"}</span>
          </p>
          {venue.routeBadge ? (
            <p className="rounded-[var(--radius-editorial)] border border-gold/40 bg-ivory-soft px-3 py-2 text-xs text-gold-ink">
              Route reference: <strong className="font-medium text-obsidian">{venue.routeBadge}</strong>
            </p>
          ) : null}
          {straightLineKm !== null && venue.isPrimary && !venue.routeBadge ? (
            <p className="rounded-[var(--radius-editorial)] border border-olive/20 bg-olive-mist/70 px-3 py-2 text-xs text-olive-deep">
              Straight-line distance between church &amp; reception:{" "}
              <strong className="font-medium">{straightLineKm} km</strong>
            </p>
          ) : null}
        </div>

        {/* Parking & Arrival Notes */}
        <dl className="space-y-3 border-t border-linen/60 pt-4 text-xs leading-relaxed">
          <div>
            <dt className="font-medium uppercase tracking-[0.16em] text-gold-ink">Parking</dt>
            <dd className="mt-1 text-ink-muted">{venue.parkingNotes}</dd>
          </div>
          <div>
            <dt className="font-medium uppercase tracking-[0.16em] text-gold-ink">Arrival Notes</dt>
            <dd className="mt-1 text-ink-muted">{venue.arrivalNotes}</dd>
          </div>
        </dl>

        {/* Directions & Copy Actions (Strictly disabled when real coordinates/address missing) */}
        <div className="space-y-2.5 border-t border-linen/60 pt-4">
          <p className="flex items-center gap-1.5 text-[0.68rem] font-medium uppercase tracking-[0.18em] text-obsidian">
            <Navigation className="h-3.5 w-3.5 text-gold-ink" strokeWidth={1.5} aria-hidden="true" />
            Directions &amp; Navigation
          </p>

          {hasRealNav ? (
            <div className="grid grid-cols-2 gap-2">
              {navLinks.googleMaps ? (
                <a
                  href={navLinks.googleMaps}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-[var(--radius-editorial)] bg-olive px-3 text-[0.7rem] font-medium uppercase tracking-[0.14em] text-ivory transition-colors hover:bg-olive-deep"
                >
                  Google Maps
                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </a>
              ) : null}
              {navLinks.appleMaps ? (
                <a
                  href={navLinks.appleMaps}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-[var(--radius-editorial)] border border-obsidian/25 px-3 text-[0.7rem] font-medium uppercase tracking-[0.14em] text-obsidian transition-colors hover:border-gold-ink hover:text-gold-ink"
                >
                  Apple Maps
                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </a>
              ) : null}
              {navLinks.waze ? (
                <a
                  href={navLinks.waze}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="col-span-2 inline-flex min-h-11 items-center justify-center gap-1.5 rounded-[var(--radius-editorial)] border border-linen bg-ivory-soft px-3 text-[0.7rem] font-medium uppercase tracking-[0.14em] text-obsidian transition-colors hover:border-gold-ink"
                >
                  Open in Waze
                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </a>
              ) : null}
            </div>
          ) : (
            <div className="rounded-[var(--radius-editorial)] border border-dashed border-linen bg-beige/45 p-3 text-xs leading-relaxed text-ink-muted">
              Google Maps, Apple Maps, and Waze links activate automatically once verified venue
              coordinates or street addresses are configured — no placeholder destinations are linked.
            </div>
          )}

          <button
            type="button"
            disabled={!copyTarget}
            onClick={handleCopy}
            className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-[var(--radius-editorial)] border border-linen bg-ivory px-4 text-[0.7rem] font-medium uppercase tracking-[0.16em] text-obsidian transition-colors hover:border-gold-ink disabled:cursor-not-allowed disabled:opacity-55 cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-olive" strokeWidth={1.8} aria-hidden="true" />
                Copied
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                {copyTarget ? "Copy address" : "Copy address (pending)"}
              </>
            )}
          </button>
        </div>
      </div>
    </Card>
  );
}
