import type { SizeMode } from "@/data/types";

export interface UrlState {
  favorites: string[];
  want: string[];
  size: SizeMode;
  originId: string | null;
  perfumeId: string | null;
}

export const EMPTY_URL_STATE: UrlState = {
  favorites: [],
  want: [],
  size: "both",
  originId: null,
  perfumeId: null,
};

const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;

export function parseSize(raw: string | null | undefined): SizeMode {
  if (raw === "50") return 50;
  if (raw === "100") return 100;
  return "both";
}

export function parseIdList(
  raw: string | null | undefined,
  max: number,
): string[] {
  if (!raw) return [];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const piece of raw.split(",")) {
    const id = piece.trim().toLowerCase();
    if (id.length < 2 || id.length > 48 || !SLUG.test(id) || seen.has(id))
      continue;
    seen.add(id);
    out.push(id);
    if (out.length >= max) break;
  }
  return out;
}

export function parseUrlState(search: string): UrlState {
  const params = new URLSearchParams(
    search.startsWith("?") ? search.slice(1) : search,
  );
  return {
    favorites: parseIdList(params.get("fav"), 6),
    want: parseIdList(params.get("want"), 12),
    size: parseSize(params.get("size")),
    originId: parseIdList(params.get("from"), 1)[0] ?? null,
    perfumeId: parseIdList(params.get("perfume"), 1)[0] ?? null,
  };
}

export interface UrlFilter {
  hasPerfume(id: string): boolean;
  hasOrigin(id: string): boolean;
}

export function sanitizeUrlState(state: UrlState, filter: UrlFilter): UrlState {
  const favorites = state.favorites
    .filter((id) => filter.hasPerfume(id))
    .slice(0, 6);
  const favoriteSet = new Set(favorites);
  const want = state.want
    .filter((id) => filter.hasPerfume(id) && !favoriteSet.has(id))
    .slice(0, 12);
  return {
    favorites,
    want,
    size: state.size,
    originId:
      state.originId && filter.hasOrigin(state.originId)
        ? state.originId
        : null,
    perfumeId:
      state.perfumeId && filter.hasPerfume(state.perfumeId)
        ? state.perfumeId
        : null,
  };
}

export function toSearchParams(state: UrlState): URLSearchParams {
  const params = new URLSearchParams();
  if (state.favorites.length > 0) params.set("fav", state.favorites.join(","));
  if (state.want.length > 0) params.set("want", state.want.join(","));
  if (state.size !== "both") params.set("size", String(state.size));
  if (state.originId) params.set("from", state.originId);
  if (state.perfumeId) params.set("perfume", state.perfumeId);
  return params;
}

const OWN_KEYS = new Set(["fav", "want", "size", "from", "perfume"]);

export function serializeUrlState(state: UrlState, search = ""): string {
  const params = new URLSearchParams(
    search.startsWith("?") ? search.slice(1) : search,
  );
  for (const key of Array.from(params.keys())) {
    if (OWN_KEYS.has(key)) params.delete(key);
  }
  for (const [key, value] of toSearchParams(state)) params.append(key, value);
  const query = params.toString();
  return query ? `?${query}` : "";
}

export function readUrlState(): UrlState {
  if (typeof window === "undefined") return EMPTY_URL_STATE;
  return parseUrlState(window.location.search);
}

export function writeUrlState(
  state: UrlState,
  mode: "push" | "replace" = "replace",
): void {
  if (typeof window === "undefined") return;
  const search = serializeUrlState(state, window.location.search);
  const next = `${window.location.pathname}${search}${window.location.hash}`;
  const current = `${window.location.pathname}${window.location.search}${window.location.hash}`;
  if (next === current) return;
  if (mode === "push") {
    window.history.pushState(null, "", next);
  } else {
    window.history.replaceState(null, "", next);
  }
}
