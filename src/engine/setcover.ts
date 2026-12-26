import type {
  Availability,
  PlannedStop,
  PlannedStopItem,
  SetCoverSolution,
  Store,
} from "../data/types";
import { getOfferPricesByBucket } from "./prices";
import { orderStopsExact } from "./route";

const EXACT_CANDIDATE_LIMIT = 20;
const EXACT_WANT_LIMIT = 20;
const PARETO_LIMIT = 6;
const DWELL_MIN_PER_STOP = 8;
const UPGRADE_SLACK = 1;
const UNREACHABLE = 0xffffffff;

interface Candidate {
  store: Store;
  mask: number;
  items: Map<string, { availability: Availability; substituteLabel?: string }>;
}

interface SolutionOpts {
  includeConsultar: boolean;
  includeAlternativas: boolean;
  maxStops?: number | null;
  detourFactor: number;
  speedKmh: number;
  returnToOrigin: boolean;
}

interface SolutionInput {
  want: string[];
  stores: Store[];
  origin: { lat: number; lon: number };
  opts: SolutionOpts;
}

const AVAILABILITY_RANK: Record<Availability, number> = {
  confirmado: 2,
  consultar: 1,
  alternativa: 0,
};

const CONFIDENCE_RANK: Record<"alta" | "media" | "baja", number> = {
  alta: 3,
  media: 2,
  baja: 1,
};

function isEligible(availability: Availability, opts: SolutionOpts): boolean {
  if (availability === "confirmado") return true;
  if (availability === "consultar") return opts.includeConsultar;
  return opts.includeAlternativas;
}

function popcount(mask: number): number {
  let count = 0;
  let value = mask;
  while (value !== 0) {
    value &= value - 1;
    count += 1;
  }
  return count;
}

function countBitsUpTo(limit: number): Uint8Array {
  const bits = new Uint8Array(limit);
  for (let mask = 1; mask < limit; mask += 1)
    bits[mask] = bits[mask >> 1] + (mask & 1);
  return bits;
}

function buildCandidates(
  want: string[],
  stores: Store[],
  opts: SolutionOpts,
): Candidate[] {
  const index = new Map<string, number>();
  for (let position = 0; position < want.length; position += 1) {
    index.set(want[position], position);
  }

  const candidates: Candidate[] = [];
  for (const store of stores) {
    const items = new Map<
      string,
      { availability: Availability; substituteLabel?: string }
    >();
    let mask = 0;
    for (const offer of store.offers) {
      const position = index.get(offer.perfumeId);
      if (position === undefined) continue;
      if ((mask & (1 << position)) !== 0) continue;
      if (!isEligible(offer.availability, opts)) continue;
      items.set(offer.perfumeId, {
        availability: offer.availability,
        substituteLabel: offer.substitute?.label,
      });
      mask |= 1 << position;
    }
    if (mask !== 0) candidates.push({ store, mask, items });
  }
  return candidates;
}

function coverageOf(set: Candidate[]): number {
  let mask = 0;
  for (const candidate of set) mask |= candidate.mask;
  return mask;
}

function idsKey(set: Candidate[]): string {
  return set
    .map((candidate) => candidate.store.id)
    .sort((a, b) => a.localeCompare(b))
    .join(",");
}

function confidenceOf(
  set: Candidate[],
  want: string[],
): "alta" | "media" | "baja" {
  const seen = new Map<string, Availability>();
  for (const candidate of set) {
    for (const [perfumeId, item] of candidate.items) {
      const previous = seen.get(perfumeId);
      if (
        !previous ||
        AVAILABILITY_RANK[item.availability] > AVAILABILITY_RANK[previous]
      ) {
        seen.set(perfumeId, item.availability);
      }
    }
  }
  const values = want
    .filter((id) => seen.has(id))
    .map((id) => seen.get(id) as Availability);
  if (values.length === 0) return "baja";
  if (values.every((value) => value === "confirmado")) return "alta";
  if (values.some((value) => value === "alternativa")) return "baja";
  return "media";
}

function planeDistanceKm(
  a: { lat: number; lon: number },
  b: { lat: number; lon: number },
): number {
  const midLat = (a.lat + b.lat) / 2;
  const kmPerDegLat = 111.32;
  const kmPerDegLon = 111.32 * Math.cos((midLat * Math.PI) / 180);
  const dy = (a.lat - b.lat) * kmPerDegLat;
  const dx = (a.lon - b.lon) * kmPerDegLon;
  return Math.sqrt(dx * dx + dy * dy);
}

