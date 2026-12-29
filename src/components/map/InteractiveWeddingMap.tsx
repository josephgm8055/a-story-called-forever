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
  Heart,
  Home,
  List,
  Map as MapIcon,
  Milestone,
  Minus,
  Pause,
  Play,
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
  type EventMapKey,
  type VenueLocation,
} from "@/config/venues.placeholders";
import { ATLAS_MAPS } from "@/config/venues.real";
import {
  clampPanOffset,
  clampZoom,
  computeHaversineKm,
  isMapDataAvailable,
} from "@/lib/maps/geo";
import { cn } from "@/lib/utils/cn";
import type { InviteEventScope } from "@/types/domain";

gsap.registerPlugin(useGSAP);

type CategoryFilter = "all" | "ceremonies" | "logistics";
type ViewMode = "map" | "list";

const FILTER_OPTIONS: readonly { id: CategoryFilter; label: string }[] = [
  { id: "all", label: "Full Area" },
  { id: "ceremonies", label: "Church & Home" },
  { id: "logistics", label: "Junction" },
];

function getVenueIcon(category: VenueLocation["category"]) {
  switch (category) {
    case "church":
      return Church;
    case "reception":
      return Wine;
    case "home":
      return Home;
    case "parking":
      return Car;
    case "transit":
      return Milestone;
    default:
      return Church;
  }
}

interface InteractiveWeddingMapProps {
  initialMap?: EventMapKey;
  scope?: InviteEventScope;
  compact?: boolean;
}

