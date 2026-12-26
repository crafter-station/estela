export type MapZoomMode = "far" | "mid" | "close";

export const ZOOM_MID_ENTER = 11.45;
export const ZOOM_CLOSE_ENTER = 13.55;

export const ZOOM_TARGET: Record<MapZoomMode, number> = {
  far: 10.7,
  mid: 12.4,
  close: 14.3,
};

export const MAP_ZOOM_LIMITS = { min: 9.2, max: 17.2 } as const;

export const STORE_SEPARATION_PX = 280;

export const SPREAD_ZOOM = 14.35;

export const ZOOM_MODE_META: Array<{
  mode: MapZoomMode;
  label: string;
  hint: string;
}> = [
  { mode: "far", label: "Zonas", hint: "Precios de arranque por zona" },
  { mode: "mid", label: "Tiendas", hint: "Precios exactos por tienda" },
  { mode: "close", label: "Frascos", hint: "Frascos esparcidos con precios" },
];

export function zoomModeFor(zoom: number, hasPerfume: boolean): MapZoomMode {
  if (hasPerfume) return "mid";
  if (zoom < ZOOM_MID_ENTER) return "far";
  if (zoom < ZOOM_CLOSE_ENTER) return "mid";
  return "close";
}
