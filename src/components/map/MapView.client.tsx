"use client";

import "maplibre-gl/dist/maplibre-gl.css";

import type { FeatureCollection, LineString, Point } from "geojson";
import * as maplibregl from "maplibre-gl";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import type { Perfume, SetCoverSolution, Store } from "@/data/types";
import { useEstela } from "@/state/store";
import { fallbackStyle, loadBasemapStyle, type MapTheme } from "./basemap";
import {
  compactPriceText,
  distanceKm,
  lookupPerfume,
  storeOffers,
  storePinLabel,
  storesInZone,
  storesWithPerfume,
  zoneStartingPrices,
} from "./helpers";
import { Legend } from "./Legend";
import {
  renderOriginPinHtml,
  renderSpiderPinHtml,
  renderStorePinHtml,
  renderZonePinHtml,
} from "./markers/html";
import { PerfumeFilterBar } from "./PerfumeFilterBar";
import { StoreDrawer } from "./StoreDrawer";
import {
  buildSpiderLayout,
  mergeSpiderLines,
  type Projector,
} from "./spiderfy";
import { ZoomModeBar } from "./ZoomModeBar";
import {
  MAP_ZOOM_LIMITS,
  type MapZoomMode,
  SPREAD_ZOOM,
  STORE_SEPARATION_PX,
  ZOOM_TARGET,
  zoomModeFor,
} from "./zoom";

const ORIGIN_SOURCE = "origin-rings";
const ROUTE_SOURCE = "route";
const SPIDER_SOURCE = "spider-radials";

const OVERLAY_LAYERS = [
  "origin-rings-glow",
  "origin-rings-core",
  "route-glow",
  "route-line",
  "spider-lines",
];
const OVERLAY_SOURCES = [ORIGIN_SOURCE, ROUTE_SOURCE, SPIDER_SOURCE];

function elementFromHtml(html: string): HTMLElement | null {
  const template = document.createElement("template");
  template.innerHTML = html.trim();
  return template.content.firstElementChild as HTMLElement | null;
}

function cssVar(name: string, fallback: string): string {
  if (typeof window === "undefined") return fallback;
  const value = getComputedStyle(document.documentElement)
    .getPropertyValue(name)
    .trim();
  return value || fallback;
}

function pointCollection(lat: number, lon: number): FeatureCollection<Point> {
  return {
    type: "FeatureCollection",
    features: [
      {
        type: "Feature",
        properties: {},
        geometry: { type: "Point", coordinates: [lon, lat] },
      },
    ],
  };
}

function lineCollection(
  coordinates: Array<[number, number]>,
): FeatureCollection<LineString> {
  if (coordinates.length < 2)
    return { type: "FeatureCollection", features: [] };
  return {
    type: "FeatureCollection",
    features: [
      {
        type: "Feature",
        properties: {},
        geometry: { type: "LineString", coordinates },
      },
    ],
  };
}

interface MapOrigin {
  label: string;
  lat: number;
  lon: number;
}

