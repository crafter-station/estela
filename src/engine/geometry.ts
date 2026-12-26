import type { SweetSpotEllipse } from "../data/types";

const SVG_CENTER_X = 506;
const SVG_CENTER_Y = 379;
const SVG_UNIT_X = 430;
const SVG_UNIT_Y = 325;

export function eig2(
  a: number,
  b: number,
  c: number,
): { l1: number; l2: number; theta: number } {
  const trace = a + c;
  const det = a * c - b * b;
  const disc = Math.sqrt(Math.max(0, trace * trace - 4 * det));
  const l1 = (trace + disc) / 2;
  const l2 = (trace - disc) / 2;
  const theta =
    Math.abs(2 * b) < 1e-12 && Math.abs(a - c) < 1e-12
      ? 0
      : 0.5 * Math.atan2(2 * b, a - c);
  return { l1, l2, theta };
}

export function mahalanobis2(
  dx: number,
  dy: number,
  inv: [[number, number], [number, number]],
): number {
  return inv[0][0] * dx * dx + 2 * inv[0][1] * dx * dy + inv[1][1] * dy * dy;
}

export function spectrumToSvg(
  x: number,
  y: number,
): { px: number; py: number } {
  return {
    px: SVG_CENTER_X + x * SVG_UNIT_X,
    py: SVG_CENTER_Y - y * SVG_UNIT_Y,
  };
}

export function ellipseSvgPath(e: SweetSpotEllipse, steps = 96): string {
  const cos = Math.cos(e.theta);
  const sin = Math.sin(e.theta);
  const segments: string[] = [];
  for (let i = 0; i < steps; i += 1) {
    const phi = (2 * Math.PI * i) / steps;
    const lx = e.rx * Math.cos(phi);
    const ly = e.ry * Math.sin(phi);
    const x = e.cx + lx * cos - ly * sin;
    const y = e.cy + lx * sin + ly * cos;
    const { px, py } = spectrumToSvg(x, y);
    segments.push(`${i === 0 ? "M" : "L"}${px.toFixed(2)} ${py.toFixed(2)}`);
  }
  return `${segments.join(" ")} Z`;
}
