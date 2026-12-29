"use client";

import { MapPin } from "lucide-react";
import type { EventDetail } from "@/lib/couple/presentation";

/**
 * Minimal route map card for Pearl Chapel invitation:
 * - Zero zoom buttons, zero filter chips, zero expand buttons.
 * - Clicking anywhere on the illustrated map opens the church directly in Google Maps.
 */
export function MinimalRouteMap({ event }: { event: EventDetail }) {
  return (
    <div className="pc-min-map pc-reveal">
      <h3 className="pc-min-map-title">{event.title}</h3>
      <p className="pc-min-map-sub">
        {event.venueName} · {event.venueSub}
      </p>
      <a
        href={event.directionsUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={event.directionsLabel}
        className="pc-min-map-link"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={event.mapPreviewSrc}
          alt={event.mapPreviewAlt}
          loading="lazy"
          decoding="async"
          className="pc-min-map-img"
        />
        <span className="pc-min-map-hint">
          <MapPin className="h-3.5 w-3.5" strokeWidth={1.7} aria-hidden="true" />
          Open in Google Maps
        </span>
      </a>
    </div>
  );
}