function syncOverlays(
  map: maplibregl.Map,
  options: {
    origin: MapOrigin;
    route: Array<[number, number]>;
    spiderLines: FeatureCollection<LineString>;
    theme: MapTheme;
  },
) {
  if (!map.isStyleLoaded()) return;

  for (const layerId of OVERLAY_LAYERS) {
    if (map.getLayer(layerId)) map.removeLayer(layerId);
  }
  for (const sourceId of OVERLAY_SOURCES) {
    if (map.getSource(sourceId)) map.removeSource(sourceId);
  }

  const accent = cssVar(
    "--accent",
    options.theme === "dark" ? "#D9A066" : "#8A4B1F",
  );
  const lineStrong = cssVar(
    "--line-strong",
    options.theme === "dark" ? "#524B43" : "#B4A897",
  );

  map.addSource(ORIGIN_SOURCE, {
    type: "geojson",
    data: pointCollection(options.origin.lat, options.origin.lon),
  });
  map.addLayer({
    id: "origin-rings-glow",
    type: "circle",
    source: ORIGIN_SOURCE,
    paint: {
      "circle-radius": 26,
      "circle-color": accent,
      "circle-opacity": 0.14,
      "circle-blur": 0.6,
    },
  });
  map.addLayer({
    id: "origin-rings-core",
    type: "circle",
    source: ORIGIN_SOURCE,
    paint: {
      "circle-radius": 4.5,
      "circle-color": accent,
      "circle-opacity": 0.55,
    },
  });

  map.addSource(ROUTE_SOURCE, {
    type: "geojson",
    data: lineCollection(options.route),
  });
  map.addLayer({
    id: "route-glow",
    type: "line",
    source: ROUTE_SOURCE,
    layout: { "line-cap": "round", "line-join": "round" },
    paint: {
      "line-color": accent,
      "line-width": 12,
      "line-opacity": 0.16,
      "line-blur": 6,
    },
  });
  map.addLayer({
    id: "route-line",
    type: "line",
    source: ROUTE_SOURCE,
    layout: { "line-cap": "round", "line-join": "round" },
    paint: { "line-color": accent, "line-width": 3, "line-opacity": 0.94 },
  });

  map.addSource(SPIDER_SOURCE, { type: "geojson", data: options.spiderLines });
  map.addLayer({
    id: "spider-lines",
    type: "line",
    source: SPIDER_SOURCE,
    layout: { "line-cap": "round", "line-join": "round" },
    paint: {
      "line-color": lineStrong,
      "line-width": 1.4,
      "line-opacity": 0.9,
      "line-dasharray": [2.4, 2.6],
    },
  });
}

function projectorFor(map: maplibregl.Map): Projector {
  return map as unknown as Projector;
}

function pickCloseStores(
  map: maplibregl.Map,
  stores: Store[],
  preferredId: string | null,
  center: { lat: number; lon: number },
): Store[] {
  if (stores.length === 0) return [];
  const bounds = map.getBounds();
  const visible = stores.filter((store) =>
    bounds.contains([store.lon, store.lat]),
  );
  const pool = visible.length > 0 ? visible : stores;
  const ranked = [...pool].sort(
    (a, b) => distanceKm(center, a) - distanceKm(center, b),
  );

  const chosen: Store[] = [];
  const preferred = preferredId
    ? stores.find((store) => store.id === preferredId)
    : undefined;
  if (preferred) chosen.push(preferred);

  for (const candidate of ranked) {
    if (chosen.length >= 2) break;
    if (chosen.some((store) => store.id === candidate.id)) continue;
    if (chosen.length === 0) {
      chosen.push(candidate);
      continue;
    }
    const anchor = map.project([chosen[0].lon, chosen[0].lat]);
    const target = map.project([candidate.lon, candidate.lat]);
    const gap = Math.hypot(anchor.x - target.x, anchor.y - target.y);
    if (gap > STORE_SEPARATION_PX) chosen.push(candidate);
  }

  return chosen;
}

