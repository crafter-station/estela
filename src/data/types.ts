import type { z } from "zod";
import type {
  AccordSchema,
  AvailabilitySchema,
  BottleGlyphSpecSchema,
  CityPackSchema,
  CollectionSchema,
  LicensedImageSchema,
  OfferSchema,
  OriginSchema,
  PerfumeSchema,
  PresetProfileSchema,
  PriceSchema,
  SourceSchema,
  StoreSchema,
  ZoneSchema,
} from "./schema";

export type Accord = z.infer<typeof AccordSchema>;
export type Availability = z.infer<typeof AvailabilitySchema>;
export type BottleGlyphSpec = z.infer<typeof BottleGlyphSpecSchema>;
export type LicensedImage = z.infer<typeof LicensedImageSchema>;
export type Perfume = z.infer<typeof PerfumeSchema>;
export type Source = z.infer<typeof SourceSchema>;
export type Price = z.infer<typeof PriceSchema>;
export type Offer = z.infer<typeof OfferSchema>;
export type Store = z.infer<typeof StoreSchema>;
export type Zone = z.infer<typeof ZoneSchema>;
export type Origin = z.infer<typeof OriginSchema>;
export type CityPack = z.infer<typeof CityPackSchema>;
export type PresetProfile = z.infer<typeof PresetProfileSchema>;
export type Collection = z.infer<typeof CollectionSchema>;

export type SizeMode = "both" | 50 | 100;
export type ThemePref = "system" | "light" | "dark";
export type ResolvedTheme = "light" | "dark";
export type AffinityBucket = "muy-alta" | "alta" | "media" | "baja";

export type OriginSelection =
  | { kind: "preset"; id: string }
  | { kind: "geo"; lat: number; lon: number };

export interface SweetSpotEllipse {
  cx: number;
  cy: number;
  rx: number;
  ry: number;
  theta: number;
  k: number;
  Sigma: [[number, number], [number, number]];
  SigmaInv: [[number, number], [number, number]];
}

export interface AffinityProfile {
  ellipse: SweetSpotEllipse;
  favPoints: Array<{ character: number; intensity: number }>;
  accordCentroid: Partial<Record<Accord, number>>;
}

export interface AffinityResult {
  perfume: Perfume;
  score: number;
  bucket: AffinityBucket;
  reasons: string[];
}

export interface PlannedStopItem {
  perfumeId: string;
  availability: Availability;
  substituteLabel?: string;
  best50?: Price;
  best100?: Price;
  otherPrices: Price[];
}

export interface PlannedStop {
  store: Store;
  order: number;
  items: PlannedStopItem[];
}

export interface SetCoverSolution {
  exact: boolean;
  stops: PlannedStop[];
  covered: string[];
  uncoverable: string[];
  confidence: "alta" | "media" | "baja";
  pathKm: number;
  etaMin: number;
  pareto: Array<{ stops: number; covered: number; total: number }>;
  upgrade?: { stops: number; note: string };
  elapsedMs: number;
}
