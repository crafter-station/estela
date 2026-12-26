import { CollectionSchema } from "@/data/schema";
import type { Collection, SizeMode } from "@/data/types";

export const COLLECTION_STORAGE_KEY = "estela:collection:v1";

function isLocalHostname(): boolean {
  if (typeof window === "undefined") return false;
  const host = window.location.hostname;
  return host === "localhost" || host === "127.0.0.1" || host === "[::1]";
}

export async function fetchLocalCollection(
  signal?: AbortSignal,
): Promise<Collection | null> {
  if (!isLocalHostname()) return null;
  try {
    const res = await fetch("/local/collection.json", {
      cache: "no-store",
      signal,
    });
    if (!res.ok) return null;
    const raw: unknown = await res.json();
    const parsed = CollectionSchema.safeParse(raw);
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}

export interface StoredCollection {
  favorites: string[];
  want: string[];
  size: SizeMode;
  originId: string | null;
  presetId: string | null;
}

function asSize(value: unknown): SizeMode {
  if (value === 50 || value === 100) return value;
  return "both";
}

function asIdList(value: unknown, max: number): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((item): item is string => typeof item === "string")
    .slice(0, max);
}

export function readStoredCollection(): StoredCollection | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(COLLECTION_STORAGE_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return null;
    const record = parsed as Record<string, unknown>;
    return {
      favorites: asIdList(record.favorites, 6),
      want: asIdList(record.want, 12),
      size: asSize(record.size),
      originId: typeof record.originId === "string" ? record.originId : null,
      presetId: typeof record.presetId === "string" ? record.presetId : null,
    };
  } catch {
    return null;
  }
}

export function writeStoredCollection(value: StoredCollection): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(COLLECTION_STORAGE_KEY, JSON.stringify(value));
  } catch {
    // storage can be unavailable in private modes; the app stays fully functional
  }
}