export default function MapView() {
  const {
    cityPack,
    catalog,
    catalogById,
    favorites,
    want,
    effectiveWant,
    size,
    resolvedOrigin,
    origin: originSelection,
    returnToOrigin,
    resolvedTheme,
    mapPerfume,
    setMapPerfume,
    setFocusId,
    toggleWant,
    solution,
  } = useEstela();

  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const markersRef = useRef<maplibregl.Marker[]>([]);
  const renderMarkersRef = useRef<() => void>(() => {});
  const appliedThemeRef = useRef<MapTheme>(resolvedTheme);

  const [ready, setReady] = useState(false);
  const [viewport, setViewport] = useState({
    zoom: cityPack.defaultZoom,
    lat: 0,
    lon: 0,
  });
  const [selectedStoreId, setSelectedStoreId] = useState<string | null>(null);
  const [spreadStoreId, setSpreadStoreId] = useState<string | null>(null);
  const [focusedPerfumeId, setFocusedPerfumeId] = useState<string | null>(null);

  const origin = useMemo<MapOrigin>(() => {
    const fallback = cityPack.origins[0];
    const source = resolvedOrigin ?? fallback;
    return { label: source.label, lat: source.lat, lon: source.lon };
  }, [resolvedOrigin, cityPack.origins]);

  const cameraCenter = useMemo(
    () =>
      originSelection.kind === "geo"
        ? { lat: cityPack.center[1], lon: cityPack.center[0] }
        : { lat: origin.lat, lon: origin.lon },
    [originSelection.kind, cityPack.center, origin.lat, origin.lon],
  );

  const initialViewRef = useRef({
    lat: cameraCenter.lat,
    lon: cameraCenter.lon,
    zoom: cityPack.defaultZoom,
    theme: resolvedTheme,
  });

  const level = zoomModeFor(viewport.zoom, Boolean(mapPerfume));

  const stops = useMemo<SetCoverSolution["stops"]>(() => {
    const list = solution.stops ?? [];
    return [...list].sort((a, b) => a.order - b.order);
  }, [solution]);

  const stopOrder = useMemo(() => {
    const order = new Map<string, number>();
    stops.forEach((stop, index) => {
      order.set(stop.store.id, stop.order || index + 1);
    });
    return order;
  }, [stops]);

  const routeCoords = useMemo<Array<[number, number]>>(() => {
    if (stops.length === 0) return [];
    const coords: Array<[number, number]> = [[origin.lon, origin.lat]];
    for (const stop of stops) coords.push([stop.store.lon, stop.store.lat]);
    if (returnToOrigin) coords.push([origin.lon, origin.lat]);
    return coords;
  }, [stops, origin, returnToOrigin]);

  const filterPerfumes = useMemo<Perfume[]>(() => {
    const ids = Array.from(new Set([...favorites, ...effectiveWant])).slice(
      0,
      12,
    );
    const picked = ids
      .map((id) => lookupPerfume(catalogById, id))
      .filter((perfume): perfume is Perfume => Boolean(perfume));
    return picked.length > 0 ? picked : catalog.slice(0, 10);
  }, [catalog, catalogById, favorites, effectiveWant]);

  const drawerStore = useMemo<Store | null>(() => {
    if (!selectedStoreId) return null;
    return (
      cityPack.stores.find((store) => store.id === selectedStoreId) ?? null
    );
  }, [cityPack.stores, selectedStoreId]);

  useEffect(() => {
    const node = containerRef.current;
    if (!node) return;
    let disposed = false;

    const boot = async () => {
      const view = initialViewRef.current;
      const style = await Promise.race([
        loadBasemapStyle(view.theme),
        new Promise<maplibregl.StyleSpecification>((resolve) => {
          setTimeout(() => resolve(fallbackStyle(view.theme)), 2600);
        }),
      ]);
      if (disposed || !containerRef.current) return;

      const map = new maplibregl.Map({
        container: containerRef.current,
        style,
        center: [view.lon, view.lat],
        zoom: view.zoom,
        minZoom: MAP_ZOOM_LIMITS.min,
        maxZoom: MAP_ZOOM_LIMITS.max,
        attributionControl: { compact: true },
        dragRotate: false,
        pitchWithRotate: false,
        canvasContextAttributes: { preserveDrawingBuffer: true },
      });

      mapRef.current = map;
      map.addControl(
        new maplibregl.NavigationControl({ showCompass: false }),
        "bottom-right",
      );

      map.on("load", () => {
        if (disposed) return;
        setReady(true);
        renderMarkersRef.current();
      });
      map.on("style.load", () => {
        if (disposed) return;
        window.requestAnimationFrame(() => renderMarkersRef.current());
      });
      const syncViewport = () => {
        if (disposed) return;
        const center = map.getCenter();
        setViewport({ zoom: map.getZoom(), lat: center.lat, lon: center.lng });
      };
      map.on("zoomend", syncViewport);
      map.on("moveend", syncViewport);

      const observer = new ResizeObserver(() => map.resize());
      observer.observe(node);
      map.once("remove", () => observer.disconnect());
    };

    void boot();

    return () => {
      disposed = true;
      for (const marker of markersRef.current) marker.remove();
      markersRef.current = [];
      mapRef.current?.remove();
      mapRef.current = null;
      setReady(false);
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !ready) return;
    if (appliedThemeRef.current === resolvedTheme) return;
    appliedThemeRef.current = resolvedTheme;
    let cancelled = false;
    void loadBasemapStyle(resolvedTheme).then((style) => {
      if (cancelled || !mapRef.current) return;
      mapRef.current.setStyle(style);
    });
    return () => {
      cancelled = true;
    };
  }, [ready, resolvedTheme]);

  useEffect(() => {
    const requested = new URLSearchParams(window.location.search).get(
      "perfume",
    );
    if (!requested) return;
    if (!lookupPerfume(catalogById, requested)) return;
    setMapPerfume(requested);
  }, [catalogById, setMapPerfume]);

  useEffect(() => {
    if (!mapPerfume) return;
    setFocusedPerfumeId(mapPerfume);
  }, [mapPerfume]);

  const handlePerfumeSelect = useCallback(
    (perfumeId: string | null) => {
      setMapPerfume(perfumeId);
      if (perfumeId) setFocusedPerfumeId(perfumeId);
    },
    [setMapPerfume],
  );

  const handleCloseDrawer = useCallback(() => {
    setSelectedStoreId(null);
  }, []);

  const handleSpread = useCallback((store: Store) => {
    const map = mapRef.current;
    setSpreadStoreId(store.id);
    setSelectedStoreId(null);
    if (map) {
      map.easeTo({
        center: [store.lon, store.lat],
        zoom: SPREAD_ZOOM,
        duration: 800,
      });
    }
  }, []);

  const handleSpreadFromDrawer = useCallback(() => {
    if (drawerStore) handleSpread(drawerStore);
  }, [drawerStore, handleSpread]);

  useEffect(() => {
    const node = containerRef.current;
    const map = mapRef.current;
    if (!ready || !node || !map) return;

    const onClick = (event: MouseEvent) => {
      const target = (event.target as HTMLElement | null)?.closest<HTMLElement>(
        "[data-store-id],[data-zone-id],[data-perfume-id]",
      );
      if (!target) return;
      const storeId = target.dataset.storeId;
      if (storeId) {
        setSelectedStoreId(storeId);
        setFocusId(storeId);
        return;
      }
      const zoneId = target.dataset.zoneId;
      if (zoneId) {
        const zone = cityPack.zones.find((item) => item.id === zoneId);
        if (zone) {
          map.flyTo({
            center: [zone.lon, zone.lat],
            zoom: zone.zoomTarget,
            duration: 900,
          });
        }
        return;
      }
      const perfumeId = target.dataset.perfumeId;
      if (perfumeId) {
        setFocusedPerfumeId(perfumeId);
        setFocusId(perfumeId);
      }
    };

    node.addEventListener("click", onClick);
    return () => node.removeEventListener("click", onClick);
  }, [ready, cityPack.zones, setFocusId]);

  const applyMode = useCallback(
    (mode: MapZoomMode) => {
      const map = mapRef.current;
      if (!map) return;
      if (mode === "far") {
        setMapPerfume(null);
        setSpreadStoreId(null);
        map.easeTo({
          center: [cameraCenter.lon, cameraCenter.lat],
          zoom: ZOOM_TARGET.far,
          duration: 700,
        });
        return;
      }
      if (mode === "mid") {
        map.easeTo({ zoom: ZOOM_TARGET.mid, duration: 700 });
        return;
      }
      const target =
        (spreadStoreId
          ? cityPack.stores.find((store) => store.id === spreadStoreId)
          : undefined) ??
        (selectedStoreId
          ? cityPack.stores.find((store) => store.id === selectedStoreId)
          : undefined) ??
        cityPack.stores[0];
      if (!target) return;
      setSpreadStoreId(target.id);
      map.easeTo({
        center: [target.lon, target.lat],
        zoom: ZOOM_TARGET.close,
        duration: 800,
      });
    },
    [
      cityPack.stores,
      cameraCenter,
      selectedStoreId,
      setMapPerfume,
      spreadStoreId,
    ],
  );

  const renderMarkers = useCallback(() => {
    const map = mapRef.current;
    if (!map?.isStyleLoaded()) return;

    for (const marker of markersRef.current) marker.remove();
    markersRef.current = [];

    const addMarker = (
      element: HTMLElement | null,
      lngLat: [number, number],
      options: maplibregl.MarkerOptions = {},
    ) => {
      if (!element) return;
      const marker = new maplibregl.Marker({ element, ...options })
        .setLngLat(lngLat)
        .addTo(map);
      markersRef.current.push(marker);
    };

    addMarker(
      elementFromHtml(renderOriginPinHtml(origin.label)),
      [origin.lon, origin.lat],
      {
        anchor: "bottom",
      },
    );

    const scoped = storesWithPerfume(cityPack.stores, mapPerfume);
    const layouts: ReturnType<typeof buildSpiderLayout>[] = [];

    if (level === "far") {
      for (const zone of cityPack.zones) {
        const zoneStores = storesInZone(scoped, zone.id);
        if (zoneStores.length === 0) continue;
        const { min50, min100 } = zoneStartingPrices(
          zoneStores,
          cityPack.currency,
        );
        const hero = lookupPerfume(catalogById, zone.heroPerfumeId);
        addMarker(
          elementFromHtml(
            renderZonePinHtml(
              zone,
              zoneStores.length,
              min50,
              min100,
              hero ?? null,
            ),
          ),
          [zone.lon, zone.lat],
          { anchor: "center" },
        );
      }
    } else if (level === "mid") {
      const storeHeroMap: Record<string, string> = {
        salaverry: "purple-melancholia",
        "san-isidro": "la-nuit-tresor",
        "casa-flores": "delina",
        "decants-victoria": "nishane-ani",
        "la-rambla": "la-bomba-intensa",
        "sentua-alcazar": "mon-guerlain",
        "san-miguel": "jimmy-choo",
        "miraflores-kennedy": "elie-saab",
        "fragancias-doradas-mf": "good-girl",
        "fragancias-doradas-sb": "perfect",
        "beauty-pacific-marriott": "dahab",
        "jockey-plaza": "poison-girl",
        "maison-niche": "oriana",
      };
      for (const store of scoped) {
        const offers = storeOffers(store, mapPerfume);
        const label = storePinLabel(store, mapPerfume, size, cityPack.currency);
        const stepNumber = stopOrder.get(store.id) ?? null;
        const isHub = stepNumber !== null || store.category === "hub";
        const pinPerfume =
          (mapPerfume ? lookupPerfume(catalogById, mapPerfume) : undefined) ??
          lookupPerfume(catalogById, storeHeroMap[store.id]) ??
          (offers[0]
            ? lookupPerfume(catalogById, offers[0].perfumeId)
            : undefined);
        addMarker(
          elementFromHtml(
            renderStorePinHtml(
              store,
              label,
              pinPerfume ?? null,
              offers.length,
              stepNumber,
              isHub,
            ),
          ),
          [store.lon, store.lat],
          { anchor: "bottom", offset: store.pinOffset ?? [0, 0] },
        );
      }
    } else {
      const closeStores = pickCloseStores(
        map,
        scoped,
        spreadStoreId ?? selectedStoreId,
        viewport,
      );
      for (const store of closeStores) {
        const offers = storeOffers(store, mapPerfume);
        const label = storePinLabel(store, mapPerfume, size, cityPack.currency);
        const stepNumber = stopOrder.get(store.id) ?? null;
        const isHub = stepNumber !== null || store.category === "hub";
        const hubPerfume = offers[0]
          ? lookupPerfume(catalogById, offers[0].perfumeId)
          : undefined;
        addMarker(
          elementFromHtml(
            renderStorePinHtml(
              store,
              label,
              hubPerfume ?? null,
              offers.length,
              stepNumber,
              isHub,
            ),
          ),
          [store.lon, store.lat],
          { anchor: "bottom", offset: store.pinOffset ?? [0, 0] },
        );
        if (offers.length === 0) continue;
        const layout = buildSpiderLayout(
          projectorFor(map),
          [store.lon, store.lat],
          offers.length,
        );
        layouts.push(layout);
        for (const node of layout.nodes) {
          const offer = offers[node.index];
          if (!offer) continue;
          const perfume = lookupPerfume(catalogById, offer.perfumeId);
          if (!perfume) continue;
          addMarker(
            elementFromHtml(
              renderSpiderPinHtml(
                perfume,
                compactPriceText(offer, size, cityPack.currency),
                favorites.includes(perfume.id),
                focusedPerfumeId === perfume.id,
              ),
            ),
            node.lngLat,
            { anchor: "center" },
          );
        }
      }
    }

    syncOverlays(map, {
      origin,
      route: routeCoords,
      spiderLines: mergeSpiderLines(layouts),
      theme: resolvedTheme,
    });
  }, [
    catalogById,
    cityPack,
    favorites,
    focusedPerfumeId,
    level,
    mapPerfume,
    origin,
    resolvedTheme,
    routeCoords,
    selectedStoreId,
    size,
    spreadStoreId,
    stopOrder,
    viewport,
  ]);

  renderMarkersRef.current = renderMarkers;

  useEffect(() => {
    if (!ready) return;
    renderMarkers();
  }, [ready, renderMarkers]);

  return (
    <div className="relative h-full w-full overflow-hidden">
      <div className="absolute inset-0">
        <div
          ref={containerRef}
          role="application"
          aria-label="Mapa de perfumerías Estela"
          className="h-full w-full"
        />
      </div>

      <div className="pointer-events-none absolute inset-0 z-10">
        <div className="pointer-events-auto absolute left-3 right-3 top-3 flex items-start justify-between gap-2">
          <div className="min-w-0 max-w-[min(560px,calc(100%-176px))]">
            <PerfumeFilterBar
              perfumes={filterPerfumes}
              activeId={mapPerfume}
              onSelect={handlePerfumeSelect}
            />
          </div>
          <ZoomModeBar mode={level} onSelect={applyMode} />
        </div>
        <div className="pointer-events-auto absolute bottom-3 left-3 hidden sm:block">
          <Legend />
        </div>
        {ready ? null : (
          <div className="absolute inset-0 grid place-items-center bg-surface/55">
            <p className="font-serif text-[13px] tracking-wide text-ink-3">
              Trazando el mapa…
            </p>
          </div>
        )}
      </div>

      {drawerStore ? (
        <StoreDrawer
          store={drawerStore}
          pack={cityPack}
          origin={origin}
          omitOrigin={originSelection.kind === "geo"}
          returnToOrigin={returnToOrigin && originSelection.kind !== "geo"}
          size={size}
          want={want}
          catalogById={catalogById}
          stepNumber={stopOrder.get(drawerStore.id) ?? null}
          onToggleWant={toggleWant}
          onSpread={handleSpreadFromDrawer}
          onClose={handleCloseDrawer}
        />
      ) : null}
    </div>
  );
}