function cheapTourKm(
  origin: { lat: number; lon: number },
  stores: Store[],
): number {
  const remaining = stores.slice();
  let current: { lat: number; lon: number } = origin;
  let total = 0;
  while (remaining.length > 0) {
    let bestIndex = 0;
    let bestDistance = Number.POSITIVE_INFINITY;
    for (let i = 0; i < remaining.length; i += 1) {
      const distance = planeDistanceKm(current, remaining[i]);
      if (distance < bestDistance) {
        bestDistance = distance;
        bestIndex = i;
      }
    }
    total += bestDistance;
    current = remaining[bestIndex];
    remaining.splice(bestIndex, 1);
  }
  return total;
}

function betterSet(
  candidate: Candidate[],
  current: Candidate[],
  origin: { lat: number; lon: number },
  want: string[],
): boolean {
  if (candidate.length !== current.length)
    return candidate.length < current.length;
  const first = CONFIDENCE_RANK[confidenceOf(candidate, want)];
  const second = CONFIDENCE_RANK[confidenceOf(current, want)];
  if (first !== second) return first > second;
  const distFirst = cheapTourKm(
    origin,
    candidate.map((entry) => entry.store),
  );
  const distSecond = cheapTourKm(
    origin,
    current.map((entry) => entry.store),
  );
  if (Math.abs(distFirst - distSecond) > 1e-6) return distFirst < distSecond;
  return idsKey(candidate).localeCompare(idsKey(current)) < 0;
}

function improveSet(
  initial: Candidate[],
  pool: Candidate[],
  origin: { lat: number; lon: number },
  want: string[],
): Candidate[] {
  let best = initial.slice();
  const baseline = popcount(coverageOf(best));
  let improved = true;
  let guard = 0;
  while (improved && guard < 12) {
    improved = false;
    guard += 1;
    for (let i = 0; i < best.length; i += 1) {
      for (const swap of pool) {
        if (best.some((entry) => entry.store.id === swap.store.id)) continue;
        const trial = best.slice();
        trial[i] = swap;
        if (popcount(coverageOf(trial)) !== baseline) continue;
        if (!betterSet(trial, best, origin, want)) continue;
        best = trial;
        improved = true;
      }
    }
  }
  return best;
}

function greedySequence(
  candidates: Candidate[],
  origin: { lat: number; lon: number },
  limit: number,
): Candidate[] {
  const pickedIdx: number[] = [];
  const prevMask: number[] = [];
  const byMask = new Map<number, number>([[0, -1]]);
  let mask = 0;
  while (pickedIdx.length < limit) {
    let bestIndex = -1;
    let bestGain = 0;
    let bestDistance = Number.POSITIVE_INFINITY;
    for (let i = 0; i < candidates.length; i += 1) {
      if (pickedIdx.includes(i)) continue;
      const gain = popcount(candidates[i].mask & ~mask);
      if (gain === 0) continue;
      const distance = cheapTourKm(
        origin,
        [...pickedIdx.map((index) => candidates[index]), candidates[i]].map(
          (entry) => entry.store,
        ),
      );
      const better =
        gain > bestGain ||
        (gain === bestGain && distance < bestDistance - 1e-9) ||
        (gain === bestGain &&
          Math.abs(distance - bestDistance) <= 1e-9 &&
          bestIndex >= 0 &&
          candidates[i].store.id < candidates[bestIndex].store.id);
      if (better) {
        bestGain = gain;
        bestDistance = distance;
        bestIndex = i;
      }
    }
    if (bestIndex < 0) break;
    prevMask.push(mask);
    pickedIdx.push(bestIndex);
    mask |= candidates[bestIndex].mask;
    byMask.set(mask, pickedIdx.length - 1);
  }

  const chosen: Candidate[] = [];
  let cursor = pickedIdx.length - 1;
  while (cursor >= 0) {
    chosen.push(candidates[pickedIdx[cursor]]);
    const before = prevMask[cursor];
    cursor = byMask.get(before) ?? -1;
  }
  return chosen.reverse();
}

