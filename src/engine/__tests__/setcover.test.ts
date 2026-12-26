import { describe, expect, test } from "bun:test";
import type { Availability, Store } from "../../data/types";
import { solveMinStopsSetCover } from "../setcover";

const ORIGIN = { lat: -12.068118, lon: -77.041894 };

const BASE_OPTS = {
  includeConsultar: true,
  includeAlternativas: true,
  maxStops: null,
  detourFactor: 1.35,
  speedKmh: 22,
  returnToOrigin: true,
};

function makeStore(
  id: string,
  offers: Array<{ perfumeId: string; availability?: Availability }>,
  lat = -12.1,
  lon = -77.05,
): Store {
  return {
    id,
    name: `Tienda ${id}`,
    shortName: id,
    category: "hub",
    zoneId: "centro",
    district: "Lima",
    address: "Av. Demo 100, Lima",
    lat,
    lon,
    offers: offers.map((offer) => ({
      perfumeId: offer.perfumeId,
      availability: offer.availability ?? "confirmado",
      tester: false,
      prices: [],
    })),
  };
}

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

function coverageMasks(
  stores: Store[],
  want: string[],
  includeConsultar: boolean,
  includeAlternativas: boolean,
): number[] {
  const masks: number[] = [];
  for (const store of stores) {
    let mask = 0;
    for (const offer of store.offers) {
      const position = want.indexOf(offer.perfumeId);
      if (position < 0) continue;
      const eligible =
        offer.availability === "confirmado" ||
        (offer.availability === "consultar" && includeConsultar) ||
        (offer.availability === "alternativa" && includeAlternativas);
      if (eligible) mask |= 1 << position;
    }
    if (mask !== 0) masks.push(mask);
  }
  return masks;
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

function bruteForce(
  stores: Store[],
  want: string[],
  includeConsultar: boolean,
  includeAlternativas: boolean,
): { minStops: number | null; maxCoverage: number } {
  const masks = coverageMasks(
    stores,
    want,
    includeConsultar,
    includeAlternativas,
  );
  const target = masks.reduce((acc, mask) => acc | mask, 0);
  let minStops: number | null = null;
  for (let subset = 1; subset < 1 << masks.length; subset += 1) {
    let cover = 0;
    let count = 0;
    for (let index = 0; index < masks.length; index += 1) {
      if ((subset & (1 << index)) === 0) continue;
      cover |= masks[index];
      count += 1;
    }
    if (cover === target && (minStops === null || count < minStops))
      minStops = count;
  }
  return { minStops, maxCoverage: popcount(target) };
}

describe("set cover minimo de paradas", () => {
  test("200 instancias aleatorias coinciden con fuerza bruta", () => {
    const pool = ["p1", "p2", "p3", "p4", "p5", "p6"];
    for (let seed = 1; seed <= 200; seed += 1) {
      const rng = mulberry32(seed);
      const storeCount = 2 + Math.floor(rng() * 7);
      const wantCount = 1 + Math.floor(rng() * 5);
      const want = pool.slice(0, wantCount);
      const availability: Availability[] = [
        "confirmado",
        "consultar",
        "alternativa",
      ];
      const stores: Store[] = Array.from({ length: storeCount }, (_, index) => {
        const size = 1 + Math.floor(rng() * 3);
        const picks = new Set<string>();
        for (let k = 0; k < size; k += 1)
          picks.add(want[Math.floor(rng() * want.length)]);
        return makeStore(
          `s${index}`,
          [...picks].map((perfumeId) => ({
            perfumeId,
            availability: availability[Math.floor(rng() * availability.length)],
          })),
          -12.1 + rng() * 0.1,
          -77.05 + rng() * 0.1,
        );
      });

      const includeConsultar = seed % 2 === 0;
      const includeAlternativas = seed % 3 === 0;
      const expected = bruteForce(
        stores,
        want,
        includeConsultar,
        includeAlternativas,
      );
      const solution = solveMinStopsSetCover({
        want,
        stores,
        origin: ORIGIN,
        opts: { ...BASE_OPTS, includeConsultar, includeAlternativas },
      });

      expect(solution.exact).toBe(true);
      if (expected.minStops === null) {
        expect(solution.stops.length).toBe(0);
        continue;
      }
      expect(solution.stops.length).toBe(expected.minStops);
      expect(solution.covered.length).toBe(expected.maxCoverage);
      expect(solution.pathKm).toBeGreaterThanOrEqual(0);
      for (let index = 0; index < solution.stops.length; index += 1) {
        expect(solution.stops[index].order).toBe(index + 1);
        expect(solution.stops[index].items.length).toBeGreaterThan(0);
      }
    }
  });

  test("lista vacia devuelve una solucion vacia", () => {
    const solution = solveMinStopsSetCover({
      want: [],
      stores: [],
      origin: ORIGIN,
      opts: BASE_OPTS,
    });
    expect(solution.stops).toEqual([]);
    expect(solution.covered).toEqual([]);
    expect(solution.pathKm).toBe(0);
    expect(solution.etaMin).toBe(0);
    expect(solution.pareto.length).toBe(1);
  });

  test("sin tiendas todo queda sin cubrir", () => {
    const solution = solveMinStopsSetCover({
      want: ["p1", "p2"],
      stores: [],
      origin: ORIGIN,
      opts: BASE_OPTS,
    });
    expect(solution.stops).toEqual([]);
    expect(solution.uncoverable).toEqual(["p1", "p2"]);
    expect(solution.confidence).toBe("baja");
  });

  test("las alternativas se pueden excluir", () => {
    const stores = [
      makeStore("a", [{ perfumeId: "p1" }]),
      makeStore(
        "b",
        [{ perfumeId: "p2", availability: "alternativa" }],
        -12.15,
        -77.02,
      ),
    ];
    const off = solveMinStopsSetCover({
      want: ["p1", "p2"],
      stores,
      origin: ORIGIN,
      opts: { ...BASE_OPTS, includeAlternativas: false },
    });
    expect(off.uncoverable).toEqual(["p2"]);
    expect(off.covered).toEqual(["p1"]);

    const on = solveMinStopsSetCover({
      want: ["p1", "p2"],
      stores,
      origin: ORIGIN,
      opts: { ...BASE_OPTS, includeAlternativas: true },
    });
    expect(on.uncoverable).toEqual([]);
    expect(on.covered).toEqual(["p1", "p2"]);
    expect(on.stops.length).toBe(2);
    expect(on.confidence).toBe("baja");
    expect(on.stops[1].items[0].substituteLabel).toBeUndefined();
  });

  test("maxStops limita la cantidad de paradas", () => {
    const stores = ["p1", "p2", "p3", "p4"].map((perfumeId, index) =>
      makeStore(
        `s${index}`,
        [{ perfumeId }],
        -12.1 - index * 0.01,
        -77.05 + index * 0.01,
      ),
    );
    const solution = solveMinStopsSetCover({
      want: ["p1", "p2", "p3", "p4"],
      stores,
      origin: ORIGIN,
      opts: { ...BASE_OPTS, maxStops: 1 },
    });
    expect(solution.stops.length).toBe(1);
    expect(solution.covered.length).toBe(1);
    expect(solution.covered).toEqual([solution.stops[0].items[0].perfumeId]);
  });

  test("mas de 20 candidatas cae al modo heurístico", () => {
    const want = ["p1", "p2", "p3", "p4", "p5", "p6"];
    const stores = Array.from({ length: 21 }, (_, index) =>
      makeStore(
        `s${index}`,
        [
          { perfumeId: want[index % want.length] },
          { perfumeId: want[(index + 1) % want.length] },
        ],
        -12.1 - index * 0.004,
        -77.05 + index * 0.004,
      ),
    );
    const solution = solveMinStopsSetCover({
      want,
      stores,
      origin: ORIGIN,
      opts: BASE_OPTS,
    });
    expect(solution.exact).toBe(false);
    expect(solution.covered.length).toBe(want.length);
    expect(solution.stops.length).toBeGreaterThan(1);
  });

  test("propone una parada extra para dejar todo confirmado", () => {
    const stores = [
      makeStore("a", [
        { perfumeId: "p1" },
        { perfumeId: "p2", availability: "consultar" },
      ]),
      makeStore("b", [{ perfumeId: "p2" }], -12.2, -77.0),
    ];
    const solution = solveMinStopsSetCover({
      want: ["p1", "p2"],
      stores,
      origin: ORIGIN,
      opts: { ...BASE_OPTS, includeConsultar: true },
    });
    expect(solution.stops.length).toBe(1);
    expect(solution.confidence).toBe("media");
    expect(solution.upgrade?.stops).toBe(2);
  });

  test("la frontera pareto es creciente y acotada", () => {
    const stores = Array.from({ length: 6 }, (_, index) =>
      makeStore(
        `s${index}`,
        [{ perfumeId: `p${index + 1}` }],
        -12.1 - index * 0.01,
        -77.05 + index * 0.01,
      ),
    );
    const solution = solveMinStopsSetCover({
      want: ["p1", "p2", "p3", "p4", "p5", "p6"],
      stores,
      origin: ORIGIN,
      opts: BASE_OPTS,
    });
    expect(solution.pareto.length).toBeGreaterThan(0);
    expect(solution.pareto.length).toBeLessThanOrEqual(6);
    let previous = 0;
    for (const point of solution.pareto) {
      expect(point.covered).toBeGreaterThan(previous);
      expect(point.total).toBe(6);
      previous = point.covered;
    }
  });

  test("la frontera pareto no se recorta con maxStops", () => {
    const stores = ["p1", "p2", "p3", "p4"].map((perfumeId, index) =>
      makeStore(
        `s${index}`,
        [{ perfumeId }],
        -12.1 - index * 0.01,
        -77.05 + index * 0.01,
      ),
    );
    const solution = solveMinStopsSetCover({
      want: ["p1", "p2", "p3", "p4"],
      stores,
      origin: ORIGIN,
      opts: { ...BASE_OPTS, maxStops: 1 },
    });
    expect(solution.stops.length).toBe(1);
    expect(solution.pareto.some((point) => point.stops === 2)).toBe(true);
    expect(solution.pareto.some((point) => point.stops === 4)).toBe(true);
  });

  test("la heuristica no devuelve tres paradas cuando bastan dos", () => {
    const want = ["p1", "p2", "p3", "p4", "p5"];
    const stores: Store[] = [
      makeStore(
        "greedy",
        [{ perfumeId: "p2" }, { perfumeId: "p3" }, { perfumeId: "p5" }],
        -12.09,
        -77.04,
      ),
      makeStore(
        "uno-dos",
        [{ perfumeId: "p1" }, { perfumeId: "p2" }],
        -12.2,
        -77.1,
      ),
      makeStore(
        "tres-cuatro-cinco",
        [{ perfumeId: "p3" }, { perfumeId: "p4" }, { perfumeId: "p5" }],
        -12.2,
        -77.0,
      ),
    ];
    for (let index = 0; index < 18; index += 1) {
      stores.push(
        makeStore(
          `relleno${index}`,
          [{ perfumeId: want[index % want.length] }],
          -12.15 - index * 0.002,
          -77.05 + index * 0.002,
        ),
      );
    }

    const solution = solveMinStopsSetCover({
      want,
      stores,
      origin: ORIGIN,
      opts: BASE_OPTS,
    });
    expect(solution.exact).toBe(false);
    expect(solution.stops.length).toBe(2);
    expect(solution.covered.length).toBe(want.length);
  });
});
