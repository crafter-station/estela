import { describe, expect, test } from "bun:test";
import type { CityPack, Price, Store } from "../../data/types";
import {
  formatMoney,
  formatPerMl,
  getOfferPricesByBucket,
  getPerfumeCityPriceSummary,
  getStoreStartingPrices,
} from "../prices";

const CURRENCY: CityPack["currency"] = {
  code: "PEN",
  symbol: "S/",
  locale: "es-PE",
};

function price(sizeMl: number, amount: number): Price {
  return {
    sizeMl,
    amount,
    source: {
      kind: "web-oficial",
      url: "https://www.sentua.com/",
      checkedAt: "2026-12-25",
    },
  };
}

function store(
  id: string,
  offers: Array<{
    perfumeId: string;
    availability: Store["offers"][number]["availability"];
    prices: Price[];
    substitute?: { label: string; perfumeId?: string };
  }>,
): Store {
  return {
    id,
    name: id,
    shortName: id,
    category: "hub",
    zoneId: "centro",
    district: "Lima",
    address: "Av. Demo 100, Lima",
    lat: -12.09,
    lon: -77.05,
    offers: offers.map((offer) => ({ ...offer, tester: false })),
  };
}

describe("formato de precios", () => {
  test("formatea montos enteros en soles", () => {
    const formatted = formatMoney(1500, CURRENCY);
    expect(formatted).toContain("1");
    expect(formatted).toContain("500");
    expect(formatted.startsWith("S/")).toBe(true);
    expect(formatMoney(509, CURRENCY)).toBe("S/ 509");
  });

  test("formatea precio por mililitro con un decimal", () => {
    expect(formatPerMl(509, 50, CURRENCY)).toBe("S/ 10.2/ml");
    expect(formatPerMl(1700, 75, CURRENCY)).toBe("S/ 22.7/ml");
    expect(formatPerMl(100, 0, CURRENCY)).toBe("—");
  });
});

describe("buckets de precios por oferta", () => {
  const offer: Store["offers"][number] = {
    perfumeId: "delina",
    availability: "confirmado",
    tester: false,
    prices: [price(75, 1700), price(5, 170), price(10, 300)],
  };

  test("los tamanos 50 y 100 se separan del resto", () => {
    const buckets = getOfferPricesByBucket(offer);
    expect(buckets.best50).toBeUndefined();
    expect(buckets.best100).toBeUndefined();
    expect(buckets.otherPrices.length).toBe(3);
  });

  test("best50 y best100 toman exactamente esos tamanos", () => {
    const buckets = getOfferPricesByBucket({
      ...offer,
      prices: [price(50, 509), price(100, 699), price(80, 649), price(50, 549)],
    });
    expect(buckets.best50?.amount).toBe(509);
    expect(buckets.best100?.amount).toBe(699);
    expect(buckets.otherPrices.map((entry) => entry.sizeMl)).toEqual([80]);
  });
});

describe("resumen de precio por ciudad", () => {
  const stores = [
    store("a", [
      {
        perfumeId: "purple-melancholia",
        availability: "confirmado",
        prices: [price(50, 509), price(100, 639)],
      },
      {
        perfumeId: "delina",
        availability: "alternativa",
        prices: [price(100, 999)],
      },
    ]),
    store("b", [
      {
        perfumeId: "purple-melancholia",
        availability: "consultar",
        prices: [price(50, 549), price(100, 699)],
      },
    ]),
  ];

  test("encuentra el mejor precio de 50 y 100 ml", () => {
    const summary = getPerfumeCityPriceSummary("purple-melancholia", stores);
    expect(summary.best50?.price.amount).toBe(509);
    expect(summary.best50?.store.id).toBe("a");
    expect(summary.best100?.price.amount).toBe(639);
    expect(summary.storeCount).toBe(2);
    expect(summary.confirmedCount).toBe(1);
    expect(summary.savingsPct100).toBe(9);
  });

  test("las alternativas quedan fuera del precio primario", () => {
    const summary = getPerfumeCityPriceSummary("delina", stores);
    expect(summary.storeCount).toBe(1);
    expect(summary.confirmedCount).toBe(0);
    expect(summary.savingsPct100).toBeUndefined();
    expect(summary.best50).toBeUndefined();
    expect(summary.best100).toBeUndefined();
    expect(summary.bestOther).toBeUndefined();
    expect(summary.alternativeOffer?.price?.amount).toBe(999);
    expect(summary.alternativeOffer?.store.id).toBe("a");
  });

  test("el sustituto nunca aparece como precio del perfume", () => {
    const mixed = [
      store("a", [
        {
          perfumeId: "dahab",
          availability: "confirmado",
          prices: [price(50, 689)],
        },
      ]),
      store("b", [
        {
          perfumeId: "dahab",
          availability: "alternativa",
          substitute: { label: "Xerjoff Erba Pura" },
          prices: [price(100, 999)],
        },
      ]),
    ];
    const summary = getPerfumeCityPriceSummary("dahab", mixed);
    expect(summary.best50?.price.amount).toBe(689);
    expect(summary.best100).toBeUndefined();
    expect(summary.bestOther).toBeUndefined();
    expect(summary.savingsPct100).toBeUndefined();
    expect(summary.alternativeOffer?.label).toBe("Xerjoff Erba Pura");
    expect(summary.alternativeOffer?.price?.amount).toBe(999);
  });

  test("sin ofertas devuelve conteos en cero", () => {
    const summary = getPerfumeCityPriceSummary("santal-33", stores);
    expect(summary.storeCount).toBe(0);
    expect(summary.best50).toBeUndefined();
    expect(summary.best100).toBeUndefined();
  });
});