// El greedy puede dejar paradas redundantes; se quitan sin perder cobertura.
function pruneCoverSet(set: Candidate[], target: number): Candidate[] {
  let best = set.slice();
  let pruned = true;
  while (pruned && best.length > 1) {
    pruned = false;
    for (let i = best.length - 1; i >= 0; i -= 1) {
      if (best.length <= 1) break;
      const trial = best.filter((_, position) => position !== i);
      if ((coverageOf(trial) & target) !== target) continue;
      best = trial;
      pruned = true;
    }
  }
  return best;
}

// Si existe una combinacion con menos paradas, manda la de menos paradas.
function tightenCover(
  chosen: Candidate[],
  pool: Candidate[],
  target: number,
  origin: { lat: number; lon: number },
  want: string[],
): Candidate[] {
  let best = chosen;
  for (const candidate of pool) {
    if (best.length <= 1) break;
    if ((candidate.mask & target) !== target) continue;
    if (betterSet([candidate], best, origin, want)) best = [candidate];
  }
  for (let i = 0; i < pool.length && best.length > 2; i += 1) {
    for (let j = i + 1; j < pool.length; j += 1) {
      if ((pool[i].mask | pool[j].mask) !== target) continue;
      const pair = [pool[i], pool[j]];
      if (betterSet(pair, best, origin, want)) best = pair;
    }
  }
  return best;
}

function maskDp(
  candidates: Candidate[],
  wantCount: number,
): { dp: Uint32Array; parent: Int32Array } {
  const size = 1 << wantCount;
  const dp = new Uint32Array(size).fill(UNREACHABLE);
  const parent = new Int32Array(size).fill(-1);
  dp[0] = 0;
  for (let mask = 0; mask < size; mask += 1) {
    const current = dp[mask];
    if (current === UNREACHABLE) continue;
    for (let index = 0; index < candidates.length; index += 1) {
      const next = mask | candidates[index].mask;
      if (next === mask) continue;
      if (dp[next] > current + 1) {
        dp[next] = current + 1;
        parent[next] = index;
      }
    }
  }
  return { dp, parent };
}

function reconstruct(
  candidates: Candidate[],
  parent: Int32Array,
  target: number,
): Candidate[] | null {
  const chosen: Candidate[] = [];
  let cursor = target;
  while (cursor !== 0) {
    const index = parent[cursor];
    if (index < 0) return null;
    chosen.push(candidates[index]);
    cursor &= ~candidates[index].mask;
  }
  return chosen.reverse();
}

function bestMaskWithin(
  dp: Uint32Array,
  bits: Uint8Array,
  maxStops: number,
): number {
  let bestMask = 0;
  let bestCovered = 0;
  for (let mask = 0; mask < dp.length; mask += 1) {
    if (dp[mask] === UNREACHABLE || dp[mask] > maxStops) continue;
    const covered = bits[mask];
    if (covered > bestCovered) {
      bestCovered = covered;
      bestMask = mask;
    }
  }
  return bestMask;
}

function buildStops(
  ordered: Store[],
  want: string[],
  byStore: Map<string, Candidate>,
): PlannedStop[] {
  return ordered.map((store, position) => {
    const candidate = byStore.get(store.id);
    const items: PlannedStopItem[] = [];
    if (candidate) {
      for (const perfumeId of want) {
        const item = candidate.items.get(perfumeId);
        if (!item) continue;
        const offer = store.offers.find(
          (entry) => entry.perfumeId === perfumeId,
        );
        if (!offer) continue;
        const buckets = getOfferPricesByBucket(offer);
        items.push({
          perfumeId,
          availability: item.availability,
          substituteLabel: item.substituteLabel,
          best50: buckets.best50,
          best100: buckets.best100,
          otherPrices: buckets.otherPrices,
        });
      }
    }
    return { store, order: position + 1, items };
  });
}

function emptySolution(
  want: string[],
  exact: boolean,
  elapsedMs: number,
): SetCoverSolution {
  return {
    exact,
    stops: [],
    covered: [],
    uncoverable: want.slice(),
    confidence: "baja",
    pathKm: 0,
    etaMin: 0,
    pareto: [{ stops: 0, covered: 0, total: want.length }],
    elapsedMs,
  };
}