export function InteractiveWeddingMap({
  initialMap = "wedding",
  scope = "both",
  compact = false,
}: InteractiveWeddingMapProps) {
  const { reducedMotion } = useInvitationExperience();
  const [mapKey, setMapKey] = useState<EventMapKey>(initialMap);
  const [filter, setFilter] = useState<CategoryFilter>("all");
  const [viewMode, setViewMode] = useState<ViewMode>("map");
  const [mobileSheetOpen, setMobileSheetOpen] = useState(false);
  const [showRoutes, setShowRoutes] = useState(true);
  const [carPlaying, setCarPlaying] = useState(true);
  const [routeAnimKey, setRouteAnimKey] = useState(0);

  const activeAtlas = ATLAS_MAPS[mapKey];
  const venues = activeAtlas.venues;
  const routes = activeAtlas.routes;

  const [selectedId, setSelectedId] = useState<string>(venues[0]?.id ?? "");
  const [activeRouteId, setActiveRouteId] = useState<string>(routes[0]?.id ?? "");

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

  const handleSwitchMap = (next: EventMapKey) => {
    setMapKey(next);
    const nextAtlas = ATLAS_MAPS[next];
    setFilter("all");
    setSelectedId(nextAtlas.venues[0]?.id ?? "");
    setActiveRouteId(nextAtlas.routes[0]?.id ?? "");
    setZoom(1);
    setPan({ x: 0, y: 0 });
    setMobileSheetOpen(false);
    setRouteAnimKey((k) => k + 1);
  };

  const visibleVenues = useMemo(() => {
    if (filter === "ceremonies") {
      return venues.filter(
        (v) =>
          v.category === "church" ||
          v.category === "reception" ||
          v.category === "betrothal" ||
          v.category === "home",
      );
    }
    if (filter === "logistics") {
      return venues.filter(
        (v) =>
          v.category === "parking" ||
          v.category === "transit" ||
          v.category === "accommodation",
      );
    }
    return venues;
  }, [filter, venues]);

  const activeVenue =
    visibleVenues.find((v) => v.id === selectedId) ??
    venues.find((v) => v.id === selectedId) ??
    visibleVenues[0] ??
    venues[0] ??
    null;

  const effectiveRouteId = routes.some((r) => r.id === activeRouteId)
    ? activeRouteId
    : (routes[0]?.id ?? "");

  const churchVenue = venues.find((v) => v.category === "church");
  const secondaryVenue =
    venues.find((v) => v.category === "reception") ??
    venues.find((v) => v.category === "home");
  const straightLineKm = useMemo(
    () => computeHaversineKm(churchVenue, secondaryVenue),
    [churchVenue, secondaryVenue],
  );

  // GSAP animated route draw-on when switching map, routes toggle, or replay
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
            duration: idx === 0 ? 1.35 : 0.95,
            delay: idx === 0 ? 0.1 : 0.3 + idx * 0.12,
            ease: "power2.out",
          },
        );
      });
    },
    { scope: mapLayerRef, dependencies: [showRoutes, routeAnimKey, reducedMotion, viewMode, mapKey] },
  );

  const applyZoom = useCallback((nextRaw: number) => {
    const nextZoom = clampZoom(nextRaw, mapViewConfig.minZoom, mapViewConfig.maxZoom);
    const rect = viewportRef.current?.getBoundingClientRect();
    setZoom(nextZoom);
    setPan((prev) =>
      clampPanOffset(prev.x, prev.y, nextZoom, rect?.width ?? 0, rect?.height ?? 0),
    );
  }, []);

  const handleResetView = useCallback(() => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  }, []);

  const handleFocusVenue = useCallback(
    (venue: VenueLocation) => {
      setSelectedId(venue.id);
      setMobileSheetOpen(true);

      // Highlight a relevant driving route when a home/church venue is clicked
      const matchingRoute = routes.find((r) => r.toId === venue.id);
      if (matchingRoute) {
        setActiveRouteId(matchingRoute.id);
      }

      const rect = viewportRef.current?.getBoundingClientRect();
      if (!rect || viewMode !== "map") return;

      const targetZoom = clampZoom(Math.max(zoom, 1.35), mapViewConfig.minZoom, mapViewConfig.maxZoom);
      const normX = venue.svgX / mapViewConfig.width - 0.5;
      const normY = venue.svgY / mapViewConfig.height - 0.5;
      const desiredX = -normX * rect.width * targetZoom;
      const desiredY = -normY * rect.height * targetZoom;

      setZoom(targetZoom);
      setPan(clampPanOffset(desiredX, desiredY, targetZoom, rect.width, rect.height));
    },
    [routes, viewMode, zoom],
  );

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
        ? venues.filter(
            (v) =>
              v.category === "church" ||
              v.category === "reception" ||
              v.category === "betrothal" ||
              v.category === "home",
          )
        : next === "logistics"
          ? venues.filter(
              (v) =>
                v.category === "parking" ||
                v.category === "transit" ||
                v.category === "accommodation",
            )
          : venues;
    if (matches[0] && !matches.some((v) => v.id === selectedId)) {
      setSelectedId(matches[0].id);
    }
  };

  return (
    <div className="space-y-5">
      {/* Primary Ceremony Map Switcher (only shown when viewing both ceremonies) */}
      {scope === "both" ? (
        <div
          role="tablist"
          aria-label="Choose ceremony map"
          className="mx-auto grid max-w-xl grid-cols-2 gap-2 rounded-[var(--radius-card)] border border-gold/55 bg-beige/65 p-1.5"
        >
          {(["wedding", "engagement"] as const).map((key) => {
            const active = mapKey === key;
            const Icon = key === "wedding" ? Church : Heart;
            const [heading, place] = ATLAS_MAPS[key].tabLabel.split(" · ");
            return (
              <button
                key={key}
                id={`map-switch-${key}`}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => handleSwitchMap(key)}
                className={cn(
                  "flex min-h-13 items-center justify-center gap-2 rounded-[var(--radius-editorial)] px-2.5 py-2 text-center transition-colors cursor-pointer sm:px-3.5",
                  active
                    ? "bg-obsidian text-gold-soft shadow-sm"
                    : "bg-ivory/75 text-obsidian hover:bg-ivory hover:text-gold-ink",
                )}
              >
                <Icon className="h-4 w-4 shrink-0" strokeWidth={1.6} aria-hidden="true" />
                <span className="flex flex-col items-start leading-tight">
                  <span className="text-[0.68rem] font-semibold uppercase tracking-[0.14em] sm:text-xs">
                    {heading}
                  </span>
                  <span className="text-[0.6rem] tracking-[0.08em] opacity-80 sm:text-[0.65rem]">
                    {place}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      ) : null}

      {/* Top Filter & View Control Bar */}
      <div
        className={cn(
          "flex flex-col gap-3 rounded-[var(--radius-card)] border border-linen/70 bg-ivory/90 p-3",
          !compact && "sm:flex-row sm:items-center sm:justify-between sm:p-3.5",
        )}
      >
        <div role="tablist" aria-label="Filter map locations" className="flex flex-wrap gap-1.5">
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
                id="map-toggle-car"
                type="button"
                aria-pressed={carPlaying}
                onClick={() => {
                  setShowRoutes(true);
                  setCarPlaying((p) => !p);
                }}
                className={cn(
                  "inline-flex min-h-10 items-center gap-1.5 rounded-[var(--radius-editorial)] border px-3 text-[0.66rem] font-medium uppercase tracking-[0.14em] transition-colors cursor-pointer",
                  carPlaying && !reducedMotion
                    ? "border-olive bg-olive-mist/85 text-olive-deep"
                    : "border-linen bg-ivory text-obsidian hover:border-gold-ink",
                )}
              >
                {carPlaying && !reducedMotion ? (
                  <Pause className="h-3.5 w-3.5" strokeWidth={1.6} aria-hidden="true" />
                ) : (
                  <Play className="h-3.5 w-3.5" strokeWidth={1.6} aria-hidden="true" />
                )}
                {carPlaying && !reducedMotion ? "Pause car" : "Drive car"}
              </button>
              <button
                id="map-replay-route"
                type="button"
                onClick={() => {
                  setShowRoutes(true);
                  setCarPlaying(true);
                  setRouteAnimKey((k) => k + 1);
                }}
                className="inline-flex min-h-10 items-center gap-1.5 rounded-[var(--radius-editorial)] border border-linen bg-ivory px-3 text-[0.66rem] font-medium uppercase tracking-[0.14em] text-obsidian transition-colors hover:border-gold-ink cursor-pointer"
              >
                <Sparkles className="h-3.5 w-3.5 text-gold-ink" strokeWidth={1.5} aria-hidden="true" />
                Replay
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

      {/* Drive Route Selector Chips (lets guests drive the animated car along each real road route) */}
      {viewMode === "map" && mapAvailable ? (
        <div className="flex flex-wrap items-center gap-2 rounded-[var(--radius-editorial)] border border-gold/35 bg-ivory-soft/90 px-3 py-2.5">
          <span className="inline-flex items-center gap-1.5 text-[0.65rem] font-medium uppercase tracking-[0.16em] text-gold-ink">
            <Car className="h-3.5 w-3.5" strokeWidth={1.6} aria-hidden="true" />
            Drive route:
          </span>
          {routes.map((route) => {
            const active = route.id === effectiveRouteId;
            return (
              <button
                key={route.id}
                id={`route-select-${route.id}`}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  setShowRoutes(true);
                  setActiveRouteId(route.id);
                  setCarPlaying(true);
                  setRouteAnimKey((k) => k + 1);
                }}
                className={cn(
                  "min-h-9 rounded-full border px-3 text-[0.65rem] font-medium tracking-[0.06em] transition-colors cursor-pointer",
                  active
                    ? "border-amber-700 bg-amber-700 text-ivory"
                    : "border-linen bg-ivory text-obsidian hover:border-amber-700/60",
                )}
              >
                {route.label}
                {route.distanceLabel ? ` · ${route.distanceLabel.split(" · ")[0]}` : ""}
              </button>
            );
          })}
        </div>
      ) : null}

      {/* Main Responsive Map + Detail Layout */}
      {!mapAvailable && viewMode === "map" ? (
        <MapUnavailableFallback onViewList={() => setViewMode("list")} />
      ) : viewMode === "list" ? (
        <div className={cn("grid gap-5", !compact && "md:grid-cols-2")}>
          {visibleVenues.map((venue) => (
            <VenueDetailPanel
              key={venue.id}
              venue={venue}
              straightLineKm={straightLineKm}
            />
          ))}
        </div>
      ) : (
        <div className={cn("grid items-start gap-5", !compact && "gap-6 lg:grid-cols-12")}>
          {/* Illustrated Interactive Map Canvas */}
          <div className={cn("min-w-0 space-y-4", !compact && "lg:col-span-8")}>
            <div className="overflow-hidden rounded-[var(--radius-card)] border border-gold/55 bg-[#e6efe0] p-1.5 shadow-[var(--shadow-paper)] sm:p-2">
              <div
                ref={viewportRef}
                id="wedding-map-viewport"
                className={cn(
                  "relative aspect-[1000/640] w-full overflow-hidden rounded-[3px] bg-[#e8f1dd] select-none",
                  zoom > 1 ? (isDragging ? "cursor-grabbing" : "cursor-grab") : "cursor-default",
                )}
                style={{ touchAction: zoom > 1 ? "none" : "pan-y pinch-zoom" }}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerCancel={handlePointerUp}
                onPointerLeave={handlePointerUp}
              >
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
                    config={activeAtlas}
                    routes={routes}
                    venues={visibleVenues}
                    showRoutes={showRoutes}
                    activeRouteId={effectiveRouteId}
                    carPlaying={carPlaying}
                    activeVenueId={activeVenue?.id ?? null}
                    reducedMotion={reducedMotion}
                    className="h-full w-full"
                  />

                  {/* Accessible Interactive Medallion Pins */}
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
                                : venue.category === "home"
                                  ? "border-ivory bg-rose-700 text-ivory"
                                  : venue.isPrimary
                                    ? "border-ivory bg-emerald-800 text-ivory"
                                    : "border-ivory bg-amber-700 text-ivory",
                            )}
                          >
                            <Icon className="h-3.5 w-3.5 sm:h-4 sm:w-4" strokeWidth={1.6} aria-hidden="true" />
                            {isSelected && !reducedMotion ? (
                              <span
                                className="absolute -inset-1.5 rounded-full border-2 border-amber-500 animate-ping opacity-45"
                                aria-hidden="true"
                              />
                            ) : null}
                          </button>

                          <span
                            className={cn(
                              "pointer-events-none hidden whitespace-nowrap rounded-full border px-2 py-0.5 text-[9.5px] font-semibold uppercase tracking-[0.11em] shadow-sm sm:block",
                              isSelected
                                ? "border-gold bg-obsidian text-ivory"
                                : "border-amber-700/45 bg-ivory/95 text-obsidian",
                            )}
                          >
                            {venue.eventLabel}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Dedicated Zoom Controls & Legend Strip BELOW the canvas — zero pin occlusion on 360px phones */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-gold/25 bg-ivory/85 px-2.5 pb-1.5 pt-2.5 text-[0.65rem] uppercase tracking-[0.13em] text-ink-muted">
                <div className="flex flex-wrap items-center gap-2">
                  <span>{activeAtlas.legendNote}</span>
                  <span className="inline-flex items-center gap-1 rounded-full border border-gold/40 bg-ivory-soft px-2 py-0.5 text-obsidian">
                    <Crosshair className="h-3 w-3 text-gold-ink" strokeWidth={1.5} aria-hidden="true" />
                    {Math.round(zoom * 100)}%
                  </span>
                </div>

                <div
                  className="flex items-center gap-1.5"
                  role="group"
                  aria-label="Map zoom controls"
                >
                  <button
                    id="map-zoom-out"
                    type="button"
                    onClick={() => applyZoom(zoom - mapViewConfig.zoomStep)}
                    disabled={zoom <= mapViewConfig.minZoom}
                    aria-label="Zoom out"
                    className="inline-flex h-10 w-10 items-center justify-center rounded-[var(--radius-editorial)] border border-gold/50 bg-ivory text-obsidian transition-colors hover:border-gold-ink disabled:opacity-45 cursor-pointer"
                  >
                    <Minus className="h-4 w-4" strokeWidth={1.6} aria-hidden="true" />
                  </button>
                  <button
                    id="map-zoom-in"
                    type="button"
                    onClick={() => applyZoom(zoom + mapViewConfig.zoomStep)}
                    disabled={zoom >= mapViewConfig.maxZoom}
                    aria-label="Zoom in"
                    className="inline-flex h-10 w-10 items-center justify-center rounded-[var(--radius-editorial)] border border-gold/50 bg-ivory text-obsidian transition-colors hover:border-gold-ink disabled:opacity-45 cursor-pointer"
                  >
                    <Plus className="h-4 w-4" strokeWidth={1.6} aria-hidden="true" />
                  </button>
                  <button
                    id="map-zoom-reset"
                    type="button"
                    onClick={handleResetView}
                    aria-label="Reset map view"
                    className="inline-flex h-10 w-10 items-center justify-center rounded-[var(--radius-editorial)] border border-gold/50 bg-ivory text-obsidian transition-colors hover:border-gold-ink cursor-pointer"
                  >
                    <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.6} aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>

            {/* Quick-Select Venue Strip */}
            <div className={cn("grid gap-2.5", !compact && "sm:grid-cols-2")}>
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
                      "flex min-h-14 min-w-0 items-center gap-3 overflow-hidden rounded-[var(--radius-card)] border px-4 py-3 text-left transition-colors cursor-pointer",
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
                          : venue.category === "home"
                            ? "border-rose-300 bg-rose-50 text-rose-700"
                            : "border-gold/50 bg-ivory-soft text-gold-ink",
                      )}
                    >
                      <Icon className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block line-clamp-2 font-serif text-[1.05rem] leading-snug">
                        {venue.name}
                      </span>
                      <span className="mt-0.5 block text-[0.66rem] uppercase tracking-[0.13em] text-ink-muted">
                        {venue.eventLabel}
                      </span>
                    </span>
                    {active ? <Badge tone="olive" className="shrink-0">Selected</Badge> : null}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Desktop Side Detail Panel (only in full-width /map layout) */}
          {!compact ? (
            <div className="hidden min-w-0 lg:sticky lg:top-24 lg:col-span-4 lg:block">
              {activeVenue ? (
                <VenueDetailPanel
                  venue={activeVenue}
                  straightLineKm={straightLineKm}
                />
              ) : null}
            </div>
          ) : null}

          {/* Mobile / Compact Inline Detail Card */}
          <div className={cn("min-w-0", !compact && "lg:hidden")}>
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
              className={cn(
                "fixed inset-0 z-50 flex items-end bg-obsidian/55 backdrop-blur-[2px]",
                !compact && "lg:hidden",
              )}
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
