import type {
  CityPack,
  Offer,
  Perfume,
  Price,
  SizeMode,
  Store,
} from "@/data/types";
import { safeHttpsUrl, waLink } from "@/engine/escape";
import {
  formatMoney,
  formatPerMl,
  getOfferPricesByBucket,
} from "@/engine/prices";
import { buildWazeUrl, haversineKm } from "@/engine/route";

export interface LatLon {
  lat: number;
  lon: number;
}

export const SOURCE_KIND_LABEL: Record<string, string> = {
  "web-oficial": "Web oficial",
  "tienda-fisica": "Tienda física",
  "whatsapp-tienda": "WhatsApp tienda",
  marketplace: "Marketplace",
  comunidad: "Comunidad",
};

export function storeOffers(store: Store, perfumeId?: string | null): Offer[] {
  if (!perfumeId) return store.offers;
  return store.offers.filter((offer) => offer.perfumeId === perfumeId);
}

export function storesWithPerfume(
  stores: Store[],
  perfumeId?: string | null,
): Store[] {
  if (!perfumeId) return stores;
  return stores.filter((store) => storeOffers(store, perfumeId).length > 0);
}

export function storesInZone(stores: Store[], zoneId: string): Store[] {
  return stores.filter((store) => store.zoneId === zoneId);
}

export function lookupPerfume(
  bag: Map<string, Perfume> | Record<string, Perfume> | undefined | null,
  id: string | null | undefined,
): Perfume | undefined {
  if (!bag || !id) return undefined;
  if (bag instanceof Map) return bag.get(id);
  return (bag as Record<string, Perfume>)[id];
}

export function formatAmount(
  amount: number,
  currency: CityPack["currency"],
): string {
  const value = Number(amount);
  if (!Number.isFinite(value) || value <= 0) return "—";
  const text = formatMoney(value, currency);
  return text && text.trim().length > 0
    ? text
    : `${currency.symbol} ${Math.round(value)}`;
}

export function formatPerMlAmount(
  amount: number,
  sizeMl: number,
  currency: CityPack["currency"],
): string {
  if (!Number.isFinite(amount) || !sizeMl) return "—";
  const text = formatPerMl(amount, sizeMl, currency);
  return text && text.trim().length > 0
    ? text
    : `${currency.symbol} ${(amount / sizeMl).toFixed(2)}/ml`;
}

export interface PinLabel {
  line1: string;
  line2: string;
}

const DECANT_MAX_ML = 10;

function cheapestPrice(prices: Price[]): Price | undefined {
  if (prices.length === 0) return undefined;
  return prices.reduce((best, price) =>
    price.amount < best.amount ? price : best,
  );
}

function cheapestExactSize(offers: Offer[], sizeMl: number): Price | undefined {
  return cheapestPrice(
    offers.flatMap((offer) =>
      offer.prices.filter((price) => price.sizeMl === sizeMl),
    ),
  );
}

function cheapestOtherSize(offers: Offer[]): Price | undefined {
  const fullBottle = cheapestPrice(
    offers.flatMap((offer) =>
      offer.prices.filter(
        (price) =>
          price.sizeMl !== 50 &&
          price.sizeMl !== 100 &&
          price.sizeMl > DECANT_MAX_ML,
      ),
    ),
  );
  if (fullBottle) return fullBottle;
  return cheapestPrice(
    offers.flatMap((offer) =>
      offer.prices.filter((price) => price.sizeMl <= DECANT_MAX_ML),
    ),
  );
}

export function priceSizeLabel(sizeMl: number): string {
  return sizeMl <= DECANT_MAX_ML ? `Decant ${sizeMl} ml` : `${sizeMl} ml`;
}

export function storePinLabel(
  store: Store,
  perfumeId: string | null | undefined,
  size: SizeMode,
  currency: CityPack["currency"],
): PinLabel {
  const offers = storeOffers(store, perfumeId);
  if (offers.length === 0) return { line1: "Sin oferta", line2: "" };

  const priced = offers.filter((offer) => offer.prices.length > 0);
  const allAlternative = offers.every(
    (offer) => offer.availability === "alternativa",
  );
  const pricedAlternativeOnly =
    priced.length > 0 &&
    priced.every((offer) => offer.availability === "alternativa");

  if (allAlternative || pricedAlternativeOnly) {
    const price = cheapestPrice(priced.flatMap((offer) => offer.prices));
    return {
      line1: `≈ Alternativa · ${price ? formatAmount(price.amount, currency) : "Consultar"}`,
      line2: "",
    };
  }

  const own = priced.filter((offer) => offer.availability !== "alternativa");
  if (own.length === 0) {
    return {
      line1: offers.some((offer) => offer.tester)
        ? "Testers · Consultar"
        : "Consultar",
      line2: "",
    };
  }

  const p50 = cheapestExactSize(own, 50);
  const p100 = cheapestExactSize(own, 100);
  const lines: string[] = [];

  const push50 = () => {
    if (p50) lines.push(`50ml ${formatAmount(p50.amount, currency)}+`);
  };
  const push100 = () => {
    if (p100) lines.push(`100ml ${formatAmount(p100.amount, currency)}+`);
  };

  if (size !== 100) push50();
  if (size !== 50) push100();
  if (lines.length === 0) {
    push50();
    push100();
  }

  if (lines.length < 2) {
    const other = cheapestOtherSize(own);
    if (other) {
      const amount = formatAmount(other.amount, currency);
      lines.push(
        other.sizeMl <= DECANT_MAX_ML
          ? `Decant ${amount}+`
          : `${other.sizeMl}ml ${amount}`,
      );
    }
  }

  if (lines.length === 0) return { line1: "Consultar", line2: "" };
  return { line1: lines[0], line2: lines[1] ?? "" };
}

