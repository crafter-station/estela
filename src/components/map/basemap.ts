import type { LayerSpecification, StyleSpecification } from "maplibre-gl";

export type MapTheme = "light" | "dark";

export interface BasemapPalette {
  background: string;
  water: string;
  park: string;
  building: string;
  muted: string;
  street: string;
  streetCasing: string;
  avenue: string;
  avenueCasing: string;
  boundary: string;
  label: string;
  labelHalo: string;
}

export const MAP_STYLE_URL =
  process.env.NEXT_PUBLIC_MAP_STYLE_LIGHT ||
  "https://tiles.openfreemap.org/styles/positron";

export const BASEMAP_PALETTE: Record<MapTheme, BasemapPalette> = {
  light: {
    background: "#EFECE6",
    water: "#DCE5EC",
    park: "#E4EAE1",
    building: "#E9E3D9",
    muted: "#E8E3D9",
    street: "#FFFFFF",
    streetCasing: "#E4DDD1",
    avenue: "#FBF9F5",
    avenueCasing: "#E7E0D4",
    boundary: "#D8CFC0",
    label: "#3D3832",
    labelHalo: "#F6F2EC",
  },
  dark: {
    background: "#141311",
    water: "#1A2229",
    park: "#19211B",
    building: "#1E1C1A",
    muted: "#181614",
    street: "#2B2824",
    streetCasing: "#1B1917",
    avenue: "#3A3530",
    avenueCasing: "#221F1C",
    boundary: "#2A2723",
    label: "#C9C1B5",
    labelHalo: "#121110",
  },
};

type LayerRole =
  | "background"
  | "water"
  | "park"
  | "building"
  | "avenue"
  | "street"
  | "muted"
  | "boundary"
  | "label";

const WATER_HINTS = ["water", "ocean", "sea", "lake", "river", "bay", "harbor"];
const PARK_HINTS = [
  "park",
  "forest",
  "wood",
  "grass",
  "green",
  "garden",
  "cemetery",
  "pitch",
  "golf",
  "landcover",
  "national",
  "nature",
];
const BUILDING_HINTS = ["building", "aeroway", "pier", "man-made"];
const AVENUE_HINTS = [
  "motorway",
  "trunk",
  "primary",
  "highway",
  "tunnel",
  "bridge",
  "major",
];
const STREET_HINTS = [
  "road",
  "street",
  "service",
  "minor",
  "secondary",
  "tertiary",
  "transportation",
  "path",
  "pedestrian",
  "rail",
  "taxiway",
  "runway",
];
const BOUNDARY_HINTS = ["boundary", "admin", "border"];
const MUTED_HINTS = [
  "landuse",
  "landcover",
  "residential",
  "commercial",
  "industrial",
  "place",
];

function layerFingerprint(layer: LayerSpecification): string {
  const sourceLayer =
    (layer as { "source-layer"?: string })["source-layer"] ?? "";
  return `${layer.id} ${sourceLayer}`.toLowerCase();
}

function roleForLayer(layer: LayerSpecification): LayerRole {
  if (layer.type === "background") return "background";
  if (layer.type === "symbol") return "label";
  const fp = layerFingerprint(layer);
  if (WATER_HINTS.some((hint) => fp.includes(hint))) return "water";
  if (PARK_HINTS.some((hint) => fp.includes(hint))) return "park";
  if (BUILDING_HINTS.some((hint) => fp.includes(hint))) return "building";
  if (AVENUE_HINTS.some((hint) => fp.includes(hint))) return "avenue";
  if (BOUNDARY_HINTS.some((hint) => fp.includes(hint))) return "boundary";
  if (STREET_HINTS.some((hint) => fp.includes(hint))) return "street";
  if (MUTED_HINTS.some((hint) => fp.includes(hint))) return "muted";
  return "muted";
}

function isCasing(layer: LayerSpecification): boolean {
  const fp = layerFingerprint(layer);
  return (
    fp.includes("casing") || fp.includes("outline") || fp.includes("_edge")
  );
}

function colorFor(role: LayerRole, theme: MapTheme, casing: boolean): string {
  const palette = BASEMAP_PALETTE[theme];
  switch (role) {
    case "background":
      return palette.background;
    case "water":
      return palette.water;
    case "park":
      return palette.park;
    case "building":
      return palette.building;
    case "avenue":
      return casing ? palette.avenueCasing : palette.avenue;
    case "street":
      return casing ? palette.streetCasing : palette.street;
    case "boundary":
      return palette.boundary;
    case "label":
      return palette.label;
    default:
      return palette.muted;
  }
}

function tintLayer(
  layer: LayerSpecification,
  theme: MapTheme,
): LayerSpecification {
  const role = roleForLayer(layer);
  const casing = isCasing(layer);
  const fill = colorFor(role, theme, casing);
  const paint: Record<string, unknown> = {
    ...((layer.paint ?? {}) as Record<string, unknown>),
  };

  switch (layer.type) {
    case "background":
      paint["background-color"] = fill;
      break;
    case "fill":
      paint["fill-color"] = fill;
      paint["fill-outline-color"] = colorFor(role, theme, true);
      if (role === "building") paint["fill-opacity"] = 0.92;
      break;
    case "line":
      paint["line-color"] = fill;
      break;
    case "symbol":
      paint["text-color"] = BASEMAP_PALETTE[theme].label;
      paint["text-halo-color"] = BASEMAP_PALETTE[theme].labelHalo;
      paint["text-halo-width"] = 1.2;
      paint["icon-color"] = BASEMAP_PALETTE[theme].label;
      paint["icon-halo-color"] = BASEMAP_PALETTE[theme].labelHalo;
      break;
    case "fill-extrusion":
      paint["fill-extrusion-color"] = fill;
      break;
    default:
      break;
  }

  return { ...layer, paint } as LayerSpecification;
}

function cloneStyle<T>(value: T): T {
  if (typeof structuredClone === "function") {
    try {
      return structuredClone(value);
    } catch {
      // fall through to JSON clone
    }
  }
  return JSON.parse(JSON.stringify(value)) as T;
}

export function tintPositronStyle(
  style: StyleSpecification,
  theme: MapTheme,
): StyleSpecification {
  const next = cloneStyle(style);
  next.name = `${style.name ?? "positron"} · estela-${theme}`;
  next.layers = (style.layers ?? []).map((layer) => tintLayer(layer, theme));
  return next;
}

export function fallbackStyle(theme: MapTheme): StyleSpecification {
  const palette = BASEMAP_PALETTE[theme];
  return {
    version: 8,
    name: `estela-basemap-fallback-${theme}`,
    sources: {},
    layers: [
      {
        id: "background",
        type: "background",
        paint: { "background-color": palette.background },
      },
    ],
  };
}

export async function loadBasemapStyle(
  theme: MapTheme,
): Promise<StyleSpecification> {
  if (typeof fetch !== "function") return fallbackStyle(theme);
  try {
    const response = await fetch(MAP_STYLE_URL);
    if (!response.ok) return fallbackStyle(theme);
    const json = (await response.json()) as StyleSpecification;
    if (!json || !Array.isArray(json.layers)) return fallbackStyle(theme);
    return tintPositronStyle(json, theme);
  } catch {
    return fallbackStyle(theme);
  }
}
