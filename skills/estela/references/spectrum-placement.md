# Spectrum placement

Every perfume gets exactly two numbers: `spectrum.character` (x) and `spectrum.intensity` (y), both in `[-1, 1]`. The map, the affinity zone and every recommendation derive from them, so placement must be consistent across the catalog.

## Axis semantics

| Axis | Negative end | Positive end | What moves it |
|---|---|---|---|
| `character` (x) | warm, dark, resinous, leathery, spicy | fresh, luminous, clean, green, citrus | accord family, not brand or price |
| `intensity` (y) | airy, close to skin, transparent | dense, projecting, sweet-saturated | concentration plus accord weight |

Concentration is a tiebreaker, never the primary signal: an EDT extrait-style composition can sit high on `intensity`, and an EDP citrus can sit low.

## Calibration anchors

These five perfumes are the reference points. Any new placement is judged by its distance to its nearest anchor with a similar accord profile.

| Perfume id | character (x) | intensity (y) | Why it anchors there |
|---|---|---|---|
| `by-the-fireplace` | -0.80 | +0.82 | Chestnut, smoke and vanilla: dark, dense, sweet |
| `light-blue` | +0.58 | -0.74 | Citrus and aquatic musk: luminous, transparent |
| `coco-mademoiselle` | -0.42 | -0.12 | Patchouli and citrus chypre: darker than it smells at first, medium density |
| `nishane-ani` | -0.74 | +0.52 | Vanilla, amber and spice: warm and sweet but airier than smoke bombs |
| `chance-tendre` | +0.18 | -0.66 | Fresh floral with powder: light, barely past neutral on character |

Reading the pairs:

- `light-blue` vs `chance-tendre` shows that "fresh" is not one point. Citrus plus aquatic pushes x to +0.58; powdery floral keeps it near +0.18 at similar lightness.
- `by-the-fireplace` vs `nishane-ani` shows that "warm and sweet" is not one point either: smoke and leather dominate x, while amber and vanilla dominate y.
- `coco-mademoiselle` proves that a well-known crowd-pleaser can be slightly dark. Popular does not mean neutral.

## How each accord moves the axes

Deltas are the total pull at accord weight `1.0`. Scale linearly by the accord value in `accords`, then clamp the sum to `[-1, 1]`.

| Accord | Δx | Δy | Note |
|---|---|---|---|
| `ahumado` | -0.34 | +0.30 | strongest darkening and densifying single accord |
| `cuero` | -0.30 | +0.24 | dark, dry, adds density without sweetness |
| `acuatico` | +0.28 | -0.22 | brightens and lightens, classic transparent base |
| `citrico` | +0.30 | -0.26 | the strongest brightening accord |
| `pachuli` | -0.26 | +0.12 | darkens more than it densifies |
| `verde` | +0.24 | -0.14 | brightens, keeps density roughly flat |
| `ambar` | -0.22 | +0.20 | warm, dense, sweet-adjacent |
| `especiado` | -0.22 | +0.20 | darkens and sharpens |
| `vainilla` | -0.20 | +0.26 | the classic sweet anchor, strong on y |
| `gourmand` | -0.18 | +0.30 | densest sweet accord, almost never lands light |
| `amaderado` | -0.16 | +0.14 | dry structure, mild on both axes |
| `almendra` | -0.12 | +0.22 | nutty sweetness, softer than gourmand |
| `frutos-rojos` | +0.02 | +0.16 | sweet but bright, keep x near neutral |
| `ciruela` | -0.10 | +0.18 | dried fruit, darker than red berries |
| `frutal` | +0.10 | +0.06 | brightens slightly, nearly neutral on y |
| `rosa` | +0.06 | +0.02 | close to neutral, useful as a stabilizer |
| `atalcado` | -0.04 | -0.10 | powdery, uptake in y more than x |
| `almizcle` | +0.10 | -0.12 | clean, skin-like, slightly brightening |
| `floral-blanco` | +0.16 | -0.08 | brightens with a small drop in density |

## Procedure

1. Start at `(0, 0)`.
2. Write 2 to 6 accords with values in `(0, 1]`, at least one equal to `1`. The largest accord is the identity of the perfume.
3. Sum `value × Δx` and `value × Δy`.
4. Clamp both to `[-1, 1]`.
5. Compare with the nearest anchor that shares your dominant accord.
6. If your result and the anchor disagree by more than `0.12` on either axis, decide which one is wrong. Usually the composition (not the anchor) is wrong: fix the accord weights before moving the point.
7. Round to two decimals. Never place a perfume at exactly the same point as another: if two compositions are that similar, differentiate by the accord that separates them.

## Worked example

`by-the-fireplace`: `{ ahumado: 1, amaderado: 0.8, especiado: 0.6, vainilla: 0.6 }`

- x: -0.34 - 0.128 - 0.132 - 0.12 = **-0.72** (anchor -0.80, inside tolerance)
- y: +0.30 + 0.112 + 0.12 + 0.156 = **+0.69** (anchor +0.82; lean the spice up or accept the anchor as canonical)

The catalog anchor stays canon. The exercise proves the deltas point the right way at the right scale; it does not veto a hand-tuned anchor.

## Acceptance checks

- All ids in the anchor table keep their anchor values unless a maintainer updates this file in the same change.
- No perfume is placed in a bucket where its accords contradict it (a citrus-only perfume cannot land at `x < 0`).
- `bun test` runs the anchor fixtures; a failing anchor test blocks the change.
- `BUCKET_META` in `src/copy/es.ts` holds radius and dots per bucket (`muy-alta` 22/4, `alta` 19/3, `media` 16.5/2, `baja` 15/1). Do not duplicate those numbers in data files.

## Affinity zone math

`SweetSpotEllipse` holds `cx`, `cy`, `rx`, `ry`, `theta` and `k`, plus `Sigma` and `SigmaInv` (2x2). Candidates are scored by Mahalanobis distance inside the ellipse: `d² = (p - c)ᵀ Σ⁻¹ (p - c)`. `k` scales the ellipse; smaller `k` means a tighter, more opinionated zone. `AffinityProfile` also stores `favPoints` and `accordCentroid` so reasons can be generated from shared accords instead of a bare number.

Buckets map from normalized distance: inside `k` × 0.55 → `muy-alta`, inside `k` × 0.8 → `alta`, inside `k` → `media`, outside → `baja`. Always show the disclaimer from `COPY.affinityDisclaimer`: proximity estimation, not a statistical prediction.