export function compactPriceText(
  offer: Offer,
  size: SizeMode,
  currency: CityPack["currency"],
): string {
  const buckets = getOfferPricesByBucket(offer);
  const money = (price: Price) => formatAmount(price.amount, currency);
  const p50 = buckets.best50;
  const p100 = buckets.best100;

  if (size === 50 && p50) return money(p50);
  if (size === 100 && p100) return money(p100);
  if (p50 && p100) return `${money(p50)} · ${money(p100)}`;
  if (p50 || p100) {
    const single = (p50 ?? p100) as Price;
    return `${single.sizeMl} ml · ${money(single)}`;
  }

  const other = cheapestPrice(buckets.otherPrices);
  if (!other) return "consultar";
  const amount = money(other);
  return other.sizeMl <= DECANT_MAX_ML
    ? `Decant ${amount}+`
    : `${other.sizeMl} ml · ${amount}`;
}

export function zoneStartingPrices(
  stores: Store[],
  currency: CityPack["currency"],
): { min50: string; min100: string } {
  const offers = stores.flatMap((store) => store.offers);
  const p50 = cheapestExactSize(offers, 50);
  const p100 = cheapestExactSize(offers, 100);
  return {
    min50: p50 ? formatAmount(p50.amount, currency) : "",
    min100: p100 ? formatAmount(p100.amount, currency) : "",
  };
}

export function distanceKm(from: LatLon, to: LatLon): number {
  const km = haversineKm(from.lat, from.lon, to.lat, to.lon);
  return Number.isFinite(km) && km >= 0 ? km : 0;
}

export function etaMinutes(km: number, pack: CityPack): number {
  const speed = pack.speedKmh?.car || 18;
  const detour = pack.detourFactor || 1.3;
  const minutes = (km * detour * 60) / speed;
  return Math.max(km > 0 ? 1 : 0, Math.round(minutes));
}

export function formatKm(km: number): string {
  if (!Number.isFinite(km)) return "—";
  if (km < 1) return `${Math.round(km * 1000)} m`;
  if (km < 10) return `${km.toFixed(1)} km`;
  return `${Math.round(km)} km`;
}

export function formatMinutes(minutes: number): string {
  if (!Number.isFinite(minutes) || minutes <= 0) return "—";
  if (minutes < 60) return `≈ ${Math.round(minutes)} min`;
  const hours = Math.floor(minutes / 60);
  const rest = Math.round(minutes % 60);
  return rest === 0 ? `≈ ${hours} h` : `≈ ${hours} h ${rest} min`;
}

export function safeHref(url: string | null | undefined): string | null {
  return safeHttpsUrl(url ?? null);
}

export interface DirectionsOptions {
  omitOrigin?: boolean;
  returnToOrigin?: boolean;
}

const MAPS_DIRECTIONS_BASE = "https://www.google.com/maps/dir/?api=1";

function coord(point: LatLon): string {
  return `${point.lat.toFixed(5)},${point.lon.toFixed(5)}`;
}

export function buildGoogleMapsDirectionsUrl(
  origin: LatLon,
  stops: LatLon[],
  options: DirectionsOptions = {},
): string {
  const { omitOrigin = false, returnToOrigin = false } = options;
  const parts: string[] = [];
  if (!omitOrigin) parts.push(`origin=${coord(origin)}`);
  if (stops.length > 0) {
    if (returnToOrigin) {
      parts.push(`destination=${coord(origin)}`);
      parts.push(`waypoints=${stops.map(coord).join("|")}`);
    } else {
      const destination = stops[stops.length - 1];
      parts.push(`destination=${coord(destination)}`);
      const middle = stops.slice(0, -1);
      if (middle.length > 0) {
        parts.push(`waypoints=${middle.map(coord).join("|")}`);
      }
    }
  }
  parts.push("travelmode=driving");
  return `${MAPS_DIRECTIONS_BASE}&${parts.join("&")}`;
}

export function directionsHref(
  origin: LatLon,
  stops: Store[],
  options: DirectionsOptions = {},
): string | null {
  if (stops.length === 0) return null;
  return safeHref(buildGoogleMapsDirectionsUrl(origin, stops, options));
}

export function wazeHref(store: LatLon): string | null {
  return safeHref(buildWazeUrl(store.lat, store.lon));
}

export function whatsappHref(phone: string | null | undefined): string | null {
  return safeHref(waLink(phone ?? null));
}

export function sourceLabel(kind: string): string {
  return SOURCE_KIND_LABEL[kind] ?? "Fuente";
}
