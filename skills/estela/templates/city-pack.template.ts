import { defineCityPack } from "@/data/schema";
import type { CityPack } from "@/data/types";

// Copy to src/data/cities/<city>.ts, replace every placeholder, then run `bun run validate`.
// `center` and `bounds` are [lat, lon]; map code converts to [lng, lat] internally.
const template = {
  schemaVersion: 1,
  id: "nueva-ciudad",
  code: "XXX",
  name: "Nueva ciudad",
  country: "PE",
  currency: {
    code: "PEN",
    symbol: "S/",
    locale: "es-PE",
  },
  center: [-12.1219, -77.0297],
  defaultZoom: 12.2,
  bounds: [
    [-12.25, -77.12],
    [-12.0, -76.95],
  ],
  verifiedAt: "2026-01-01",
  detourFactor: 1.35,
  speedKmh: {
    car: 18,
    transit: 15,
  },
  defaultOriginId: "origen-centro",
  origins: [
    {
      id: "origen-centro",
      label: "Parque Central",
      district: "Centro",
      lat: -12.1219,
      lon: -77.0297,
    },
  ],
  zones: [
    {
      id: "zona-centro",
      name: "Centro",
      lat: -12.1219,
      lon: -77.0297,
      zoomTarget: 13.4,
    },
  ],
  stores: [
    {
      id: "perfumeria-ejemplo",
      name: "Perfumería Ejemplo",
      shortName: "Ejemplo",
      category: "nicho",
      zoneId: "zona-centro",
      district: "Centro",
      address: "Av. Ejemplo 123",
      lat: -12.1221,
      lon: -77.0299,
      hours: "Lun a Sáb 10:00 - 20:00",
      contact: {
        web: "https://example.com",
        instagram: "https://instagram.com/example",
        whatsapp: "+51900000000",
      },
      offers: [
        {
          perfumeId: "perfume-id-del-catalogo",
          availability: "consultar",
          tester: true,
          prices: [
            {
              sizeMl: 50,
              amount: 320,
              source: {
                kind: "web-oficial",
                url: "https://example.com/perfume-50ml",
                checkedAt: "2026-01-01",
              },
            },
            {
              sizeMl: 100,
              amount: 480,
              source: {
                kind: "web-oficial",
                url: "https://example.com/perfume-100ml",
                checkedAt: "2026-01-01",
              },
            },
          ],
          note: "Reemplazar por una observación verificable.",
        },
      ],
      pinOffset: [0, 0],
    },
  ],
} satisfies CityPack;

export const cityPackTemplate = defineCityPack(template);
