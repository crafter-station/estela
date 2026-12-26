import { ACCORD_LABELS } from "../copy/es";
import type {
  Accord,
  AffinityBucket,
  AffinityProfile,
  AffinityResult,
  Perfume,
} from "../data/types";
import { computeSweetSpotEllipse } from "./ellipse";
import { mahalanobis2 } from "./geometry";

const MIN_FAVORITES = 3;
const WEIGHT_SPECTRUM = 0.45;
const WEIGHT_NEIGHBOR = 0.2;
const WEIGHT_JACCARD = 0.35;
const CORE_RATIO = 0.5;

const BUCKET_THRESHOLDS: Array<{ min: number; bucket: AffinityBucket }> = [
  { min: 0.72, bucket: "muy-alta" },
  { min: 0.55, bucket: "alta" },
  { min: 0.38, bucket: "media" },
];

function bucketFor(score: number): AffinityBucket {
  for (const step of BUCKET_THRESHOLDS) {
    if (score >= step.min) return step.bucket;
  }
  return "baja";
}

function quadrantLabel(character: number, intensity: number): string {
  const side = character >= 0 ? "luminoso" : "profundo";
  const weight = intensity >= 0 ? "intenso" : "ligero";
  return `${side} ${weight}`;
}

function coreAccords(
  centroid: Partial<Record<Accord, number>>,
): Partial<Record<Accord, number>> {
  const values = Object.values(centroid).filter(
    (value): value is number => typeof value === "number",
  );
  if (values.length === 0) return {};
  const floor = Math.max(...values) * CORE_RATIO;
  const core: Partial<Record<Accord, number>> = {};
  for (const [key, value] of Object.entries(centroid)) {
    if (typeof value === "number" && value >= floor)
      core[key as Accord] = value;
  }
  return core;
}

export function computeProfile(favs: Perfume[]): AffinityProfile | null {
  if (favs.length < MIN_FAVORITES) return null;
  const ellipse = computeSweetSpotEllipse(favs);
  const favPoints = favs.map((perfume) => ({
    character: perfume.spectrum.character,
    intensity: perfume.spectrum.intensity,
  }));

  const totals: Partial<Record<Accord, number>> = {};
  for (const perfume of favs) {
    for (const [key, value] of Object.entries(perfume.accords)) {
      if (typeof value !== "number") continue;
      const accord = key as Accord;
      totals[accord] = (totals[accord] ?? 0) + value / favs.length;
    }
  }
  const peak = Math.max(
    0,
    ...Object.values(totals).filter((v): v is number => typeof v === "number"),
  );
  const accordCentroid: Partial<Record<Accord, number>> = {};
  if (peak > 0) {
    for (const [key, value] of Object.entries(totals)) {
      if (typeof value !== "number") continue;
      accordCentroid[key as Accord] = value / peak;
    }
  }

  return { ellipse, favPoints, accordCentroid };
}

export function computeAffinity(
  candidate: Perfume,
  profile: AffinityProfile,
): AffinityResult {
  const { ellipse, accordCentroid } = profile;
  const dx = candidate.spectrum.character - ellipse.cx;
  const dy = candidate.spectrum.intensity - ellipse.cy;
  const d2 = Math.max(0, mahalanobis2(dx, dy, ellipse.SigmaInv));
  const radius = Math.sqrt(d2) / ellipse.k;
  const spectrumScore = Math.exp(-0.5 * radius * radius);

  const union = new Set<string>([
    ...Object.keys(accordCentroid),
    ...Object.keys(candidate.accords),
  ]);
  let dot = 0;
  let normCentroid = 0;
  let normCandidate = 0;
  for (const key of union) {
    const a = accordCentroid[key as Accord] ?? 0;
    const b = candidate.accords[key as Accord] ?? 0;
    dot += a * b;
    normCentroid += a * a;
    normCandidate += b * b;
  }
  const neighborScore =
    normCentroid > 0 && normCandidate > 0
      ? Math.min(1, dot / (Math.sqrt(normCentroid) * Math.sqrt(normCandidate)))
      : 0;

  const core = coreAccords(accordCentroid);
  const coreTotal = Object.values(core).reduce<number>(
    (sum, value) => sum + (value ?? 0),
    0,
  );
  let coreShared = 0;
  for (const [key, value] of Object.entries(core)) {
    coreShared += Math.min(value ?? 0, candidate.accords[key as Accord] ?? 0);
  }
  const jaccardScore = coreTotal > 0 ? Math.min(1, coreShared / coreTotal) : 0;

  const score =
    WEIGHT_SPECTRUM * spectrumScore +
    WEIGHT_NEIGHBOR * neighborScore +
    WEIGHT_JACCARD * jaccardScore;

  const shared = Object.keys(accordCentroid)
    .map((key) => {
      const accord = key as Accord;
      const mine = candidate.accords[accord] ?? 0;
      const theirs = accordCentroid[accord] ?? 0;
      return { accord, weight: Math.min(mine, theirs) * theirs };
    })
    .filter((entry) => entry.weight > 0)
    .sort((a, b) => b.weight - a.weight || a.accord.localeCompare(b.accord))
    .slice(0, 2)
    .map((entry) => ACCORD_LABELS[entry.accord]);

  const reasons: string[] = [];
  if (shared.length > 0) reasons.push(`Comparte ${shared.join(" y ")}`);
  reasons.push(
    `Cuadrante ${quadrantLabel(candidate.spectrum.character, candidate.spectrum.intensity)}`,
  );

  return { perfume: candidate, score, bucket: bucketFor(score), reasons };
}

export function rankCandidates(
  catalog: Perfume[],
  favoriteIds: string[],
): { profile: AffinityProfile | null; ranked: AffinityResult[] } {
  const favorites = favoriteIds
    .map((id) => catalog.find((perfume) => perfume.id === id))
    .filter((perfume): perfume is Perfume => Boolean(perfume));
  const profile = computeProfile(favorites);
  if (!profile) return { profile: null, ranked: [] };

  const favoriteSet = new Set(favorites.map((perfume) => perfume.id));
  const ranked = catalog
    .filter((perfume) => !favoriteSet.has(perfume.id))
    .map((perfume) => computeAffinity(perfume, profile))
    .sort(
      (a, b) => b.score - a.score || a.perfume.id.localeCompare(b.perfume.id),
    );

  return { profile, ranked };
}
