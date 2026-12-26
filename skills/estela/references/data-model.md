# Data model

Everything in this file is enforced by `src/data/schema.ts` (zod) and checked by `bun run validate`. Types are re-exported from `src/data/types.ts`. If the schema and this document disagree, the schema wins.

## Coordinates

- `Store`, `Zone`, `Origin` expose named fields: `lat` in [-90, 90], `lon` in [-180, 180].
- Map and GeoJSON values are `[lng, lat]`, MapLibre order.
- `CityPack.center` and `CityPack.bounds` are `[lat, lon]` tuples, matching the named fields next to them. `bounds` is `[[minLat, minLon], [maxLat, maxLon]]`.
- `bottleGlyphSvgString` and marker HTML never contain coordinates.

## Ids

`SlugSchema`: lowercase letters and digits in hyphen-separated groups, 2 to 48 characters, `^[a-z0-9]+(-[a-z0-9]+)*$`. Ids are stable: never rename an existing perfume, store, zone or city id, because collections, offers and deep links reference them.

## Perfume

```ts
{
  id: string;                 // slug, globally unique across catalog + extraPerfumes
  brand: string;              // 1..60
  name: string;               // 1..90
  shortName: string;          // 1..28, used in map pills and chips
  concentration: "EDC" | "EDT" | "EDP" | "Parfum" | "Extrait" | "Elixir";
  year?: number;              // 1900..2030
  segment: "diseñador" | "nicho" | "arabe" | "indie";
  spectrum: { character: number; intensity: number }; // both in [-1, 1]
  accords: Partial<Record<Accord, number>>;          // 2..6 keys, values in (0, 1], max exactly 1
  pyramid: { top: string[]; heart: string[]; base: string[] }; // each 1..6 entries
  occasion: string;           // 2..120
  description: string;        // 4..240
  sizesMl: number[];          // 1..8 positive ints
  bottle: BottleGlyphSpec;
  image?: LicensedImage;
}
```

`Accord` enum (19 values): `vainilla`, `gourmand`, `almendra`, `frutal`, `frutos-rojos`, `ciruela`, `floral-blanco`, `rosa`, `atalcado`, `almizcle`, `ambar`, `amaderado`, `pachuli`, `especiado`, `ahumado`, `cuero`, `citrico`, `verde`, `acuatico`.

`spectrum.character` is the horizontal axis (negative = warm, dark, resinous; positive = fresh, luminous, clean). `spectrum.intensity` is the vertical axis (negative = airy, close, light; positive = dense, projecting). Placement rubric and anchors: `spectrum-placement.md`.

`BottleGlyphSpec`:

```ts
{
  silhouette: "flacon" | "column" | "faceted" | "orb" | "block" | "butterfly" | "drop";
  capShape: "cube" | "dome" | "tall" | "flat" | "ornate";
  liquid: string;             // hex #rrggbb
  cap: string;                // hex #rrggbb
  glass: "clear" | "frosted" | "tinted";
}
```

`LicensedImage` is opt-in only: `src` must match `/bottles/<slug>.webp|png`, `license` one of `CC0`, `CC-BY-4.0`, `CC-BY-SA-4.0`, `own-work`, `written-permission`, plus `credit` and an HTTPS `sourceUrl`. Every entry must also be listed in `ASSET_LICENSE.md`.

## Availability

Exactly three values, with fixed glyphs from `src/copy/es.ts`:

| Value | Glyph | Label | Requires |
|---|---|---|---|
| `confirmado` | ✓ | Confirmado | a source that shows the item and the size |
| `consultar` | ? | Consultar | nothing beyond the offer |
| `alternativa` | ≈ | Alternativa | a `substitute` |

## Offer

```ts
{
  perfumeId: string;
  availability: Availability;
  substitute?: { label: string; perfumeId?: string }; // iff availability === "alternativa"
  tester: boolean;
  prices: Price[];            // may be empty only for consultar/alternativa
  note?: string;              // <= 220
}
```

Invariant: `substitute` must be present if and only if `availability === "alternativa"`.

## Price and Source

```ts
Price  = { sizeMl: 1..500 int; amount: positive int; source: Source };
Source = {
  kind: "web-oficial" | "tienda-fisica" | "whatsapp-tienda" | "marketplace" | "comunidad";
  url?: string;               // required unless kind === "tienda-fisica", must be https
  checkedAt: string;          // YYYY-MM-DD
};
```

`amount` is an integer in the city pack currency. No decimals, no ranges. Two sizes of the same perfume are two `Price` entries, never one averaged entry. `checkedAt` is the day the source was read, never a future date.

