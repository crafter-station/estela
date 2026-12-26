import type { Store } from "../src/data/types";
import { solveMinStopsSetCover } from "../src/engine/setcover";

const CATEGORIES: Store["category"][] = [
  "hub",
  "nicho",
  "diseñador",
  "boutique",
];

function mulberry32(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function buildFixture(
  storeCount: number,
  itemCount: number,
  seed: number,
): { stores: Store[]; want: string[] } {
  const rng = mulberry32(seed);
  const want = Array.from(
    { length: itemCount },
    (_, index) => `perfume-${index + 1}`,
  );
  const stores: Store[] = Array.from({ length: storeCount }, (_, index) => {
    const covered = new Set<string>();
    const take = 2 + Math.floor(rng() * 3);
    for (let k = 0; k < take; k += 1)
      covered.add(want[Math.floor(rng() * itemCount)]);
    return {
      id: `tienda-${index + 1}`,
      name: `Tienda de prueba ${index + 1}`,
      shortName: `Tienda ${index + 1}`,
      category: CATEGORIES[index % CATEGORIES.length],
      zoneId: "centro",
      district: "Lima",
      address: "Av. Demo 100, Lima",
      lat: -12.1 + rng() * 0.12,
      lon: -77.05 + rng() * 0.12,
      offers: Array.from(covered).map((perfumeId) => ({
        perfumeId,
        availability: "confirmado" as const,
        tester: false,
        prices: [],
      })),
    };
  });
  return { stores, want };
}

function percentile(sorted: number[], p: number): number {
  if (sorted.length === 0) return 0;
  const index = Math.min(
    sorted.length - 1,
    Math.max(0, Math.ceil((p / 100) * sorted.length) - 1),
  );
  return sorted[index];
}

const SCENARIOS = [
  { label: "n=13", storeCount: 13, itemCount: 8, budgetMs: 2, iterations: 300 },
  {
    label: "n=20",
    storeCount: 20,
    itemCount: 12,
    budgetMs: 30,
    iterations: 200,
  },
];

let failed = false;

for (const scenario of SCENARIOS) {
  const { stores, want } = buildFixture(
    scenario.storeCount,
    scenario.itemCount,
    20261226 + scenario.storeCount,
  );
  const origin = { lat: -12.068118, lon: -77.041894 };
  const opts = {
    includeConsultar: true,
    includeAlternativas: true,
    maxStops: null,
    detourFactor: 1.35,
    speedKmh: 22,
    returnToOrigin: true,
  };

  for (let warmup = 0; warmup < 20; warmup += 1) {
    solveMinStopsSetCover({ want, stores, origin, opts });
  }

  const samples: number[] = [];
  for (let run = 0; run < scenario.iterations; run += 1) {
    const started = performance.now();
    solveMinStopsSetCover({ want, stores, origin, opts });
    samples.push(performance.now() - started);
  }
  samples.sort((a, b) => a - b);

  const p50 = percentile(samples, 50);
  const p95 = percentile(samples, 95);
  const max = samples[samples.length - 1];
  const status = p95 <= scenario.budgetMs ? "ok" : "excede";
  if (p95 > scenario.budgetMs) failed = true;
  console.log(
    `${scenario.label}: p50 ${p50.toFixed(3)} ms · p95 ${p95.toFixed(3)} ms · max ${max.toFixed(3)} ms · presupuesto ${scenario.budgetMs} ms · ${status}`,
  );
}

if (failed) {
  console.error("\nbenchmarks del solver fuera de presupuesto");
  process.exit(1);
}

console.log("bench del solver ok");
