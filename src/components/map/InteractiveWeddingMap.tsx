"use client";

import {
  useCallback,
  useMemo,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import {
  Car,
  Church,
  Crosshair,
  List,
  Map as MapIcon,
  Milestone,
  Minus,
  Plus,
  RotateCcw,
  Route,
  Sparkles,
  Wine,
} from "lucide-react";
import { KeralaIllustratedMapArt } from "@/components/map/KeralaIllustratedMapArt";
import { MapUnavailableFallback } from "@/components/map/MapUnavailableFallback";
import { VenueDetailPanel } from "@/components/map/VenueDetailPanel";
import { useInvitationExperience } from "@/components/providers/InvitationExperienceProvider";
import { Badge, Card } from "@/components/ui";
import {
  mapViewConfig,
  type RouteConnection,
  type VenueLocation,
} from "@/config/venues.placeholders";
import {
  clampPanOffset,
  clampZoom,
  computeHaversineKm,
  isMapDataAvailable,
} from "@/lib/maps/geo";
import { cn } from "@/lib/utils/cn";

gsap.registerPlugin(useGSAP);

type CategoryFilter = "all" | "ceremonies" | "logistics";
type ViewMode = "map" | "list";

const FILTER_OPTIONS: readonly { id: CategoryFilter; label: string }[] = [
  { id: "all", label: "Full Area" },
  { id: "ceremonies", label: "Church & Hall" },
  { id: "logistics", label: "Junction" },
];

function getVenueIcon(category: VenueLocation["category"]) {
  switch (category) {
    case "church":
      return Church;
    case "reception":
      return Wine;
    case "parking":
      return Car;
    case "transit":
      return Milestone;
    default:
      return Church;
  }
}

interface InteractiveWeddingMapProps {
  venues: readonly VenueLocation[];
  routes: readonly RouteConnection[];
}

export function InteractiveWeddingMap({
  venues,
  routes,
}: InteractiveWeddingMapProps) {
  const { reducedMotion } = useInvitationExperience();
  const [filter, setFilter] = useState<CategoryFilter>("all");
  const [viewMode, setViewMode] = useState<ViewMode>("map");
  const [selectedId, setSelectedId] = useState<string>(venues[0]?.id ?? "");
  const [mobileSheetOpen, setMobileSheetOpen] = useState(false);
  const [showRoutes, setShowRoutes] = useState(true);
  const [routeAnimKey, setRouteAnimKey] = useState(0);

  // Pan & zoom transform state
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);

  const viewportRef = useRef<HTMLDivElement>(null);
  const mapLayerRef = useRef<HTMLDivElement>(null);
  const pointersRef = useRef<Map<number, { x: number; y: number }>>(new Map());
  const pinchStartRef = useRef<{ dist: number; zoom: number } | null>(null);
  const dragStartRef = useRef<{ x: number; y: number; panX: number; panY: number } | null>(null);

  const mapAvailable = isMapDataAvailable(venues);

  const visibleVenues = useMemo(() => {
    if (filter === "ceremonies") {
      return venues.filter((v) => v.category === "church" || v.category === "reception" || v.category === "betrothal");
    }
    if (filter === "logistics") {
      return venues.filter((v) => v.category === "parking" || v.category === "transit" || v.category === "accommodation");
    }
    return venues;
  }, [filter, venues]);

  const activeVenue =
    visibleVenues.find((v) => v.id === selectedId) ??
    venues.find((v) => v.id === selectedId) ??
    visibleVenues[0] ??
    venues[0] ??
    null;

  const churchVenue = venues.find((v) => v.category === "church");
  const receptionVenue = venues.find((v) => v.category === "reception");
  const straightLineKm = useMemo(
    () => computeHaversineKm(churchVenue, receptionVenue),
    [churchVenue, receptionVenue],
  );

  // GSAP animated route draw-on when routes mount or user replays journey
  useGSAP(
    () => {
      if (reducedMotion || !showRoutes || viewMode !== "map") return;
      const paths = gsap.utils.toArray<SVGPathElement>("[data-route-path]");
      paths.forEach((path, idx) => {
        if (typeof path.getTotalLength !== "function") return;
        const length = path.getTotalLength();
        gsap.fromTo(
          path,
          { strokeDashoffset: length },
          {
            strokeDashoffset: 0,
            duration: idx === 0 ? 1.5 : 1.0,
            delay: idx === 0 ? 0.15 : 0.45 + idx * 0.15,
            ease: "power2.out",
          },
        );
      });
    },
    { scope: mapLayerRef, dependencies: [showRoutes, routeAnimKey, reducedMotion, viewMode] },
  );

  const applyZoom = useCallback(
    (nextRaw: number) => {
      const nextZoom = clampZoom(nextRaw, mapViewConfig.minZoom, mapViewConfig.maxZoom);
      const rect = viewportRef.current?.getBoundingClientRect();
      setZoom(nextZoom);
      setPan((prev) =>
        clampPanOffset(prev.x, prev.y, nextZoom, rect?.width ?? 0, rect?.height ?? 0),
      );
    },
    [],
  );

  const handleResetView = useCallback(() => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  }, []);

  const handleFocusVenue = useCallback(
    (venue: VenueLocation) => {
      setSelectedId(venue.id);
      setMobileSheetOpen(true);

      const rect = viewportRef.current?.getBoundingClientRect();
      if (!rect || viewMode !== "map") return;

      const targetZoom = clampZoom(Math.max(zoom, 1.45), mapViewConfig.minZoom, mapViewConfig.maxZoom);
      const normX = venue.svgX / mapViewConfig.width - 0.5;
      const normY = venue.svgY / mapViewConfig.height - 0.5;
      const desiredX = -normX * rect.width * targetZoom;
      const desiredY = -normY * rect.height * targetZoom;

      setZoom(targetZoom);
      setPan(clampPanOffset(desiredX, desiredY, targetZoom, rect.width, rect.height));
    },
    [viewMode, zoom],
  );

  // Pointer Events supporting both desktop mouse drag and Android pinch-to-zoom
  const handlePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest("button")) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (pointersRef.current.size === 1) {
      setIsDragging(true);
      dragStartRef.current = { x: e.clientX, y: e.clientY, panX: pan.x, panY: pan.y };
      pinchStartRef.current = null;
    } else if (pointersRef.current.size === 2) {
      const pts = Array.from(pointersRef.current.values());
      const p0 = pts[0]!;
      const p1 = pts[1]!;
      pinchStartRef.current = {
        dist: Math.hypot(p1.x - p0.x, p1.y - p0.y),
        zoom,
      };
      dragStartRef.current = null;
    }
  };

  const handlePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!pointersRef.current.has(e.pointerId)) return;
    pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    const rect = viewportRef.current?.getBoundingClientRect();
    if (!rect) return;

    if (pointersRef.current.size === 2 && pinchStartRef.current) {
      const pts = Array.from(pointersRef.current.values());
      const p0 = pts[0]!;
      const p1 = pts[1]!;
      const currentDist = Math.hypot(p1.x - p0.x, p1.y - p0.y);
      if (pinchStartRef.current.dist > 10) {
        const nextZoom = clampZoom(
          (currentDist / pinchStartRef.current.dist) * pinchStartRef.current.zoom,
          mapViewConfig.minZoom,
          mapViewConfig.maxZoom,
        );
        setZoom(nextZoom);
        setPan((prev) => clampPanOffset(prev.x, prev.y, nextZoom, rect.width, rect.height));
      }
      return;
    }

    if (pointersRef.current.size === 1 && dragStartRef.current && zoom > 1) {
      const dx = e.clientX - dragStartRef.current.x;
      const dy = e.clientY - dragStartRef.current.y;
      setPan(
        clampPanOffset(
          dragStartRef.current.panX + dx,
          dragStartRef.current.panY + dy,
          zoom,
          rect.width,
          rect.height,
        ),
      );
    }
  };

  const handlePointerUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    pointersRef.current.delete(e.pointerId);
    if (pointersRef.current.size < 2) pinchStartRef.current = null;
    if (pointersRef.current.size === 0) {
      setIsDragging(false);
      dragStartRef.current = null;
    }
  };

  const handleFilterChange = (next: CategoryFilter) => {
    setFilter(next);
    const matches =
      next === "ceremonies"
        ? venues.filter((v) => v.category === "church" || v.category === "reception" || v.category === "betrothal")
        : next === "logistics"
          ? venues.filter((v) => v.category === "parking" || v.category === "transit" || v.category === "accommodation")
          : venues;
    if (matches[0] && !matches.some((v) => v.id === selectedId)) {
      setSelectedId(matches[0].id);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Filter & View Control Bar */}
      <div className="flex flex-col gap-3 rounded-[var(--radius-card)] border border-linen/70 bg-ivory/90 p-3 sm:flex-row sm:items-center sm:justify-between sm:p-3.5">
        <div
          role="tablist"
          aria-label="Filter map locations"
          className="flex flex-wrap gap-1.5"
        >
          {FILTER_OPTIONS.map((opt) => {
            const active = filter === opt.id;
            return (
              <button
                key={opt.id}
                id={`map-filter-${opt.id}`}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => handleFilterChange(opt.id)}
                className={cn(
                  "min-h-10 shrink-0 rounded-[var(--radius-editorial)] border px-3 text-[0.66rem] font-medium uppercase tracking-[0.13em] whitespace-nowrap transition-colors cursor-pointer sm:px-3.5 sm:text-[0.68rem]",
                  active
                    ? "border-olive bg-olive text-ivory"
                    : "border-linen/80 bg-ivory-soft text-ink-muted hover:border-gold-ink hover:text-obsidian",
                )}
              >
                {opt.label}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {viewMode === "map" && mapAvailable ? (
            <>
              <button
                id="map-toggle-routes"
                type="button"
                aria-pressed={showRoutes}
                onClick={() => setShowRoutes((prev) => !prev)}
                className={cn(
                  "inline-flex min-h-10 items-center gap-1.5 rounded-[var(--radius-editorial)] border px-3 text-[0.66rem] font-medium uppercase tracking-[0.14em] transition-colors cursor-pointer",
                  showRoutes
                    ? "border-gold bg-ivory-soft text-gold-ink"
                    : "border-linen bg-ivory text-ink-muted",
                )}
              >
                <Route className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                {showRoutes ? "Routes on" : "Routes off"}
              </button>
              <button
                id="map-replay-route"
                type="button"
                onClick={() => {
                  setShowRoutes(true);
                  setRouteAnimKey((k) => k + 1);
                }}
                className="inline-flex min-h-10 items-center gap-1.5 rounded-[var(--radius-editorial)] border border-linen bg-ivory px-3 text-[0.66rem] font-medium uppercase tracking-[0.14em] text-obsidian transition-colors hover:border-gold-ink cursor-pointer"
              >
                <Sparkles className="h-3.5 w-3.5 text-gold-ink" strokeWidth={1.5} aria-hidden="true" />
                Animate route
              </button>
            </>
          ) : null}

          <div className="inline-flex overflow-hidden rounded-[var(--radius-editorial)] border border-linen">
            <button
              id="map-view-illustrated"
              type="button"
              onClick={() => setViewMode("map")}
              aria-pressed={viewMode === "map"}
              className={cn(
                "inline-flex min-h-10 items-center gap-1.5 px-3 text-[0.66rem] font-medium uppercase tracking-[0.14em] transition-colors cursor-pointer",
                viewMode === "map" ? "bg-obsidian text-ivory" : "bg-ivory text-ink-muted hover:text-obsidian",
              )}
            >
              <MapIcon className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
              Map
            </button>
            <button
              id="map-view-list"
              type="button"
              onClick={() => setViewMode("list")}
              aria-pressed={viewMode === "list"}
              className={cn(
                "inline-flex min-h-10 items-center gap-1.5 border-l border-linen px-3 text-[0.66rem] font-medium uppercase tracking-[0.14em] transition-colors cursor-pointer",
                viewMode === "list" ? "bg-obsidian text-ivory" : "bg-ivory text-ink-muted hover:text-obsidian",
              )}
            >
              <List className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
              List
            </button>
          </div>
        </div>
      </div>

      {/* Main Responsive Map + Detail Layout */}
      {!mapAvailable && viewMode === "map" ? (
        <MapUnavailableFallback onViewList={() => setViewMode("list")} />
      ) : viewMode === "list" ? (
        <div className="grid gap-6 md:grid-cols-2">
          {visibleVenues.map((venue) => (
            <VenueDetailPanel
              key={venue.id}
              venue={venue}
              straightLineKm={straightLineKm}
            />
          ))}
        </div>
      ) : (
        <div className="grid items-start gap-6 lg:grid-cols-12">
          {/* Illustrated Interactive Map Canvas */}
          <div className="min-w-0 space-y-4 lg:col-span-8">
            <div className="relative overflow-hidden rounded-[var(--radius-card)] border border-gold/45 bg-[#ede5d6] p-1.5 shadow-[var(--shadow-paper)] sm:p-2">
              <div
                ref={viewportRef}
                id="wedding-map-viewport"
                className={cn(
                  "relative aspect-[1000/640] w-full overflow-hidden rounded-[2px] bg-[#f3ede1] select-none",
                  zoom > 1 ? (isDragging ? "cursor-grabbing" : "cursor-grab") : "cursor-default",
                )}
                style={{ touchAction: zoom > 1 ? "none" : "pan-y pinch-zoom" }}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerCancel={handlePointerUp}
                onPointerLeave={handlePointerUp}
              >
                {/* Zoomable & Pannable Transformed Layer (SVG + HTML Pins locked identically) */}
                <div
                  ref={mapLayerRef}
                  className={cn(
                    "relative h-full w-full origin-center",
                    !isDragging && !reducedMotion
                      ? "transition-transform duration-300 ease-out"
                      : "",
                  )}
                  style={{
                    transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${zoom})`,
                  }}
                >
                  <KeralaIllustratedMapArt
                    routes={routes}
                    venues={visibleVenues}
                    showRoutes={showRoutes}
                    activeVenueId={activeVenue?.id ?? null}
                    reducedMotion={reducedMotion}
                    className="h-full w-full"
                  />

                  {/* Accessible Interactive Location Marker Pins — anchored below buildings */}
                  {visibleVenues.map((venue) => {
                    const Icon = getVenueIcon(venue.category);
                    const isSelected = activeVenue?.id === venue.id;
                    const leftPct = (venue.pinX / mapViewConfig.width) * 100;
                    const topPct = (venue.pinY / mapViewConfig.height) * 100;

                    return (
                      <div
                        key={venue.id}
                        className="pointer-events-none absolute z-10"
                        style={{
                          left: `${leftPct}%`,
                          top: `${topPct}%`,
                          transform: "translate(-50%, -18px)",
                        }}
                      >
                        <div className="flex flex-col items-center gap-1">
                          <button
                            id={`map-pin-${venue.id}`}
                            type="button"
                            onClick={() => handleFocusVenue(venue)}
                            aria-label={`${venue.name} (${venue.eventLabel})`}
                            aria-pressed={isSelected}
                            className={cn(
                              "pointer-events-auto relative flex h-8 w-8 items-center justify-center rounded-full border-2 shadow-md transition-transform hover:scale-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-ink cursor-pointer sm:h-9 sm:w-9",
                              isSelected
                                ? "scale-110 border-gold-soft bg-obsidian text-gold-soft"
                                : venue.isPrimary
                                  ? "border-ivory bg-olive text-ivory"
                                  : "border-ivory bg-gold-ink text-ivory",
                            )}
                          >
                            <Icon className="h-3.5 w-3.5 sm:h-4 sm:w-4" strokeWidth={1.6} aria-hidden="true" />
                            {isSelected && !reducedMotion ? (
                              <span
                                className="absolute -inset-1.5 rounded-full border border-gold animate-ping opacity-45"
                                aria-hidden="true"
                              />
                            ) : null}
                          </button>

                          {/* Compact single-word cartographic label below pin */}
                          <span
                            className={cn(
                              "pointer-events-none hidden whitespace-nowrap rounded-[2px] border px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-[0.12em] shadow-sm sm:block",
                              isSelected
                                ? "border-gold bg-obsidian text-ivory"
                                : "border-gold/55 bg-ivory/95 text-obsidian",
                            )}
                          >
                            {venue.eventLabel}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Zoom Readout Badge — top-right clear of bottom-left compass rose */}
                <div className="pointer-events-none absolute right-2 top-2 z-20 flex items-center gap-1.5 rounded-[var(--radius-editorial)] border border-gold/40 bg-ivory/92 px-2 py-1 text-[0.65rem] font-medium uppercase tracking-[0.14em] text-ink-muted sm:right-3 sm:top-3 sm:px-2.5">
                  <Crosshair className="h-3 w-3 text-gold-ink" strokeWidth={1.5} aria-hidden="true" />
                  <span>{Math.round(zoom * 100)}%</span>
                </div>

                {/* Floating Zoom & Reset Controls — left edge keeps right-side Junction marker unobstructed at 145% zoom */}
                <div
                  className="absolute left-2 top-2 z-20 flex flex-col gap-1 sm:bottom-3 sm:left-auto sm:right-3 sm:top-auto sm:gap-1.5"
                  role="group"
                  aria-label="Map zoom controls"
                >
                  <button
                    id="map-zoom-in"
                    type="button"
                    onClick={() => applyZoom(zoom + mapViewConfig.zoomStep)}
                    disabled={zoom >= mapViewConfig.maxZoom}
                    aria-label="Zoom in"
                    className="inline-flex h-11 w-11 items-center justify-center rounded-[var(--radius-editorial)] border border-gold/45 bg-ivory/94 text-obsidian shadow-sm transition-colors hover:border-gold-ink disabled:opacity-45 cursor-pointer"
                  >
                    <Plus className="h-4 w-4" strokeWidth={1.6} aria-hidden="true" />
                  </button>
                  <button
                    id="map-zoom-out"
                    type="button"
                    onClick={() => applyZoom(zoom - mapViewConfig.zoomStep)}
                    disabled={zoom <= mapViewConfig.minZoom}
                    aria-label="Zoom out"
                    className="inline-flex h-11 w-11 items-center justify-center rounded-[var(--radius-editorial)] border border-gold/45 bg-ivory/94 text-obsidian shadow-sm transition-colors hover:border-gold-ink disabled:opacity-45 cursor-pointer"
                  >
                    <Minus className="h-4 w-4" strokeWidth={1.6} aria-hidden="true" />
                  </button>
                  <button
                    id="map-zoom-reset"
                    type="button"
                    onClick={handleResetView}
                    aria-label="Reset map view"
                    className="inline-flex h-11 w-11 items-center justify-center rounded-[var(--radius-editorial)] border border-gold/45 bg-ivory/94 text-obsidian shadow-sm transition-colors hover:border-gold-ink cursor-pointer"
                  >
                    <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.6} aria-hidden="true" />
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 px-2 pb-1 pt-2.5 text-[0.66rem] uppercase tracking-[0.14em] text-ink-muted">
                <span>{mapViewConfig.legendNote}</span>
                <span>{zoom > 1 ? "Drag to pan · Pinch to zoom" : "Tap + or pinch to explore"}</span>
              </div>
            </div>

            {/* Quick-Select Venue Strip (ideal for Android thumbs & compact labels) */}
            <div className="grid gap-2.5 sm:grid-cols-2">
              {visibleVenues.map((venue) => {
                const Icon = getVenueIcon(venue.category);
                const active = activeVenue?.id === venue.id;
                return (
                  <button
                    key={venue.id}
                    id={`venue-card-btn-${venue.id}`}
                    type="button"
                    onClick={() => handleFocusVenue(venue)}
                    className={cn(
                      "flex min-h-14 min-w-0 overflow-hidden items-center gap-3 rounded-[var(--radius-card)] border px-4 py-3 text-left transition-colors cursor-pointer",
                      active
                        ? "border-olive bg-olive-mist/75 text-obsidian"
                        : "border-linen/75 bg-ivory/90 text-obsidian hover:border-gold-ink",
                    )}
                  >
                    <span
                      className={cn(
                        "flex h-9 w-9 shrink-0 items-center justify-center rounded-full border",
                        active
                          ? "border-olive bg-olive text-ivory"
                          : "border-gold/50 bg-ivory-soft text-gold-ink",
                      )}
                    >
                      <Icon className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-serif text-lg leading-tight">
                        {venue.name}
                      </span>
                      <span className="block truncate text-[0.68rem] uppercase tracking-[0.14em] text-ink-muted">
                        {venue.eventLabel}
                      </span>
                    </span>
                    {active ? <Badge tone="olive">Selected</Badge> : null}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Desktop Side Detail Panel */}
          <div className="hidden min-w-0 lg:sticky lg:top-24 lg:col-span-4 lg:block">
            {activeVenue ? (
              <VenueDetailPanel
                venue={activeVenue}
                straightLineKm={straightLineKm}
              />
            ) : null}
          </div>

          {/* Mobile Inline Detail Card (always accessible without modal trapping) */}
          <div className="min-w-0 lg:hidden">
            {activeVenue ? (
              <VenueDetailPanel
                venue={activeVenue}
                straightLineKm={straightLineKm}
              />
            ) : null}
          </div>

          {/* Mobile Slide-Up Bottom Sheet when tapping pins directly */}
          {mobileSheetOpen && activeVenue ? (
            <div
              role="dialog"
              aria-modal="true"
              aria-label={`${activeVenue.name} location details`}
              className="fixed inset-0 z-50 flex items-end bg-obsidian/55 backdrop-blur-[2px] lg:hidden"
              onClick={() => setMobileSheetOpen(false)}
            >
              <div
                className="max-h-[82dvh] w-full overflow-y-auto rounded-t-[12px] bg-ivory p-3 shadow-2xl safe-pb"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-linen" aria-hidden="true" />
                <VenueDetailPanel
                  venue={activeVenue}
                  straightLineKm={straightLineKm}
                  onCloseMobile={() => setMobileSheetOpen(false)}
                />
              </div>
            </div>
          ) : null}
        </div>
      )}

      {/* Honest Cartographic Disclosure */}
      <Card tone="beige" className="px-5 py-4 text-center text-xs leading-relaxed text-ink-muted">
        {mapViewConfig.disclaimerNote}
      </Card>
    </div>
  );
}
