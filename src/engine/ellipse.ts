import type { Perfume, SweetSpotEllipse } from "../data/types";
import { eig2, mahalanobis2 } from "./geometry";

const SHRINKAGE = 3;
const SIGMA0 = 0.22;
const K0 = 1.794;
const K_MAX = 2.6;
const K_SLACK = 1.05;
const RX_MIN = 0.18;
const RX_MAX = 0.95;
const RY_MIN = 0.18;
const RY_FLOOR = 0.35;
const EPS = 1e-9;

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function computeSweetSpotEllipse(favs: Perfume[]): SweetSpotEllipse {
  const n = favs.length;
  let sumX = 0;
  let sumY = 0;
  for (const fav of favs) {
    sumX += fav.spectrum.character;
    sumY += fav.spectrum.intensity;
  }
  const cx = n > 0 ? sumX / n : 0;
  const cy = n > 0 ? sumY / n : 0;

  let sxx = 0;
  let syy = 0;
  let sxy = 0;
  for (const fav of favs) {
    const dx = fav.spectrum.character - cx;
    const dy = fav.spectrum.intensity - cy;
    sxx += dx * dx;
    syy += dy * dy;
    sxy += dx * dy;
  }
  if (n > 0) {
    sxx /= n;
    syy /= n;
    sxy /= n;
  }

  const lambdaS = SHRINKAGE / (n + SHRINKAGE);
  const prior = SIGMA0 * SIGMA0;
  const keep = 1 - lambdaS;
  const Sigma: [[number, number], [number, number]] = [
    [keep * sxx + lambdaS * prior, keep * sxy],
    [keep * sxy, keep * syy + lambdaS * prior],
  ];

  const det = Math.max(
    Sigma[0][0] * Sigma[1][1] - Sigma[0][1] * Sigma[1][0],
    EPS,
  );
  const SigmaInv: [[number, number], [number, number]] = [
    [Sigma[1][1] / det, -Sigma[0][1] / det],
    [-Sigma[1][0] / det, Sigma[0][0] / det],
  ];

  const { l1, l2, theta } = eig2(Sigma[0][0], Sigma[0][1], Sigma[1][1]);
  const variance1 = Math.max(l1, EPS);
  const variance2 = Math.max(l2, EPS);

  let maxD = 0;
  for (const fav of favs) {
    const dx = fav.spectrum.character - cx;
    const dy = fav.spectrum.intensity - cy;
    const d = Math.sqrt(Math.max(0, mahalanobis2(dx, dy, SigmaInv)));
    if (d > maxD) maxD = d;
  }

  const k = clamp(Math.max(K0, K_SLACK * maxD), K0, K_MAX);
  const rx = clamp(k * Math.sqrt(variance1), RX_MIN, RX_MAX);
  const ry = clamp(
    k * Math.sqrt(variance2),
    Math.max(RY_MIN, RY_FLOOR * rx),
    rx,
  );

  return { cx, cy, rx, ry, theta, k, Sigma, SigmaInv };
}
