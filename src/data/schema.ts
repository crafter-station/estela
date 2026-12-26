import { z } from "zod";

export const AccordSchema = z.enum([
  "vainilla",
  "gourmand",
  "almendra",
  "frutal",
  "frutos-rojos",
  "ciruela",
  "floral-blanco",
  "rosa",
  "atalcado",
  "almizcle",
  "ambar",
  "amaderado",
  "pachuli",
  "especiado",
  "ahumado",
  "cuero",
  "citrico",
  "verde",
  "acuatico",
]);

export const HexSchema = z.string().regex(/^#[0-9a-f]{6}$/i);
export const SlugSchema = z
  .string()
  .min(2)
  .max(48)
  .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/);

export const BottleGlyphSpecSchema = z.object({
  silhouette: z.enum([
    "flacon",
    "column",
    "faceted",
    "orb",
    "block",
    "butterfly",
    "drop",
  ]),
  capShape: z.enum(["cube", "dome", "tall", "flat", "ornate"]),
  liquid: HexSchema,
  cap: HexSchema,
  glass: z.enum(["clear", "frosted", "tinted"]),
});

export const LicensedImageSchema = z.object({
  src: z.string().regex(/^\/bottles\/[a-z0-9-]+\.(webp|png)$/),
  license: z.enum([
    "CC0",
    "CC-BY-4.0",
    "CC-BY-SA-4.0",
    "own-work",
    "written-permission",
  ]),
  credit: z.string().min(2),
  sourceUrl: z.string().url().startsWith("https://"),
});

export const AccordsRecordSchema = z
  .partialRecord(AccordSchema, z.number().gt(0).lte(1))
  .refine(
    (obj) => {
      const vals = Object.values(obj).filter(
        (v): v is number => typeof v === "number",
      );
      return vals.length >= 2 && vals.length <= 6 && Math.max(...vals) === 1;
    },
    {
      message:
        "accords debe tener entre 2 y 6 claves con valores en (0, 1] y maximo 1",
    },
  );

export const PerfumeSchema = z.object({
  id: SlugSchema,
  brand: z.string().min(1).max(60),
  name: z.string().min(1).max(90),
  shortName: z.string().min(1).max(28),
  concentration: z.enum(["EDC", "EDT", "EDP", "Parfum", "Extrait", "Elixir"]),
  year: z.number().int().min(1900).max(2030).optional(),
  segment: z.enum(["diseñador", "nicho", "arabe", "indie"]),
  spectrum: z.object({
    character: z.number().min(-1).max(1),
    intensity: z.number().min(-1).max(1),
  }),
  accords: AccordsRecordSchema,
  pyramid: z.object({
    top: z.array(z.string().min(1)).min(1).max(6),
    heart: z.array(z.string().min(1)).min(1).max(6),
    base: z.array(z.string().min(1)).min(1).max(6),
  }),
  occasion: z.string().min(2).max(120),
  description: z.string().min(4).max(240),
  sizesMl: z.array(z.number().int().positive()).min(1).max(8),
  bottle: BottleGlyphSpecSchema,
  image: LicensedImageSchema.optional(),
});

export const AvailabilitySchema = z.enum([
  "confirmado",
  "consultar",
  "alternativa",
]);

export const SourceSchema = z
  .object({
    kind: z.enum([
      "web-oficial",
      "tienda-fisica",
      "whatsapp-tienda",
      "marketplace",
      "comunidad",
    ]),
    url: z.string().url().startsWith("https://").optional(),
    checkedAt: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  })
  .refine((s) => s.kind === "tienda-fisica" || Boolean(s.url), {
    message: "source.url es obligatorio salvo en tienda-fisica",
  });

export const PriceSchema = z.object({
  sizeMl: z.number().int().positive().max(500),
  amount: z.number().int().positive(),
  source: SourceSchema,
});

export const OfferSchema = z
  .object({
    perfumeId: SlugSchema,
    availability: AvailabilitySchema,
    substitute: z
      .object({
        label: z.string().min(2).max(90),
        perfumeId: SlugSchema.optional(),
      })
      .optional(),
    tester: z.boolean(),
    prices: z.array(PriceSchema),
    note: z.string().max(220).optional(),
  })
  .refine(
    (o) =>
      o.availability === "alternativa" ? Boolean(o.substitute) : !o.substitute,
    {
      message:
        "substitute es obligatorio si y solo si availability === 'alternativa'",
    },
  );

