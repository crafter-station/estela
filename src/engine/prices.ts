import type { CityPack, Offer, Price, Store } from "../data/types";

function normalizeSpaces(value: string): string {
  return value
    .replace(/\u00a0/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function formatMoney(
  amount: number,
  currency: CityPack["currency"],
): string {
  try {
    const formatted = new Intl.NumberFormat(currency.locale, {
      style: "currency",
      currency: currency.code,
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
    const clean = normalizeSpaces(formatted);
    if (clean) return clean;
  } catch {
    /* locale o divisa no soportada por ICU: cae al formateo manual */
  }
  return `${currency.symbol} ${Math.round(amount).toLocaleString(currency.locale)}`;
}

export function formatPerMl(
  amount: number,
  sizeMl: number,
  currency: CityPack["currency"],
): string {
  if (!Number.isFinite(amount) || sizeMl <= 0) return "—";
  const perMl = amount / sizeMl;
  try {
    const formatted = new Intl.NumberFormat(currency.locale, {
      style: "currency",
      currency: currency.code,
      minimumFractionDigits: 0,
      maximumFractionDigits: 1,
    }).format(perMl);
    const clean = normalizeSpaces(formatted);
    if (clean) return `${clean}/ml`;
  } catch {
    /* cae al formateo manual */
  }
  return `${currency.symbol} ${perMl.toFixed(1)}/ml`;
}

function cheapest(prices: Price[]): Price | undefined {
  if (prices.length === 0) return undefined;
  return prices.reduce((best, current) =>
    current.amount < best.amount ? current : best,
  );
}

export function getOfferPricesByBucket(offer: Offer): {
  best50?: Price;
  best100?: Price;
  otherPrices: Price[];
} {
  const best50 = cheapest(offer.prices.filter((price) => price.sizeMl === 50));
  const best100 = cheapest(
    offer.prices.filter((price) => price.sizeMl === 100),
  );
  const otherPrices = offer.prices.filter(
    (price) => price.sizeMl !== 50 && price.sizeMl !== 100,
  );
  return { best50, best100, otherPrices };
}

function findOffer(store: Store, perfumeId: string): Offer | undefined {
  return store.offers.find((offer) => offer.perfumeId === perfumeId);
}

// Una oferta "alternativa" apunta a otro perfume: su precio nunca es el precio
// del perfume consultado, solo un sustituto mas barato.
function isAlternative(offer: Offer): boolean {
  return offer.availability === "alternativa";
}

export interface AlternativeOffer {
  label: string;
  store: Store;
  price?: Price;
}

export function getPerfumeCityPriceSummary(
  perfumeId: string,
  stores: Store[],
): {
  best50?: { price: Price; store: Store };
  best100?: { price: Price; store: Store };
  bestOther?: { price: Price; store: Store };
  alternativeOffer?: AlternativeOffer;
  storeCount: number;
  confirmedCount: number;
  savingsPct100?: number;
} {
  let best50: { price: Price; store: Store } | undefined;
  let best100: { price: Price; store: Store } | undefined;
  let bestOther: { price: Price; store: Store } | undefined;
  let alternativeOffer: AlternativeOffer | undefined;
  let storeCount = 0;
  let confirmedCount = 0;
  const hundreds: number[] = [];

  for (const store of stores) {
    const offer = findOffer(store, perfumeId);
    if (!offer) continue;
    storeCount += 1;
    if (offer.availability === "confirmado") confirmedCount += 1;

    const buckets = getOfferPricesByBucket(offer);

    if (isAlternative(offer)) {
      const price =
        buckets.best100 ?? buckets.best50 ?? cheapest(buckets.otherPrices);
      const cheaper =
        !alternativeOffer ||
        (price !== undefined &&
          (alternativeOffer.price === undefined ||
            price.amount < alternativeOffer.price.amount));
      if (cheaper) {
        alternativeOffer = {
          label: offer.substitute?.label ?? "sustituto",
          store,
          price,
        };
      }
      continue;
    }

    if (
      buckets.best50 &&
      (!best50 || buckets.best50.amount < best50.price.amount)
    ) {
      best50 = { price: buckets.best50, store };
    }
    if (
      buckets.best100 &&
      (!best100 || buckets.best100.amount < best100.price.amount)
    ) {
      best100 = { price: buckets.best100, store };
    }
    const other = cheapest(buckets.otherPrices);
    if (other && (!bestOther || other.amount < bestOther.price.amount)) {
      bestOther = { price: other, store };
    }
    if (buckets.best100) hundreds.push(buckets.best100.amount);
  }

  let savingsPct100: number | undefined;
  if (hundreds.length >= 2) {
    const max = Math.max(...hundreds);
    const min = Math.min(...hundreds);
    if (max > min) savingsPct100 = Math.round(((max - min) / max) * 100);
  }

  return {
    best50,
    best100,
    bestOther,
    alternativeOffer,
    storeCount,
    confirmedCount,
    savingsPct100,
  };
}

export function getStoreStartingPrices(
  store: Store,
  perfumeId?: string | null,
): {
  min50?: Price;
  min100?: Price;
  minAny?: Price;
  hasConsultarOnly: boolean;
  hasAlternativaOnly: boolean;
} {
  const offers = perfumeId
    ? store.offers.filter((offer) => offer.perfumeId === perfumeId)
    : store.offers.slice();

  const fifties: Price[] = [];
  const hundreds: Price[] = [];
  const everything: Price[] = [];
  for (const offer of offers) {
    if (isAlternative(offer)) continue;
    for (const price of offer.prices) {
      if (price.sizeMl === 50) fifties.push(price);
      else if (price.sizeMl === 100) hundreds.push(price);
      everything.push(price);
    }
  }

  return {
    min50: cheapest(fifties),
    min100: cheapest(hundreds),
    minAny: cheapest(everything),
    hasConsultarOnly:
      offers.length > 0 &&
      offers.every((offer) => offer.availability === "consultar"),
    hasAlternativaOnly:
      offers.length > 0 &&
      offers.every((offer) => offer.availability === "alternativa"),
  };
}