## Store

```ts
{
  id, name (2..90), shortName (2..28), chain?: string,
  category: "hub" | "nicho" | "diseñador" | "boutique",
  zoneId: string,             // must exist in cityPack.zones
  district: string,
  address: string,            // public street address only
  lat, lon,
  hours?: string,
  contact?: { web?: string; instagram?: string; whatsapp?: string }, // https urls; whatsapp digits 8..15
  offers: Offer[],            // min 1
  pinOffset?: [number, number] // [-120, 120] px, visual only
}
```

`category` drives map styling: `hub` marks the anchor store of a zone, `nicho` marks specialty stores. `whatsapp` is a business number only.

## Zone and Origin

```ts
Zone   = { id, name (2..64), lat, lon, zoomTarget: 8..18, heroPerfumeId?: string };
Origin = { id, label (2..60), district, lat, lon };
```

`Origin` is always a public milestone: a park, a plaza, a mall entrance, a transit hub. Never a home or a workplace.

## CityPack

```ts
{
  schemaVersion: 1,
  id, code (2..4 uppercase A-Z), name, country (ISO 3166-1 alpha-2 uppercase),
  currency: { code: 3 uppercase; symbol: 1..5; locale: 2..16 },
  center: [lat, lon], defaultZoom: 8..16,
  bounds: [[minLat, minLon], [maxLat, maxLon]],
  verifiedAt: YYYY-MM-DD,
  detourFactor: 1.1..1.8,     // street detour over straight line
  speedKmh: { car: positive; transit: positive },
  defaultOriginId: slug,      // must exist in origins
  origins: Origin[],          // min 1
  zones: Zone[],              // min 1
  stores: Store[],            // min 1
  extraPerfumes?: Perfume[]   // city-specific perfumes not in the shared catalog
}
```

Cross-field invariants checked by validation:

- every `store.zoneId` exists in `zones`;
- every `offer.perfumeId` resolves in the global catalog or in `extraPerfumes`;
- `defaultOriginId` exists in `origins`;
- ids are unique within their array;
- at least one store per zone is reachable from `defaultOriginId` within a sane distance.

## Collection

```ts
{
  schemaVersion: 1,
  favorites: string[],        // 3..6 perfume ids
  want: string[],             // max 12
  size?: "both" | 50 | 100,
  originId?: string,
  extraPerfumes?: Perfume[]
}
```

The collection is personal and local. It lives at `public/local/collection.json`, which is gitignored (`public/local/*` with `.gitkeep` kept). Never commit a real collection.

## PresetProfile

```ts
{ id, name (2..48), tagline (4..110), favoriteIds: string[] /* 3..6 */ }
```

Presets in `src/data/presets.ts` are curated starting points for people who cannot name favorites yet.

## Derived types

| Type | Shape | Source |
|---|---|---|
| `SizeMode` | `"both" \| 50 \| 100` | UI state |
| `ThemePref` / `ResolvedTheme` | `system \| light \| dark` / `light \| dark` | `src/lib/theme.ts` |
| `AffinityBucket` | `muy-alta \| alta \| media \| baja` | engine scoring |
| `OriginSelection` | `{kind:"preset";id}` or `{kind:"geo";lat;lon}` | UI state |
| `SweetSpotEllipse` | `cx, cy, rx, ry, theta, k, Sigma, SigmaInv` | affinity engine |
| `AffinityProfile` | `ellipse`, `favPoints`, `accordCentroid` | affinity engine |
| `AffinityResult` | `perfume`, `score`, `bucket`, `reasons[]` | affinity engine |
| `PlannedStop` | `store`, `order`, `items[]` (`best50`, `best100`, `otherPrices`) | solver |
| `SetCoverSolution` | `exact`, `stops[]`, `covered[]`, `uncoverable[]`, `confidence`, `pathKm`, `etaMin`, `pareto[]`, `upgrade?`, `elapsedMs` | solver |

`BUCKET_META` in `src/copy/es.ts` holds the presentation constants (dots, radius) for each bucket. Keep numbers in the engine and presentation in copy.

## Where validation runs

- `bun run validate` — schema plus cross-field rules over catalog, presets and every city pack.
- `bun run validate:collection` — the same for a local collection.
- `bun run check:pii` — scans tracked files for forbidden patterns (addresses, phones, personal names, `http://`, non-HTTPS URLs).
- `bun run check:contrast` — verifies the palette pairs used by map pins and pills.
- `bun test` — spectrum placement anchors, solver optimality, spiderfy geometry.
