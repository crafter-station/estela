import { describe, expect, test } from "bun:test";
import type { Store } from "../../data/types";
import {
  buildGoogleMapsDirectionsUrl,
  buildWazeUrl,
  haversineKm,
  orderStopsExact,
} from "../route";

function store(id: string, lat: number, lon: number): Store {
  return {
    id,
    name: id,
    shortName: id,
    category: "hub",
    zoneId: "centro",
    district: "Lima",
    address: "Av. Demo 100, Lima",
    lat,
    lon,
    offers: [
      {
        perfumeId: "p1",
        availability: "confirmado",
        tester: false,
        prices: [],
      },
    ],
  };
}

describe("haversineKm", () => {
  test("devuelve cero para el mismo punto", () => {
    expect(haversineKm(-12.068118, -77.041894, -12.068118, -77.041894)).toBe(0);
  });

  test("un grado de latitud ronda 111 km", () => {
    expect(haversineKm(0, 0, 1, 0)).toBeCloseTo(111.19, 1);
    expect(haversineKm(1, 0, 0, 0)).toBeCloseTo(111.19, 1);
  });

  test("conecta dos distritos de Lima con una distancia razonable", () => {
    const km = haversineKm(-12.068118, -77.041894, -12.121781, -77.030422);
    expect(km).toBeGreaterThan(5);
    expect(km).toBeLessThan(9);
  });
});

describe("orderStopsExact", () => {
  test("ordena por cercania desde el origen", () => {
    const origin = { lat: -12.05, lon: -77.05 };
    const far = store("c", -12.12, -77.05);
    const near = store("a", -12.06, -77.05);
    const middle = store("b", -12.09, -77.05);
    const { ordered, pathKm } = orderStopsExact(
      origin,
      [far, middle, near],
      1.35,
      false,
    );
    expect(ordered.map((entry) => entry.id)).toEqual(["a", "b", "c"]);
    expect(pathKm).toBeGreaterThan(0);
  });

  test("el detour factor escala la distancia", () => {
    const origin = { lat: -12.05, lon: -77.05 };
    const stops = [store("a", -12.06, -77.05), store("b", -12.09, -77.05)];
    const direct = orderStopsExact(origin, stops, 1, false).pathKm;
    const scaled = orderStopsExact(origin, stops, 1.35, false).pathKm;
    expect(scaled / direct).toBeCloseTo(1.35, 6);
  });

  test("volver al origen alarga la ruta", () => {
    const origin = { lat: -12.05, lon: -77.05 };
    const stops = [store("a", -12.06, -77.05), store("b", -12.09, -77.05)];
    const oneWay = orderStopsExact(origin, stops, 1.35, false).pathKm;
    const both = orderStopsExact(origin, stops, 1.35, true).pathKm;
    expect(both).toBeGreaterThan(oneWay);
  });

  test("sin paradas devuelve ruta vacia", () => {
    const { ordered, pathKm } = orderStopsExact(
      { lat: -12.05, lon: -77.05 },
      [],
      1.35,
      true,
    );
    expect(ordered).toEqual([]);
    expect(pathKm).toBe(0);
  });
});

describe("urls de navegacion", () => {
  const origin = { lat: -12.068118, lon: -77.041894 };

  test("google maps incluye origen, destino y waypoints", () => {
    const stops = [
      store("a", -12.089885, -77.052716),
      store("b", -12.09494, -77.02523),
      store("c", -12.11912, -77.02896),
    ];
    const url = buildGoogleMapsDirectionsUrl(origin, stops);
    expect(url.startsWith("https://www.google.com/maps/dir/?api=1")).toBe(true);
    expect(url).toContain("origin=-12.06812,-77.04189");
    expect(url).toContain("destination=-12.11912,-77.02896");
    expect(url).toContain("waypoints=-12.08989,-77.05272|-12.09494,-77.02523");
    expect(url).toContain("travelmode=driving");
  });

  test("google maps con una sola parada no usa waypoints", () => {
    const url = buildGoogleMapsDirectionsUrl(origin, [
      store("a", -12.089885, -77.052716),
    ]);
    expect(url).not.toContain("waypoints=");
    expect(url).toContain("destination=-12.08989,-77.05272");
  });

  test("google maps sin origen publico omite el parametro origin", () => {
    const stops = [
      store("a", -12.089885, -77.052716),
      store("b", -12.09494, -77.02523),
    ];
    const url = buildGoogleMapsDirectionsUrl(origin, stops, {
      omitOrigin: true,
      returnToOrigin: true,
    });
    expect(url).not.toContain("origin=");
    expect(url).toContain("destination=-12.09494,-77.02523");
    expect(url).toContain("waypoints=-12.08989,-77.05272");
  });

  test("google maps con returnToOrigin termina en el origen publico", () => {
    const stops = [
      store("a", -12.089885, -77.052716),
      store("b", -12.09494, -77.02523),
    ];
    const url = buildGoogleMapsDirectionsUrl(origin, stops, {
      returnToOrigin: true,
    });
    expect(url).toContain("origin=-12.06812,-77.04189");
    expect(url).toContain("destination=-12.06812,-77.04189");
    expect(url).toContain("waypoints=-12.08989,-77.05272|-12.09494,-77.02523");
  });

  test("waze apunta a la coordenada con navegacion activa", () => {
    expect(buildWazeUrl(-12.089885, -77.052716)).toBe(
      "https://waze.com/ul?ll=-12.08989%2C-77.05272&navigate=yes",
    );
  });
});
