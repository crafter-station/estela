import type { Accord, AffinityBucket, Availability } from "@/data/types";

export const ACCORD_LABELS: Record<Accord, string> = {
  vainilla: "Vainilla",
  gourmand: "Gourmand",
  almendra: "Almendra",
  frutal: "Frutal",
  "frutos-rojos": "Frutos rojos",
  ciruela: "Ciruela",
  "floral-blanco": "Floral blanco",
  rosa: "Rosa",
  atalcado: "Atalcado",
  almizcle: "Almizcle",
  ambar: "Ámbar",
  amaderado: "Amaderado",
  pachuli: "Pachulí",
  especiado: "Especiado",
  ahumado: "Ahumado",
  cuero: "Cuero",
  citrico: "Cítrico",
  verde: "Verde",
  acuatico: "Acuático",
};

export const BUCKET_META: Record<
  AffinityBucket,
  { label: string; short: string; dots: number; radius: number }
> = {
  "muy-alta": {
    label: "Afinidad muy alta",
    short: "Muy alta",
    dots: 4,
    radius: 22,
  },
  alta: { label: "Afinidad alta", short: "Alta", dots: 3, radius: 19 },
  media: { label: "Afinidad media", short: "Media", dots: 2, radius: 16.5 },
  baja: { label: "Fuera de tu zona", short: "Baja", dots: 1, radius: 15 },
};

export const AVAILABILITY_META: Record<
  Availability,
  { glyph: string; label: string; tone: "ok" | "warn" | "alt" }
> = {
  confirmado: { glyph: "✓", label: "Confirmado", tone: "ok" },
  consultar: { glyph: "?", label: "Consultar", tone: "warn" },
  alternativa: { glyph: "≈", label: "Alternativa", tone: "alt" },
};

export const COPY = {
  brand: "Estela",
  tagline: "Descubre qué perfume probar y dónde encontrarlo en menos viajes.",
  affinityDisclaimer:
    "Estimación por cercanía en el espectro y acordes compartidos. No es una predicción estadística.",
  needMoreFavorites:
    "Elige al menos 3 favoritos para calcular tu zona de afinidad.",
  maxFavoritesToast:
    "Puedes elegir hasta 6 favoritos para mantener tu perfil enfocado.",
  maxWantToast: "Puedes agregar hasta 12 perfumes a tu lista para probar.",
  topFourLabel: "Top 4 para tu estela",
} as const;
