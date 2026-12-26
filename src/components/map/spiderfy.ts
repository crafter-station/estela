import type { FeatureCollection, LineString } from "geojson";

export interface Projector {
  project: (lngLat: [number, number]) => { x: number; y: number };
  unproject: (point: [number, number]) => { lng: number; lat: number };
}

export interface SpiderRing {
  count: number;
  rx: number;
  ry: number;
}

export const SPIDER_START_ANGLE = -Math.PI / 2;

export const SPIDER_INNER_CAPACITY = 6;

export const SPIDER_SINGLE_RING = { rx: 122, ry: 90 } as const;
export const SPIDER_INNER_RING = { rx: 132, ry: 94 } as const;
export const SPIDER_OUTER_RING = { rx: 256, ry: 176 } as const;

export interface SpiderNode {
  index: number;
  ring: 0 | 1;
  angle: number;
  offset: [number, number];
  lngLat: [number, number];
}

export interface SpiderLayout {
  center: [number, number];
  nodes: SpiderNode[];
  lines: FeatureCollection<LineString>;
}

export function spiderRings(count: number): SpiderRing[] {
  if (!Number.isFinite(count) || count <= 0) return [];
  const total = Math.floor(count);
  if (total <= SPIDER_INNER_CAPACITY) {
    return [{ count: total, ...SPIDER_SINGLE_RING }];
  }
  return [
    { count: SPIDER_INNER_CAPACITY, ...SPIDER_INNER_RING },
    { count: total - SPIDER_INNER_CAPACITY, ...SPIDER_OUTER_RING },
  ];
}

export function buildSpiderLayout(
  projector: Projector,
  center: [number, number],
  count: number,
): SpiderLayout {
  const rings = spiderRings(count);
  const anchor = projector.project(center);
  const nodes: SpiderNode[] = [];

  rings.forEach((ring, ringIndex) => {
    for (let slot = 0; slot < ring.count; slot += 1) {
      const angle = SPIDER_START_ANGLE + (slot * 2 * Math.PI) / ring.count;
      const offset: [number, number] = [
        Math.cos(angle) * ring.rx,
        Math.sin(angle) * ring.ry,
      ];
      const target = projector.unproject([
        anchor.x + offset[0],
        anchor.y + offset[1],
      ]);
      nodes.push({
        index: nodes.length,
        ring: ringIndex === 0 ? 0 : 1,
        angle,
        offset,
        lngLat: [target.lng, target.lat],
      });
    }
  });

  const lines: FeatureCollection<LineString> = {
    type: "FeatureCollection",
    features: nodes.map((node) => ({
      type: "Feature",
      properties: { index: node.index, ring: node.ring },
      geometry: { type: "LineString", coordinates: [center, node.lngLat] },
    })),
  };

  return { center, nodes, lines };
}

export function mergeSpiderLines(
  layouts: SpiderLayout[],
): FeatureCollection<LineString> {
  const features: FeatureCollection<LineString>["features"] = [];
  layouts.forEach((layout) => {
    features.push(...layout.lines.features);
  });
  return { type: "FeatureCollection", features };
}