export const StoreSchema = z.object({
  id: SlugSchema,
  name: z.string().min(2).max(90),
  shortName: z.string().min(2).max(28),
  chain: z.string().max(48).optional(),
  category: z.enum(["hub", "nicho", "diseñador", "boutique"]),
  zoneId: SlugSchema,
  district: z.string().min(2).max(48),
  address: z.string().min(4).max(160),
  lat: z.number().min(-90).max(90),
  lon: z.number().min(-180).max(180),
  hours: z.string().max(120).optional(),
  contact: z
    .object({
      web: z.string().url().startsWith("https://").optional(),
      instagram: z.string().url().startsWith("https://").optional(),
      whatsapp: z
        .string()
        .regex(/^\+?\d{8,15}$/)
        .optional(),
    })
    .optional(),
  offers: z.array(OfferSchema).min(1),
  pinOffset: z
    .tuple([z.number().min(-120).max(120), z.number().min(-120).max(120)])
    .optional(),
});

export const ZoneSchema = z.object({
  id: SlugSchema,
  name: z.string().min(2).max(64),
  lat: z.number().min(-90).max(90),
  lon: z.number().min(-180).max(180),
  zoomTarget: z.number().min(8).max(18),
  heroPerfumeId: SlugSchema.optional(),
});

export const OriginSchema = z.object({
  id: SlugSchema,
  label: z.string().min(2).max(60),
  district: z.string().min(2).max(48),
  lat: z.number().min(-90).max(90),
  lon: z.number().min(-180).max(180),
});

export const CityPackSchema = z.object({
  schemaVersion: z.literal(1),
  id: SlugSchema,
  code: z
    .string()
    .min(2)
    .max(4)
    .regex(/^[A-Z]+$/),
  name: z.string().min(2).max(48),
  country: z.string().regex(/^[A-Z]{2}$/),
  currency: z.object({
    code: z.string().regex(/^[A-Z]{3}$/),
    symbol: z.string().min(1).max(5),
    locale: z.string().min(2).max(16),
  }),
  center: z.tuple([z.number(), z.number()]),
  defaultZoom: z.number().min(8).max(16),
  bounds: z.tuple([
    z.tuple([z.number(), z.number()]),
    z.tuple([z.number(), z.number()]),
  ]),
  verifiedAt: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  detourFactor: z.number().min(1.1).max(1.8),
  speedKmh: z.object({
    car: z.number().positive(),
    transit: z.number().positive(),
  }),
  defaultOriginId: SlugSchema,
  origins: z.array(OriginSchema).min(1),
  zones: z.array(ZoneSchema).min(1),
  stores: z.array(StoreSchema).min(1),
  extraPerfumes: z.array(PerfumeSchema).optional(),
});

export const PresetProfileSchema = z.object({
  id: SlugSchema,
  name: z.string().min(2).max(48),
  tagline: z.string().min(4).max(110),
  favoriteIds: z.array(SlugSchema).min(3).max(6),
});

export const LocalImageSchema = z.object({
  src: z.union([
    z.string().regex(/^\/bottles\/[a-z0-9-]+\.(webp|png)$/),
    z.string().regex(/^\/local\/bottles\/[a-z0-9-]+\.(webp|png|jpe?g)$/),
    z.string().url().startsWith("https://"),
  ]),
  license: z
    .enum([
      "CC0",
      "CC-BY-4.0",
      "CC-BY-SA-4.0",
      "own-work",
      "written-permission",
      "local-only",
    ])
    .default("local-only"),
  credit: z.string().min(1).default("Local web image"),
  sourceUrl: z.string().url().startsWith("https://").optional(),
});

export const LocalPerfumeSchema = PerfumeSchema.extend({
  image: LocalImageSchema.optional(),
});

export const CollectionSchema = z.object({
  schemaVersion: z.literal(1),
  favorites: z.array(SlugSchema).min(3).max(6),
  want: z.array(SlugSchema).max(12).default([]),
  size: z.union([z.literal("both"), z.literal(50), z.literal(100)]).optional(),
  originId: SlugSchema.optional(),
  extraPerfumes: z.array(LocalPerfumeSchema).optional(),
});

export const CatalogSchema = z.array(PerfumeSchema).min(1);

export function defineCityPack<T extends z.infer<typeof CityPackSchema>>(
  pack: T,
): T {
  return pack;
}
