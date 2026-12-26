import { describe, expect, test } from "bun:test";
import { CATALOG } from "../../data/catalog";
import { PRESETS } from "../../data/presets";
import type { Perfume } from "../../data/types";
import { computeSweetSpotEllipse } from "../ellipse";
import { eig2, ellipseSvgPath, mahalanobis2, spectrumToSvg } from "../geometry";

function byIds(ids: string[]): Perfume[] {
  return ids.map((id) => {
    const found = CATALOG.find((perfume) => perfume.id === id);
    if (!found) throw new Error(`perfume inexistente ${id}`);
    return found;
  });
}

function normalizedRadius(
  ellipse: ReturnType<typeof computeSweetSpotEllipse>,
  character: number,
  intensity: number,
): number {
  const dx = character - ellipse.cx;
  const dy = intensity - ellipse.cy;
  const cos = Math.cos(ellipse.theta);
  const sin = Math.sin(ellipse.theta);
  const u = dx * cos + dy * sin;
  const v = -dx * sin + dy * cos;
  return Math.sqrt((u / ellipse.rx) ** 2 + (v / ellipse.ry) ** 2);
}

function fake(id: string, character: number, intensity: number): Perfume {
  return {
    ...byIds(["santal-33"])[0],
    id,
    spectrum: { character, intensity },
  };
}

describe("geometry", () => {
  test("eig2 resuelve una matriz diagonal", () => {
    const { l1, l2, theta } = eig2(1, 0, 1);
    expect(l1).toBeCloseTo(1, 10);
    expect(l2).toBeCloseTo(1, 10);
    expect(theta).toBe(0);
  });

  test("eig2 orienta el eje mayor a 45 grados", () => {
    const { l1, l2, theta } = eig2(2, 1, 2);
    expect(l1).toBeCloseTo(3, 10);
    expect(l2).toBeCloseTo(1, 10);
    expect(Math.abs(theta)).toBeCloseTo(Math.PI / 4, 10);
  });

  test("mahalanobis2 con identidad es la distancia al cuadrado", () => {
    expect(
      mahalanobis2(3, 4, [
        [1, 0],
        [0, 1],
      ]),
    ).toBeCloseTo(25, 10);
  });

  test("spectrumToSvg mapea el centro y las esquinas", () => {
    expect(spectrumToSvg(0, 0)).toEqual({ px: 506, py: 379 });
    expect(spectrumToSvg(1, 1)).toEqual({ px: 936, py: 54 });
    expect(spectrumToSvg(-1, -1)).toEqual({ px: 76, py: 704 });
  });

  test("ellipseSvgPath genera 96 puntos sin rotate", () => {
    const ellipse = computeSweetSpotEllipse(
      byIds(PRESETS[0]?.favoriteIds ?? []),
    );
    const path = ellipseSvgPath(ellipse);
    expect(path.startsWith("M")).toBe(true);
    expect(path.endsWith("Z")).toBe(true);
    expect(path).not.toContain("rotate");
    expect(path.match(/[ML]/g)?.length ?? 0).toBe(96);
  });
});

describe("elipse de afinidad", () => {
  test("favoritos colineales producen una elipse alargada", () => {
    const favs = [
      fake("a", -0.6, 0.3),
      fake("b", -0.2, 0.3),
      fake("c", 0.2, 0.3),
      fake("d", 0.6, 0.3),
    ];
    const ellipse = computeSweetSpotEllipse(favs);
    expect(ellipse.rx).toBeGreaterThan(ellipse.ry);
    expect(ellipse.ry).toBeGreaterThanOrEqual(
      Math.max(0.18, 0.35 * ellipse.rx) - 1e-9,
    );
    for (const fav of favs) {
      expect(
        normalizedRadius(
          ellipse,
          fav.spectrum.character,
          fav.spectrum.intensity,
        ),
      ).toBeLessThanOrEqual(1);
    }
  });

  test("favoritos identicos producen un circulo centrado", () => {
    const favs = [
      fake("a", 0.4, -0.1),
      fake("b", 0.4, -0.1),
      fake("c", 0.4, -0.1),
    ];
    const ellipse = computeSweetSpotEllipse(favs);
    expect(ellipse.cx).toBeCloseTo(0.4, 10);
    expect(ellipse.cy).toBeCloseTo(-0.1, 10);
    expect(ellipse.rx).toBeCloseTo(ellipse.ry, 10);
    expect(ellipse.k).toBeCloseTo(1.794, 10);
  });

  test("todos los favoritos quedan dentro en los cuatro presets", () => {
    for (const preset of PRESETS) {
      const favs = byIds(preset.favoriteIds);
      const ellipse = computeSweetSpotEllipse(favs);
      for (const fav of favs) {
        const radius = normalizedRadius(
          ellipse,
          fav.spectrum.character,
          fav.spectrum.intensity,
        );
        expect(radius).toBeLessThanOrEqual(1);
      }
      expect(ellipse.rx).toBeLessThanOrEqual(0.95);
      expect(ellipse.ry).toBeLessThanOrEqual(ellipse.rx);
      expect(ellipse.k).toBeGreaterThanOrEqual(1.794);
      expect(ellipse.k).toBeLessThanOrEqual(2.6);
    }
  });

  test("todos los favoritos quedan dentro en un cluster compacto", () => {
    const favs = [
      fake("a", 0.1, 0.2),
      fake("b", 0.25, 0.1),
      fake("c", -0.05, 0.3),
      fake("d", 0.15, 0.35),
      fake("e", 0.05, 0.05),
      fake("f", 0.3, 0.25),
    ];
    const ellipse = computeSweetSpotEllipse(favs);
    for (const fav of favs) {
      expect(
        normalizedRadius(
          ellipse,
          fav.spectrum.character,
          fav.spectrum.intensity,
        ),
      ).toBeLessThanOrEqual(1);
    }
  });

  test("sin favoritos devuelve una elipse por defecto estable", () => {
    const ellipse = computeSweetSpotEllipse([]);
    expect(ellipse.cx).toBe(0);
    expect(ellipse.cy).toBe(0);
    expect(ellipse.k).toBeCloseTo(1.794, 10);
    expect(Number.isFinite(ellipse.rx)).toBe(true);
    expect(Number.isFinite(ellipse.ry)).toBe(true);
  });
});
