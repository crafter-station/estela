import type { CityPack } from "../types";
import lima from "./lima";

export const CITY_PACKS: Record<string, CityPack> = { lima };

export const DEFAULT_CITY_ID = "lima";

export function getCityPack(id: string): CityPack {
  return CITY_PACKS[id] ?? CITY_PACKS[DEFAULT_CITY_ID];
}
