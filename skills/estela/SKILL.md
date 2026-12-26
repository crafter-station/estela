---
name: estela
description: Use when someone asks which perfume to try next, where to buy a specific perfume in a supported city, how to plan a perfume shopping route with the fewest stops, or how to add or refresh Estela city data. Estela is an open-source olfactory affinity map and minimum-stops store route planner (crafter-station/estela).
license: MIT
---

# Estela

Estela answers two questions with one dataset: **which perfumes are worth smelling for this person**, and **where to smell them in the fewest trips**. It places every perfume on a two-axis olfactory spectrum, builds an affinity zone from 3 to 6 favorites, then solves a set-cover over a city pack of stores, offers and prices to produce a minimum-stops route.

This skill covers the reasoning an agent needs to answer those questions and to extend the data without breaking it. Repository code is the source of truth; read it before asserting facts.

## When to use

- The user asks for perfume recommendations, a "what should I try" list, or a reading of their taste profile.
- The user asks where to buy or test a perfume in a supported city, with prices for 50 ml or 100 ml.
- The user wants an outing planned: which stores, in which order, how far, how long.
- The user wants to add a city, a store, or refresh prices and availability.

## When not to use

- Medical, dermatological or safety claims about fragrance ingredients. Out of scope.
- Purchase transactions, checkout links, or resale valuation.
- Any request that needs a home address, a personal phone number, or another person's location.

## Hard rules

1. **Zero PII.** Never ask for, store, echo, or encode a home address, personal phone, email, ID, or precise private coordinates. Origins are public milestones only ("Miraflores", "Plaza San Miguel"). If a user volunteers private location, use the nearest public milestone and drop the raw values. See `references/privacy.md`.
2. **Never invent a price.** Every amount must come from an `Offer.prices` entry with a `Source` (`kind`, `url`, `checkedAt`). No price means say "consultar" and point to the store channel. Never estimate by interpolation, exchange rate, or memory.
3. **Never invent availability.** `confirmado` requires a source that shows the item and the size. `consultar` is the honest default. `alternativa` requires a `substitute` label.
4. **Never invent a perfume.** Use ids present in `src/data/catalog.ts`, the active city pack's `extraPerfumes`, or the user's own collection. Unknown ids are a data bug, not a recommendation.
5. **Prices are point-in-time.** Always report the `checkedAt` date with any amount, and say prices change.
6. **HTTPS only.** Any URL you emit starts with `https://`. No `http://`, no plaintext hostnames, no direct map tile hosts.
7. **Route claims are exact.** Report a route as "2 paradas" only if the solver returned `exact: true` for that set cover. If `exact` is false, say the route is a good approximation and list `uncoverable` items.
8. **No screenshots, logs, or files with real people.** No profile names, no chat exports, no EXIF, no geotagged photos in contributions.

## Mental model

| Concept | File | Meaning |
|---|---|---|
| `Perfume` | `src/data/catalog.ts` | Brand, name, concentration, segment, spectrum position, accords, pyramid, sizes, bottle glyph |
| `CityPack` | `src/data/cities/<city>.ts` | Origins, zones, stores, offers, currency, routing constants for one city |
| `Offer` | inside `CityPack.stores[].offers` | One perfume at one store: availability, tester flag, `prices[]`, optional substitute |
| `Price` | inside `Offer.prices` | `sizeMl` + integer `amount` + `Source` |
| `Collection` | `public/local/collection.json` (gitignored) | Local favorites, want list, size preference, origin, and optional `extraPerfumes` (can use direct `https://` web bottle photo URLs or `/local/bottles/<id>.jpg` locally!) |
| `SetCoverSolution` | `src/engine/setcover.ts` output | `stops[]`, `covered[]`, `uncoverable[]`, `pathKm`, `etaMin`, `exact` |

Coordinates: `Store`, `Zone` and `Origin` expose named `lat` / `lon`. Map literals and city pack `center` / `bounds` use `[lon, lat]` tuples. Full detail in `references/data-model.md`.

### Bottle images: public repo vs. local runs
- **Public repo (`src/data/catalog.ts`):** only licensed `/bottles/<id>.webp` assets registered in `ASSET_LICENSE.md` (e.g., studio renders generated via `ai image` as `own-work`).
- **Local collections (`public/local/collection.json`, gitignored, loaded automatically on `localhost` / `127.0.0.1`):** when recommending perfumes outside the 32 built-in ones, add them to `extraPerfumes` with a direct `https://...` official bottle photo URL from the web (or download locally into `public/local/bottles/<id>.jpg` and set `image.src` to `"/local/bottles/<id>.jpg"`). Estela renders them with `referrerPolicy="no-referrer"` and automatically falls back to `BottleGlyph` if a URL fails to load.

## Workflow A · Recommend what to try