describe("precios de partida por tienda", () => {
  test("calcula minimos globales y por tamano", () => {
    const entry = store("a", [
      {
        perfumeId: "delina",
        availability: "confirmado",
        prices: [price(75, 1700), price(5, 170)],
      },
      {
        perfumeId: "oriana",
        availability: "confirmado",
        prices: [price(75, 1719)],
      },
    ]);
    const summary = getStoreStartingPrices(entry);
    expect(summary.min50).toBeUndefined();
    expect(summary.min100).toBeUndefined();
    expect(summary.minAny?.amount).toBe(170);
    expect(summary.hasConsultarOnly).toBe(false);
    expect(summary.hasAlternativaOnly).toBe(false);
  });

  test("respeta el filtro por perfume", () => {
    const entry = store("a", [
      {
        perfumeId: "delina",
        availability: "confirmado",
        prices: [price(75, 1700)],
      },
      {
        perfumeId: "oriana",
        availability: "confirmado",
        prices: [price(75, 1719)],
      },
    ]);
    expect(getStoreStartingPrices(entry, "oriana").minAny?.amount).toBe(1719);
  });

  test("detecta tiendas solo consultar o solo alternativa", () => {
    const consultar = store("a", [
      { perfumeId: "perfect", availability: "consultar", prices: [] },
    ]);
    const alternativa = store("b", [
      { perfumeId: "dahab", availability: "alternativa", prices: [] },
    ]);
    expect(getStoreStartingPrices(consultar).hasConsultarOnly).toBe(true);
    expect(getStoreStartingPrices(consultar).hasAlternativaOnly).toBe(false);
    expect(getStoreStartingPrices(alternativa).hasAlternativaOnly).toBe(true);
    expect(getStoreStartingPrices(alternativa).hasConsultarOnly).toBe(false);
  });

  test("las alternativas no cuentan como precio de partida", () => {
    const entry = store("a", [
      {
        perfumeId: "dahab",
        availability: "alternativa",
        substitute: { label: "Xerjoff Erba Pura" },
        prices: [price(100, 999)],
      },
    ]);
    const summary = getStoreStartingPrices(entry);
    expect(summary.minAny).toBeUndefined();
    expect(summary.min100).toBeUndefined();
    expect(summary.hasAlternativaOnly).toBe(true);
  });

  test("solo los tamanos exactos alimentan min50 y min100", () => {
    const entry = store("a", [
      {
        perfumeId: "delina",
        availability: "confirmado",
        prices: [
          price(5, 170),
          price(50, 509),
          price(75, 1700),
          price(100, 699),
        ],
      },
    ]);
    const summary = getStoreStartingPrices(entry);
    expect(summary.min50?.sizeMl).toBe(50);
    expect(summary.min50?.amount).toBe(509);
    expect(summary.min100?.sizeMl).toBe(100);
    expect(summary.min100?.amount).toBe(699);
    expect(summary.minAny?.amount).toBe(170);
  });
});
