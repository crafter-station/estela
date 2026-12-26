import type { Store } from "../data/types";

const EARTH_RADIUS_KM = 6371;
const EXACT_LIMIT = 11;

export function haversineKm(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number,
): number {
  const toRad = Math.PI / 180;
  const phi1 = lat1 * toRad;
  const phi2 = lat2 * toRad;
  const dPhi = (lat2 - lat1) * toRad;
  const dLambda = (lon2 - lon1) * toRad;
  const a =
    Math.sin(dPhi / 2) * Math.sin(dPhi / 2) +
    Math.cos(phi1) *
      Math.cos(phi2) *
      Math.sin(dLambda / 2) *
      Math.sin(dLambda / 2);
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.min(1, Math.sqrt(a)));
}

function tourLength(
  order: number[],
  fromOrigin: number[],
  between: number[][],
  returnToOrigin: boolean,
): number {
  if (order.length === 0) return 0;
  let total = fromOrigin[order[0]];
  for (let i = 1; i < order.length; i += 1) {
    total += between[order[i - 1]][order[i]];
  }
  if (returnToOrigin) total += fromOrigin[order[order.length - 1]];
  return total;
}

function nearestNeighborOrder(
  fromOrigin: number[],
  between: number[][],
  size: number,
): number[] {
  const remaining = new Set<number>(Array.from({ length: size }, (_, i) => i));
  const order: number[] = [];
  let current = -1;
  while (remaining.size > 0) {
    let best = -1;
    let bestCost = Number.POSITIVE_INFINITY;
    for (const candidate of remaining) {
      const cost =
        current === -1 ? fromOrigin[candidate] : between[current][candidate];
      if (cost < bestCost || (cost === bestCost && candidate < best)) {
        bestCost = cost;
        best = candidate;
      }
    }
    order.push(best);
    remaining.delete(best);
    current = best;
  }
  return order;
}

function twoOpt(
  order: number[],
  fromOrigin: number[],
  between: number[][],
  returnToOrigin: boolean,
): number[] {
  const route = order.slice();
  let improved = true;
  let guard = 0;
  while (improved && guard < 40) {
    improved = false;
    guard += 1;
    for (let i = 0; i < route.length - 1; i += 1) {
      for (let j = i + 1; j < route.length; j += 1) {
        const candidate = route
          .slice(0, i)
          .concat(route.slice(i, j + 1).reverse(), route.slice(j + 1));
        if (
          tourLength(candidate, fromOrigin, between, returnToOrigin) <
          tourLength(route, fromOrigin, between, returnToOrigin) - 1e-9
        ) {
          for (let k = 0; k < route.length; k += 1) route[k] = candidate[k];
          improved = true;
        }
      }
    }
  }
  return route;
}

function heldKarpOrder(
  fromOrigin: number[],
  between: number[][],
  size: number,
  returnToOrigin: boolean,
): number[] {
  const full = 1 << size;
  const dp = new Float64Array(full * size).fill(Number.POSITIVE_INFINITY);
  const parent = new Int32Array(full * size).fill(-1);

  for (let j = 0; j < size; j += 1) dp[(1 << j) * size + j] = fromOrigin[j];

  for (let mask = 1; mask < full; mask += 1) {
    for (let j = 0; j < size; j += 1) {
      if ((mask & (1 << j)) === 0) continue;
      const current = dp[mask * size + j];
      if (!Number.isFinite(current)) continue;
      for (let k = 0; k < size; k += 1) {
        if (mask & (1 << k)) continue;
        const nextMask = mask | (1 << k);
        const candidate = current + between[j][k];
        const slot = nextMask * size + k;
        if (candidate < dp[slot] - 1e-12) {
          dp[slot] = candidate;
          parent[slot] = j;
        }
      }
    }
  }

  const lastMask = full - 1;
  let bestEnd = -1;
  let bestCost = Number.POSITIVE_INFINITY;
  for (let j = 0; j < size; j += 1) {
    const cost = dp[lastMask * size + j] + (returnToOrigin ? fromOrigin[j] : 0);
    if (cost < bestCost - 1e-12) {
      bestCost = cost;
      bestEnd = j;
    }
  }

  const order: number[] = [];
  let mask = lastMask;
  let node = bestEnd;
  while (node !== -1) {
    order.push(node);
    const previous = parent[mask * size + node];
    mask &= ~(1 << node);
    node = previous;
  }
  return order.reverse();
}

export function orderStopsExact(
  origin: { lat: number; lon: number },
  stores: Store[],
  detourFactor: number,
  returnToOrigin: boolean,
): { ordered: Store[]; pathKm: number } {
  if (stores.length === 0) return { ordered: [], pathKm: 0 };

  const size = stores.length;
  const fromOrigin = stores.map((store) =>
    haversineKm(origin.lat, origin.lon, store.lat, store.lon),
  );
  const between: number[][] = stores.map((a) =>
    stores.map((b) => haversineKm(a.lat, a.lon, b.lat, b.lon)),
  );

  const order =
    size <= EXACT_LIMIT
      ? heldKarpOrder(fromOrigin, between, size, returnToOrigin)
      : twoOpt(
          nearestNeighborOrder(fromOrigin, between, size),
          fromOrigin,
          between,
          returnToOrigin,
        );

  const straightKm = tourLength(order, fromOrigin, between, returnToOrigin);
  return {
    ordered: order.map((index) => stores[index]),
    pathKm: straightKm * detourFactor,
  };
}

export interface DirectionsUrlOptions {
  omitOrigin?: boolean;
  returnToOrigin?: boolean;
}

export function buildGoogleMapsDirectionsUrl(
  origin: { lat: number; lon: number },
  ordered: Store[],
  opts: DirectionsUrlOptions = {},
): string {
  const round = (value: number) => value.toFixed(5);
  const base = "https://www.google.com/maps/dir/?api=1";
  const omitOrigin = opts.omitOrigin === true;
  const originParam = omitOrigin
    ? ""
    : `&origin=${round(origin.lat)},${round(origin.lon)}`;

  if (ordered.length === 0) return `${base}${originParam}&travelmode=driving`;

  const finishAtOrigin = opts.returnToOrigin === true && !omitOrigin;
  const destination = finishAtOrigin
    ? { lat: origin.lat, lon: origin.lon }
    : ordered[ordered.length - 1];
  const middle = finishAtOrigin ? ordered : ordered.slice(0, -1);
  const waypoints =
    middle.length > 0
      ? `&waypoints=${middle.map((store) => `${round(store.lat)},${round(store.lon)}`).join("|")}`
      : "";
  return `${base}${originParam}&destination=${round(destination.lat)},${round(destination.lon)}${waypoints}&travelmode=driving`;
}

export function buildWazeUrl(lat: number, lon: number): string {
  return `https://waze.com/ul?ll=${lat.toFixed(5)}%2C${lon.toFixed(5)}&navigate=yes`;
}