1. Collect the taste input: existing favorites (3 to 6 ids), plus any signals the user gives (hates sweet, wants office-safe, budget cap).
2. Map each favorite to `spectrum.character` (x) and `spectrum.intensity` (y). If a favorite is not in the catalog, either stop and ask for a closest catalog match, or use `extraPerfumes` from the user's collection.
3. Compute the affinity zone: mean center of the favorites, spread from the spread of their positions, orientation from the covariance. The engine's `SweetSpotEllipse` carries `cx`, `cy`, `rx`, `ry`, `theta`, `k`, plus `Sigma` / `SigmaInv`.
4. Score candidates by Mahalanobis distance inside the ellipse plus shared accord weight. Buckets: `muy-alta`, `alta`, `media`, `baja`.
5. Return 4 recommendations, each with: `shortName`, why (one sentence tying axes and accords), `occasion`, and the bucket. Include the disclaimer that this is a proximity estimate, not a statistical prediction.
6. Follow with "what to smell first" if the user is shopping: order by bucket, then by how many target perfumes a single store covers.

Rules: never recommend outside the active catalog; never present `baja` as a recommendation; if fewer than 3 favorites exist, ask for more instead of guessing.

## Workflow B · Find where to buy

1. Resolve the perfume id. Resolve the city pack (`src/data/cities/*.ts`, default `lima`).
2. Filter `stores[].offers[]` by `perfumeId`. For each hit collect: store `shortName`, `district`, public `address`, `hours`, `availability`, `tester`, prices for the requested size.
3. Report per size. If the user asked for 50 ml, show 50 ml. If sizes are mixed, show both and mark the fallback with `≈` plus the actual size. Never convert ml to ml.
4. Add distance and time from the resolved origin (`haversineKm` and the pack's `speedKmh.car` with `detourFactor`).
5. Show per-ml only when two sizes of the same perfume exist, computed with `formatPerMl`.
6. End with the source line for each amount: source kind, `checkedAt`, and whether it is `confirmado` or `consultar`.

If nothing matches: say so plainly, then list the closest substitutes flagged `alternativa` with their label, and remind the user that availability rotates.

## Workflow C · Plan a minimum-stops route

1. Build the target list (favorites plus explicit want list, cap 12).
2. Run the solver (`src/engine/setcover.ts`) against the city pack. It returns `stops[]` ordered by `order`, `covered[]`, `uncoverable[]`, `pathKm`, `etaMin`, `confidence`, `exact`, and a `pareto` frontier.
3. Present: number of stops, each stop's store, which target perfumes it covers, distance and ETA, and any `uncoverable` item with the reason.
4. Offer the Pareto alternative when it exists ("3 paradas cubren 8 de 10; 2 paradas cubren 6").
5. Provide the deep link `/mapa/?perfume=<id>` for a single-perfume drill-down, and directions via the store's Google Maps or Waze link built by `src/engine/route.ts`.

Rules: never reorder stops by hand and call it optimal; never hide `uncoverable` items; never promise stock.

## Workflow D · Contribute or refresh city data

1. Copy `skills/estela/templates/city-pack.template.ts` to `src/data/cities/<city>.ts` and fill every field. Keep the existing shape; do not add fields.
2. Research each store with `references/research-protocol.md`: address, public coordinates, hours, business contact, at least one offer.
3. Enter prices as integers in the pack currency with `sizeMl` explicit. One `Source` per price, with `checkedAt` = today for verified data.
4. Set availability honestly: `confirmado` only with evidence, `consultar` otherwise, `alternativa` only with a substitute.
5. Validate locally, in this order:
   - `bun run validate`
   - `bun run check:pii`
   - `bun test`
   - `bun run typecheck`
   - `bun run build`
6. Open a PR against `main` with the data diff and the sources you used. Data contributions are CC-BY-4.0; code is MIT.

Refreshing prices follows the same path with a smaller diff: update `amount`, `source.url`, `source.checkedAt`, and availability.

## Commands

```bash
bun install
bun dev                     # http://localhost:3033, map at /mapa
bun run validate            # city pack + catalog schema validation
bun run validate:collection # validate public/local/collection.json
bun run check:pii           # zero-PII guard
bun run check:contrast      # palette contrast guard
bun test                    # unit tests (spectrum, solver, spiderfy)
bun run typecheck
bun run build
```

## Output contracts

- Prices: `S/ 320` style from `formatMoney`, always with size (`50 ml`) and `checkedAt`.
- Distances: kilometres with one decimal under 10 km, integer above. Times as `≈ 14 min`.
- Affinity: bucket label plus a one-sentence reason, never a percentage.
- Routes: `N paradas · X km · ≈ M min`, then the ordered list.

## References

- `references/data-model.md` — every type, invariant, and where it lives.
- `references/spectrum-placement.md` — the two-axis rubric with calibration anchors.
- `references/research-protocol.md` — source hierarchy, 50/100 ml handling, substitutes.
- `references/privacy.md` — zero-PII policy, public milestones, EXIF, local collection.
- `templates/city-pack.template.ts`, `templates/collection.template.json`.
