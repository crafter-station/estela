import { describe, expect, test } from "bun:test";
import { CATALOG } from "../../data/catalog";
import { DEFAULT_PRESET_ID, PRESETS } from "../../data/presets";
import type { Perfume } from "../../data/types";
import { computeAffinity, computeProfile, rankCandidates } from "../affinity";

const EXPECTED_RECOMMENDATION_ORDER = [
  "delina",
  "oriana",
  "la-nuit-tresor",
  "jimmy-choo",
  "prada-paradoxe",
  "dahab",
  "creed-aventus",
  "diptyque-philosykos",
  "chance-tendre",
  "coco-mademoiselle",
  "baccarat-rouge-540",
  "elie-saab",
  "ysl-libre-intense",
  "mon-guerlain",
  "acqua-di-gio-parfum",
  "byredo-gypsy-water",
  "poison-girl",
  "good-girl",
  "nishane-ani",
  "santal-33",
  "ysl-black-opium",
  "bleu-de-chanel-edp",
  "wood-sage-sea-salt",
  "light-blue",
  "by-the-fireplace",
  "tom-ford-oud-wood",
  "dior-sauvage-edp",
];

const SWEET_ACCORDS = [
  "vainilla",
  "gourmand",
  "frutal",
  "frutos-rojos",
  "ciruela",
  "almendra",
] as const;

function perfumes(ids: string[]): Perfume[] {
  return ids.map((id) => {
    const found = CATALOG.find((perfume) => perfume.id === id);
    if (!found) throw new Error(`perfume inexistente ${id}`);
    return found;
  });
}

function ranks(values: number[]): number[] {
  const order = values
    .map((value, index) => ({ value, index }))
    .sort((a, b) => b.value - a.value || a.index - b.index);
  const result = new Array<number>(values.length).fill(0);
  order.forEach((entry, position) => {
    result[entry.index] = position + 1;
  });
  return result;
}

function spearman(first: number[], second: number[]): number {
  const a = ranks(first);
  const b = ranks(second);
  const n = a.length;
  let sum = 0;
  for (let index = 0; index < n; index += 1) sum += (a[index] - b[index]) ** 2;
  return 1 - (6 * sum) / (n * (n * n - 1));
}

const preset = PRESETS.find((entry) => entry.id === DEFAULT_PRESET_ID);
const favorites = preset?.favoriteIds ?? [];

describe("perfil de afinidad", () => {
  test("devuelve null con menos de tres favoritos", () => {
    expect(computeProfile([])).toBeNull();
    expect(computeProfile(perfumes(["perfect"]))).toBeNull();
    expect(computeProfile(perfumes(["perfect", "la-bomba"]))).toBeNull();
  });

  test("construye el perfil con tres o mas favoritos", () => {
    const profile = computeProfile(perfumes(favorites));
    expect(profile).not.toBeNull();
    expect(profile?.favPoints.length).toBe(favorites.length);
    const peak = Math.max(
      ...Object.values(profile?.accordCentroid ?? {}).map(
        (value) => value ?? 0,
      ),
    );
    expect(peak).toBeCloseTo(1, 10);
  });
});

describe("calibracion de afinidad", () => {
  test("ordena el catalogo segun el preset por defecto (Spearman >= 0.7)", () => {
    const { profile, ranked } = rankCandidates(CATALOG, favorites);
    expect(profile).not.toBeNull();
    expect(ranked.length).toBe(CATALOG.length - favorites.length);

    const byId = new Map(
      ranked.map((entry) => [entry.perfume.id, entry.score]),
    );
    const scores = EXPECTED_RECOMMENDATION_ORDER.map((id) => {
      const score = byId.get(id);
      if (score === undefined) throw new Error(`falta el candidato ${id}`);
      return score;
    });
    const expected = EXPECTED_RECOMMENDATION_ORDER.map(
      (_, index) => EXPECTED_RECOMMENDATION_ORDER.length - index,
    );
    expect(spearman(scores, expected)).toBeGreaterThanOrEqual(0.7);
  });

  test("el top 4 son dulces o frutales y no incluye creed-aventus", () => {
    const { ranked } = rankCandidates(CATALOG, favorites);
    const top = ranked.slice(0, 4);
    const ids = top.map((entry) => entry.perfume.id);
    expect(ids).toContain("la-nuit-tresor");
    expect(ids).toContain("delina");
    expect(ids).not.toContain("creed-aventus");
    for (const entry of top) {
      const sweet = SWEET_ACCORDS.filter(
        (accord) => (entry.perfume.accords[accord] ?? 0) >= 0.6,
      );
      expect(sweet.length).toBeGreaterThan(0);
    }
  });

  test("respeta el orden, los buckets y los motivos", () => {
    const { ranked } = rankCandidates(CATALOG, favorites);
    for (let index = 1; index < ranked.length; index += 1) {
      expect(ranked[index - 1].score).toBeGreaterThanOrEqual(
        ranked[index].score,
      );
    }
    const top = ranked.slice(0, 3).map((entry) => entry.perfume.id);
    expect(top).toContain("oriana");
    expect(top).toContain("delina");
    expect(ranked[0].bucket === "muy-alta" || ranked[0].bucket === "alta").toBe(
      true,
    );
    for (const entry of ranked) {
      expect(entry.score).toBeGreaterThanOrEqual(0);
      expect(entry.score).toBeLessThanOrEqual(1);
      expect(entry.reasons.length).toBeGreaterThan(0);
      expect(entry.reasons[0].startsWith("Comparte")).toBe(true);
    }
    const lightBlue = ranked.find((entry) => entry.perfume.id === "light-blue");
    expect(lightBlue?.bucket).toBe("baja");
  });

  test("los buckets siguen los cortes 0.72 / 0.55 / 0.38", () => {
    const profile = computeProfile(perfumes(favorites));
    if (!profile) throw new Error("perfil nulo");
    for (const perfume of CATALOG) {
      const result = computeAffinity(perfume, profile);
      const expectedBucket =
        result.score >= 0.72
          ? "muy-alta"
          : result.score >= 0.55
            ? "alta"
            : result.score >= 0.38
              ? "media"
              : "baja";
      expect(result.bucket).toBe(expectedBucket as typeof result.bucket);
    }
  });

  test("excluye favoritos y es determinista", () => {
    const first = rankCandidates(CATALOG, favorites);
    const second = rankCandidates(CATALOG, favorites);
    const ids = first.ranked.map((entry) => entry.perfume.id);
    for (const id of favorites) expect(ids).not.toContain(id);
    expect(second.ranked.map((entry) => entry.perfume.id)).toEqual(ids);
  });

  test("sin perfil no hay recomendaciones", () => {
    const { profile, ranked } = rankCandidates(CATALOG, ["perfect"]);
    expect(profile).toBeNull();
    expect(ranked).toEqual([]);
  });
});