export function solveMinStopsSetCover(input: SolutionInput): SetCoverSolution {
  const startedAt = performance.now();
  const elapsed = () => Math.round((performance.now() - startedAt) * 100) / 100;
  const { want, stores, origin, opts } = input;

  if (want.length === 0) return emptySolution(want, true, elapsed());

  const candidates = buildCandidates(want, stores, opts);
  if (candidates.length === 0) return emptySolution(want, true, elapsed());

  const byStore = new Map<string, Candidate>(
    candidates.map((entry) => [entry.store.id, entry]),
  );
  const target = coverageOf(candidates);
  const uncoverable = want.filter(
    (_, position) => (target & (1 << position)) === 0,
  );
  const maxStops = opts.maxStops ?? null;
  const exact =
    candidates.length <= EXACT_CANDIDATE_LIMIT &&
    want.length <= EXACT_WANT_LIMIT;

  let chosen: Candidate[];
  const pareto: Array<{ stops: number; covered: number; total: number }> = [];
  let confirmadoStops = 0;

  if (exact) {
    const full = 1 << want.length;
    const { dp, parent } = maskDp(candidates, want.length);
    const bits = countBitsUpTo(full);
    const targetMask =
      maxStops === null
        ? target
        : bestMaskWithin(dp, bits, Math.max(0, maxStops));

    chosen = improveSet(
      reconstruct(candidates, parent, targetMask) ??
        greedySequence(candidates, origin, candidates.length),
      candidates,
      origin,
      want,
    );

    const frontierLimit = Math.min(candidates.length, PARETO_LIMIT);
    const frontier = new Uint16Array(frontierLimit + 1);
    for (let mask = 0; mask < full; mask += 1) {
      const cost = dp[mask];
      if (cost === UNREACHABLE) continue;
      const step = Math.min(cost, frontierLimit);
      if (bits[mask] > frontier[step]) frontier[step] = bits[mask];
    }
    let previous = -1;
    for (let k = 1; k <= frontierLimit; k += 1) {
      if (frontier[k] < frontier[k - 1]) frontier[k] = frontier[k - 1];
      if (frontier[k] > previous) {
        pareto.push({ stops: k, covered: frontier[k], total: want.length });
        previous = frontier[k];
      }
    }

    const confirmado = maskDp(
      buildCandidates(want, stores, {
        ...opts,
        includeConsultar: false,
        includeAlternativas: false,
      }),
      want.length,
    );
    if (confirmado.dp[target] !== UNREACHABLE)
      confirmadoStops = confirmado.dp[target];
  } else {
    const limit = maxStops ?? candidates.length;
    const greedy = greedySequence(candidates, origin, limit);
    const pruned = pruneCoverSet(greedy, target);
    chosen = improveSet(
      tightenCover(pruned, candidates, target, origin, want),
      candidates,
      origin,
      want,
    );

    const frontier = greedySequence(
      candidates,
      origin,
      Math.min(candidates.length, PARETO_LIMIT),
    );
    const prefix: Candidate[] = [];
    let previous = -1;
    for (const candidate of frontier) {
      prefix.push(candidate);
      const covered = popcount(coverageOf(prefix));
      if (covered > previous) {
        pareto.push({ stops: prefix.length, covered, total: want.length });
        previous = covered;
      }
    }
  }

  if (maxStops !== null && chosen.length > maxStops)
    chosen = chosen.slice(0, Math.max(0, maxStops));

  const coveredMask = coverageOf(chosen);
  const covered = want.filter(
    (_, position) => (coveredMask & (1 << position)) !== 0,
  );
  const confidence = confidenceOf(chosen, want);
  const route = orderStopsExact(
    origin,
    chosen.map((entry) => entry.store),
    opts.detourFactor,
    opts.returnToOrigin,
  );

  const solution: SetCoverSolution = {
    exact,
    stops: buildStops(route.ordered, want, byStore),
    covered,
    uncoverable,
    confidence,
    pathKm: Math.round(route.pathKm * 100) / 100,
    etaMin:
      Math.round((route.pathKm / Math.max(1, opts.speedKmh)) * 60) +
      chosen.length * DWELL_MIN_PER_STOP,
    pareto,
    elapsedMs: elapsed(),
  };

  if (
    confirmadoStops > 0 &&
    confidence !== "alta" &&
    confirmadoStops <= chosen.length + UPGRADE_SLACK
  ) {
    solution.upgrade = {
      stops: confirmadoStops,
      note: `Con ${confirmadoStops} parada${confirmadoStops === 1 ? "" : "s"} todo queda confirmado.`,
    };
  }

  return solution;
}
