# Privacy

Estela answers "where do I go to smell this" without ever learning where a person lives. The map is public, the origin is public, and the collection stays on the visitor's machine.

## Zero-PII policy

Forbidden in tracked files, in data packs, in issues, in pull requests, in fixtures and in screenshots:

- home or workplace addresses, apartment numbers, building names with unit numbers;
- personal names of private individuals, emails, personal phone numbers, national IDs;
- precise residential coordinates, "last seen" style locations, or any coordinate paired with a person;
- chat exports, order numbers, receipts, delivery labels;
- anything that identifies a specific person's movement or purchase history.

`bun run check:pii` scans tracked files against the denylist (`.pii-denylist`, when present) plus generic patterns: Spanish address prefixes, phone shapes, `http://` URLs, non-HTTPS hosts, and known private markers. It runs in CI and blocks the merge.

## Origins are public milestones

`Origin` entries are places anyone could name in a conversation:

- parks and plazas (`Parque Kennedy`, `Plaza San Miguel`);
- mall entrances and transit hubs (`Estación Angamos`, `Real Plaza Salaverry`);
- well-known intersections with a landmark, not a street address.

An origin is a starting point for distance math, never a residence. If a user shares a precise location, snap to the nearest public milestone and discard the raw pair. Never echo a coordinate back in text, and never persist one.

## Browser geolocation

- The browser prompt is opt-in and per-visit. `requestBrowserOrigin` in `src/lib/geolocation.ts` rounds to three decimals (about 110 m) before anything else reads it.
- Coordinates stay in memory for the session. No cookie, no localStorage entry, no request to a server, no analytics event.
- Declining geolocation falls back to the pack's default origin with no penalty and no repeated prompt.
- The deep link contract carries a perfume id only: `/mapa/?perfume=<slug>`. Never a coordinate, never a name.

## Personal collection stays local

- `public/local/collection.json` is gitignored (`public/local/*` except `.gitkeep`).
- The collection holds perfume ids only: favorites, want list, preferred size, origin id. No name, no address, no phone.
- `bun run validate:collection` validates it locally. Never attach it to an issue, never paste it into a chat, never commit it.
- Sharing a profile means sharing the id list the user chooses to publish, and nothing else.

## Photos and assets

- Bottle imagery is opt-in and must be registered in `ASSET_LICENSE.md` with a license in `CC0`, `CC-BY-4.0`, `CC-BY-SA-4.0`, `own-work` or `written-permission`.
- Strip EXIF before committing any image: `exiftool -all= -overwrite_original <file>`. This removes GPS, device serials and timestamps.
- No commercial packshots scraped from brand or retail sites, no watermarked images, no product photos with people in frame.
- Screenshots for PR proof: crop browser chrome, tabs, bookmarks, notifications, and any window title that could leak a person or an inbox.

## Business contact rules

- Store WhatsApp and Instagram numbers are business contacts, published by the business itself.
- A person's number found in a group or on a flyer is not a business contact. Do not record it.
- No cold outreach on behalf of the project. Maintainers ask, contributors do not.

## Logs and telemetry

- No analytics call includes coordinates, query strings with ids, or user agent fingerprints tied to a person.
- Errors are reported without request bodies. Never log the collection, never log a raw origin.
- Map tiles come from OpenFreeMap. No key, no account, no per-user token is generated or stored.

## If PII slips in

1. Do not repeat the value in a comment. Say where it is.
2. Remove it in a follow-up commit and run `bun run check:pii` plus `bun run validate`.
3. Tell a maintainer. Rewriting shared history requires explicit maintainer approval; a plain removal commit is the default.
4. If a secret was exposed, rotate it first, then clean up.
5. Add the pattern to `.pii-denylist` so the class of mistake cannot recur silently.
