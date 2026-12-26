# Research protocol

How to add a store and how to keep prices honest. A city pack is only useful if every number can be traced back to something a person could check today.

## Source hierarchy

Higher tiers win. A higher tier is not optional when a lower tier is the only thing available: record the tier you used.

| Tier | `Source.kind` | What it is | Acceptable for |
|---|---|---|---|
| 1 | `web-oficial` | Brand site or the store's own site with price and size visible | `confirmado` |
| 2 | `whatsapp-tienda` | Store business WhatsApp answered the size question | `confirmado` when the reply states the size and amount |
| 3 | `tienda-fisica` | A visit: shelf price, size, tester present | `confirmado` (no URL needed) |
| 4 | `marketplace` | Marketplace or retail listing with a named seller and visible price | `consultar` unless the listing is the store's own shop |
| 5 | `comunidad` | Community post, forum, group | `consultar` only, never `confirmado` |

Never log in, never bypass a paywall, never use a screenshot you cannot attribute to a public URL or a store reply.

## Capture rules for prices

- One `Price` per real size. `sizeMl` is the number printed on the bottle, not a rounded guess. "3.4 oz" is `100`, "1.7 oz" is `50`, "30 ml" is `30`.
- `amount` is an integer in the pack currency, taxes included as displayed. No decimals, no ranges, no "desde" values.
- If a listing shows a sale price, record the sale price and put the condition in `note` (max 220 characters), for example `Promo 2x1 hasta el 30.`
- Tester bottles get `tester: true`; a tester price is a price, not a discount to hide.
- Shipping, cash discounts and installments do not belong in `amount`.
- Never derive a missing size from another size. No linear extrapolation of `S/ por ml`, ever.
- `checkedAt` is the day you read the source. Never backdate, never postdate. A price older than 30 days is stale: refresh it or drop it to `consultar`.

## Handling 50 ml and 100 ml

- Capture both when both are published. They are separate `Price` entries.
- When only one size exists, record only that size. The UI shows the closest available size with `≈` and the real `sizeMl`, so the user is never told a 60 ml bottle costs the 50 ml price.
- When the brand publishes no size at all, the offer is `consultar` with an empty `prices` array.
- Per-ml comparisons are computed by the app (`formatPerMl`), never stored.

## Availability

| Value | Evidence required |
|---|---|
| `confirmado` | Tier 1 to 3 source that shows the exact perfume and the exact size, checked within the last 30 days |
| `consultar` | Anything weaker: no size, stale date, marketplace listing, community mention |
| `alternativa` | A substitute is offered instead: same family, similar spectrum, and it must carry a label |

When in doubt, `consultar`. Overstating stock is the failure mode that ruins trust in the map.

## Substitutes

- `alternativa` requires `substitute.label` with brand, name and concentration, for example `Marca Nombre EDP`.
- Prefer `substitute.perfumeId` when the substitute exists in the catalog: the map can then show its glyph, price and spectrum position.
- A substitute must be plausible: same accord family and within `0.35` on both axes of the original. A citrus cologne is not a substitute for an oud.
- Never substitute a private-sale or decant listing. Only store inventory counts.

## Conflicts and duplicates

1. Two sources disagree: keep the lowest `confirmado` price, put the other in the rejected store's `note`, and keep both `checkedAt` dates distinct.
2. Same store, two entries: merge them. Ids are stable, so a renamed store keeps its id and updates `name`.
3. Same perfume, two ids: the catalog id wins; the duplicate becomes a catalog alias request, not a new offer.
4. Source unreadable later: change availability to `consultar`, keep the price only if `checkedAt` is within 30 days.

## Store record checklist

- Public street address, district, and coordinates that resolve to the storefront entrance.
- Hours in plain text, no tables, no seasonal guesses.
- Business contact only: store website, store Instagram, store WhatsApp. Never an employee's number.
- At least one zone from the pack; never invent a zone to fit a store.
- At least one offer, with at least one price or `consultar`.
- `category` reflects the assortment: `hub` for the anchor store of a zone, `nicho` for specialty, `diseñador` for mainstream chains, `boutique` for small curated shops.

## Refresh cadence

| Field | Cadence |
|---|---|
| `prices`, `availability` | every 30 days |
| `hours` | every 90 days |
| `contact` | every 180 days |
| `address`, coordinates | on change only |
| `verifiedAt` (pack) | whenever any store in the pack changes |

Stale data stays visible with its `checkedAt` so users can judge it. Hiding staleness is worse than showing it.
