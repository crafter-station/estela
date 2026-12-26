import type { PresetProfile } from "./types";

export const DEFAULT_PRESET_ID = "dulce-frutal-vainilla";

export const PRESETS: PresetProfile[] = [
  {
    id: "dulce-frutal-vainilla",
    name: "Dulce frutal vainilla",
    tagline: "Frutas rojas, praliné y vainilla cálida.",
    favoriteIds: [
      "purple-melancholia",
      "la-bomba-intensa",
      "la-bomba",
      "burberry-her",
      "perfect",
    ],
  },
  {
    id: "elegancia-luminosa-floral",
    name: "Elegancia floral luminosa",
    tagline: "Florales blancos frescos con cítricos suaves.",
    favoriteIds: [
      "chance-tendre",
      "coco-mademoiselle",
      "elie-saab",
      "light-blue",
    ],
  },
  {
    id: "calido-especiado-noche",
    name: "Cálido especiado de noche",
    tagline: "Vainilla especiada, madera dulce y humo.",
    favoriteIds: [
      "by-the-fireplace",
      "nishane-ani",
      "good-girl",
      "mon-guerlain",
    ],
  },
  {
    id: "amaderado-unisex-moderno",
    name: "Amaderado unisex moderno",
    tagline: "Maderas secas, incienso y cuero limpio.",
    favoriteIds: [
      "santal-33",
      "bleu-de-chanel-edp",
      "byredo-gypsy-water",
      "tom-ford-oud-wood",
    ],
  },
];
