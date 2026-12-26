"use client";

import {
  createContext,
  createElement,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { COPY } from "@/copy/es";
import { CATALOG } from "@/data/catalog";
import { DEFAULT_CITY_ID, getCityPack } from "@/data/cities";
import { DEFAULT_PRESET_ID, PRESETS } from "@/data/presets";
import type {
  AffinityProfile,
  AffinityResult,
  CityPack,
  OriginSelection,
  Perfume,
  PresetProfile,
  ResolvedTheme,
  SetCoverSolution,
  SizeMode,
  ThemePref,
} from "@/data/types";
import { rankCandidates } from "@/engine/affinity";
import { solveMinStopsSetCover } from "@/engine/setcover";
import { requestBrowserOrigin } from "@/lib/geolocation";
import { applyThemeToDom, readStoredThemePref } from "@/lib/theme";
import {
  fetchLocalCollection,
  readStoredCollection,
  writeStoredCollection,
} from "./persist";
import {
  parseUrlState,
  readUrlState,
  sanitizeUrlState,
  writeUrlState,
} from "./url";

const MAX_FAVORITES = 6;
const MAX_WANT = 12;
const MIN_FAVORITES = 3;
const GEO_LABEL = "Tu ubicación";

type StopLimit = 1 | 2 | 3 | 4 | null;

export interface EstelaState {
  cityId: string;
  cityPack: CityPack;
  catalog: Perfume[];
  catalogById: Record<string, Perfume>;
  presets: PresetProfile[];
  presetId: string;
  activePresetId: string | null;
  favorites: string[];
  favoritePerfumes: Perfume[];
  favoriteSet: Set<string>;
  want: string[];
  wantSet: Set<string>;
  size: SizeMode;
  origin: OriginSelection;
  resolvedOrigin: { label: string; lat: number; lon: number };
  theme: ThemePref;
  resolvedTheme: ResolvedTheme;
  focusId: string | null;
  focusPerfume: Perfume | null;
  mapPerfume: string | null;
  maxStops: StopLimit;
  includeConsultar: boolean;
  includeAlternativas: boolean;
  returnToOrigin: boolean;
  toast: string | null;
  hydrated: boolean;
  affinity: { profile: AffinityProfile | null; ranked: AffinityResult[] };
  effectiveWant: string[];
  isUsingTopFour: boolean;
  solution: SetCoverSolution;
}

export interface EstelaActions {
  selectPreset(id: string): void;
  toggleFavorite(id: string): void;
  toggleWant(id: string): void;
  setSize(size: SizeMode): void;
  setOriginPreset(id: string): void;
  requestGeoOrigin(): Promise<void>;
  setTheme(pref: ThemePref): void;
  setFocusId(id: string | null): void;
  setMapPerfume(id: string | null): void;
  setMaxStops(limit: StopLimit): void;
  setIncludeConsultar(value: boolean): void;
  setIncludeAlternativas(value: boolean): void;
  setReturnToOrigin(value: boolean): void;
  clearToast(): void;
  notify(message: string): void;
}

export type EstelaContextValue = EstelaState & EstelaActions;

const EstelaContext = createContext<EstelaContextValue | null>(null);

export function useEstela(): EstelaContextValue {
  const value = useContext(EstelaContext);
  if (!value)
    throw new Error("useEstela debe usarse dentro de <EstelaProvider>");
  return value;
}

function mergePerfumes(
  ...groups: Array<readonly Perfume[] | undefined>
): Perfume[] {
  const seen = new Set<string>();
  const out: Perfume[] = [];
  for (const group of groups) {
    if (!group) continue;
    for (const perfume of group) {
      if (seen.has(perfume.id)) continue;
      seen.add(perfume.id);
      out.push(perfume);
    }
  }
  return out;
}

function toById(perfumes: Perfume[]): Record<string, Perfume> {
  const map = Object.create(null) as Record<string, Perfume>;
  for (const perfume of perfumes) map[perfume.id] = perfume;
  return map;
}

function hasPerfumeId(bag: Record<string, Perfume>, id: string): boolean {
  return Object.hasOwn(bag, id);
}

function sameIdSet(a: string[], b: string[]): boolean {
  if (a.length !== b.length) return false;
  const set = new Set(a);
  return b.every((id) => set.has(id));
}

function emptySolution(): SetCoverSolution {
  return {
    exact: true,
    stops: [],
    covered: [],
    uncoverable: [],
    confidence: "alta",
    pathKm: 0,
    etaMin: 0,
    pareto: [],
    elapsedMs: 0,
  };
}

const PRESET_FALLBACK = PRESETS[0];

export function EstelaProvider({ children }: { children: ReactNode }) {
  const cityPack = useMemo(() => getCityPack(DEFAULT_CITY_ID), []);
  const cityId = cityPack.id;

  const [presetId, setPresetId] = useState(
    DEFAULT_PRESET_ID || PRESET_FALLBACK?.id || "",
  );
  const [favorites, setFavorites] = useState<string[]>(() =>
    (PRESET_FALLBACK?.favoriteIds ?? []).slice(0, MAX_FAVORITES),
  );
  const [want, setWant] = useState<string[]>([]);
  const [size, setSizeState] = useState<SizeMode>("both");
  const [origin, setOrigin] = useState<OriginSelection>(() => ({
    kind: "preset",
    id: cityPack.defaultOriginId,
  }));
  const [theme, setThemeState] = useState<ThemePref>("system");
  const [resolvedTheme, setResolvedTheme] = useState<ResolvedTheme>("light");
  const [focusId, setFocusIdState] = useState<string | null>(null);
  const [mapPerfume, setMapPerfumeState] = useState<string | null>(null);
  const [maxStops, setMaxStopsState] = useState<StopLimit>(null);
  const [includeConsultar, setIncludeConsultarState] = useState(true);
  const [includeAlternativas, setIncludeAlternativasState] = useState(false);
  const [returnToOrigin, setReturnToOriginState] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [hydrated, setHydrated] = useState(false);
  const [localExtras, setLocalExtras] = useState<Perfume[]>([]);

  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastPresetOrigin = useRef(cityPack.defaultOriginId);

  const baseCatalog = useMemo(
    () => mergePerfumes(CATALOG, cityPack.extraPerfumes),
    [cityPack.extraPerfumes],
  );
  const catalog = useMemo(
    () => mergePerfumes(baseCatalog, localExtras),
    [baseCatalog, localExtras],
  );
  const catalogById = useMemo(() => toById(catalog), [catalog]);

  const hasPerfume = useCallback(
    (id: string) => hasPerfumeId(catalogById, id),
    [catalogById],
  );
  const hasOrigin = useCallback(
    (id: string) => cityPack.origins.some((item) => item.id === id),
    [cityPack.origins],
  );

  const notify = useCallback((message: string) => {
    setToast(message);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 4600);
  }, []);

  const clearToast = useCallback(() => {
    if (toastTimer.current) clearTimeout(toastTimer.current);
    setToast(null);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimer.current) clearTimeout(toastTimer.current);
    };
  }, []);

  useEffect(() => {
    const pref = readStoredThemePref();
    setThemeState(pref);
    setResolvedTheme(applyThemeToDom(pref));
  }, []);

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => {
      if (theme !== "system") return;
      const next: ResolvedTheme = media.matches ? "dark" : "light";
      document.documentElement.dataset.theme = next;
      setResolvedTheme(next);
    };
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, [theme]);

  useEffect(() => {
    const controller = new AbortController();
    let cancelled = false;

    const hydrate = async () => {
      const localCol = await fetchLocalCollection(controller.signal);
      if (cancelled) return;

      const extraList = (localCol?.extraPerfumes ?? []) as Perfume[];
      const effectiveCatalog = mergePerfumes(baseCatalog, extraList);
      const effectiveById = toById(effectiveCatalog);

      if (extraList.length > 0) {
        setLocalExtras(extraList);
      }

      const params = new URLSearchParams(window.location.search);
      const urlState = sanitizeUrlState(parseUrlState(window.location.search), {
        hasPerfume: (id) => hasPerfumeId(effectiveById, id),
        hasOrigin: (id) => cityPack.origins.some((item) => item.id === id),
      });
      const stored = readStoredCollection();
      const presetFavorites = (PRESET_FALLBACK?.favoriteIds ?? [])
        .filter((id) => hasPerfumeId(effectiveById, id))
        .slice(0, MAX_FAVORITES);

      const favoritesNext = params.has("fav")
        ? urlState.favorites
        : (localCol?.favorites ?? stored?.favorites ?? presetFavorites)
            .filter((id) => hasPerfumeId(effectiveById, id))
            .slice(0, MAX_FAVORITES);
      const favoritesSet = new Set(favoritesNext);
      const wantNext = params.has("want")
        ? urlState.want
        : (localCol?.want ?? stored?.want ?? [])
            .filter(
              (id) => hasPerfumeId(effectiveById, id) && !favoritesSet.has(id),
            )
            .slice(0, MAX_WANT);
      const sizeNext: SizeMode = params.has("size")
        ? urlState.size
        : (localCol?.size ?? stored?.size ?? "both");
      const originNextId = params.has("from")
        ? urlState.originId
        : (localCol?.originId ?? stored?.originId ?? null);
      const matchedPreset = PRESETS.find((preset) =>
        sameIdSet(preset.favoriteIds, favoritesNext),
      );
      const presetNext = matchedPreset?.id ?? "";

      if (cancelled) return;
      setFavorites(favoritesNext);
      setWant(wantNext);
      setSizeState(sizeNext);
      setPresetId(presetNext);
      if (
        originNextId &&
        cityPack.origins.some((item) => item.id === originNextId)
      ) {
        setOrigin({ kind: "preset", id: originNextId });
        lastPresetOrigin.current = originNextId;
      }
      setMapPerfumeState(urlState.perfumeId);
      setFocusIdState((current) => current ?? favoritesNext[0] ?? null);
      setHydrated(true);
    };

    void hydrate();
    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [baseCatalog, cityPack.origins]);

  const favoriteSet = useMemo(() => new Set(favorites), [favorites]);
  const wantSet = useMemo(() => new Set(want), [want]);

  const affinity = useMemo<{
    profile: AffinityProfile | null;
    ranked: AffinityResult[];
  }>(() => {
    if (favorites.length < MIN_FAVORITES) return { profile: null, ranked: [] };
    try {
      return rankCandidates(catalog, favorites);
    } catch {
      return { profile: null, ranked: [] };
    }
  }, [catalog, favorites]);

  const topFour = useMemo(() => {
    const nonFavorite = affinity.ranked.filter(
      (item) => !favoriteSet.has(item.perfume.id),
    );
    const pool = nonFavorite.length >= 4 ? nonFavorite : affinity.ranked;
    return pool.slice(0, 4).map((item) => item.perfume.id);
  }, [affinity.ranked, favoriteSet]);

  const isUsingTopFour = want.length === 0;
  const effectiveWant = useMemo(
    () => (want.length > 0 ? want : topFour),
    [want, topFour],
  );

  const resolvedOrigin = useMemo(() => {
    if (origin.kind === "geo")
      return { label: GEO_LABEL, lat: origin.lat, lon: origin.lon };
    const hit =
      cityPack.origins.find((item) => item.id === origin.id) ??
      cityPack.origins[0];
    return { label: hit.label, lat: hit.lat, lon: hit.lon };
  }, [origin, cityPack.origins]);

  const solution = useMemo<SetCoverSolution>(() => {
    if (effectiveWant.length === 0) return emptySolution();
    try {
      return solveMinStopsSetCover({
        want: effectiveWant,
        stores: cityPack.stores,
        origin: { lat: resolvedOrigin.lat, lon: resolvedOrigin.lon },
        opts: {
          includeConsultar,
          includeAlternativas,
          maxStops,
          detourFactor: cityPack.detourFactor,
          speedKmh: cityPack.speedKmh.car,
          returnToOrigin,
        },
      });
    } catch {
      return emptySolution();
    }
  }, [
    cityPack,
    effectiveWant,
    resolvedOrigin.lat,
    resolvedOrigin.lon,
    maxStops,
    includeConsultar,
    includeAlternativas,
    returnToOrigin,
  ]);

  const activePresetId = useMemo(() => {
    const match = PRESETS.find((preset) =>
      sameIdSet(preset.favoriteIds, favorites),
    );
    return match?.id ?? null;
  }, [favorites]);

  const favoritePerfumes = useMemo(
    () =>
      favorites
        .filter((id) => hasPerfumeId(catalogById, id))
        .map((id) => catalogById[id]),
    [favorites, catalogById],
  );

  const focusPerfume =
    focusId && hasPerfumeId(catalogById, focusId) ? catalogById[focusId] : null;

  const selectPreset = useCallback(
    (id: string) => {
      const preset = PRESETS.find((item) => item.id === id);
      if (!preset) return;
      const next = preset.favoriteIds
        .filter((perfumeId) => hasPerfumeId(catalogById, perfumeId))
        .slice(0, MAX_FAVORITES);
      setPresetId(preset.id);
      setFavorites(next);
      setWant((current) =>
        current.filter((perfumeId) => !next.includes(perfumeId)),
      );
      setFocusIdState((current) =>
        current && next.includes(current) ? current : (next[0] ?? null),
      );
    },
    [catalogById],
  );

  const toggleFavorite = useCallback(
    (id: string) => {
      if (!hasPerfumeId(catalogById, id)) return;
      setFavorites((current) => {
        if (current.includes(id)) {
          const next = current.filter((item) => item !== id);
          setFocusIdState((focused) =>
            focused === id ? (next[0] ?? null) : focused,
          );
          return next;
        }
        if (current.length >= MAX_FAVORITES) {
          notify(COPY.maxFavoritesToast);
          return current;
        }
        setWant((wantCurrent) => wantCurrent.filter((item) => item !== id));
        setFocusIdState(id);
        return [...current, id];
      });
    },
    [catalogById, notify],
  );

  const toggleWant = useCallback(
    (id: string) => {
      if (!hasPerfumeId(catalogById, id)) return;
      if (favoriteSet.has(id)) {
        notify("Ese perfume ya está en tu estela.");
        return;
      }
      setWant((current) => {
        if (current.includes(id)) return current.filter((item) => item !== id);
        if (current.length >= MAX_WANT) {
          notify(COPY.maxWantToast);
          return current;
        }
        return [...current, id];
      });
    },
    [catalogById, favoriteSet, notify],
  );

  const setSize = useCallback((next: SizeMode) => setSizeState(next), []);

  const setOriginPreset = useCallback(
    (id: string) => {
      if (!cityPack.origins.some((item) => item.id === id)) return;
      lastPresetOrigin.current = id;
      setOrigin({ kind: "preset", id });
    },
    [cityPack.origins],
  );

  const requestGeoOrigin = useCallback(async () => {
    const result = await requestBrowserOrigin();
    if (!result.ok) {
      notify(result.message);
      return;
    }
    setOrigin({ kind: "geo", lat: result.lat, lon: result.lon });
  }, [notify]);

  const setTheme = useCallback((pref: ThemePref) => {
    setThemeState(pref);
    setResolvedTheme(applyThemeToDom(pref));
  }, []);

  const setFocusId = useCallback(
    (id: string | null) => {
      setFocusIdState(id && hasPerfumeId(catalogById, id) ? id : null);
    },
    [catalogById],
  );

  const setMapPerfume = useCallback((id: string | null) => {
    setMapPerfumeState(id);
  }, []);

  const setMaxStops = useCallback(
    (limit: StopLimit) => setMaxStopsState(limit),
    [],
  );
  const setIncludeConsultar = useCallback(
    (value: boolean) => setIncludeConsultarState(value),
    [],
  );
  const setIncludeAlternativas = useCallback(
    (value: boolean) => setIncludeAlternativasState(value),
    [],
  );
  const setReturnToOrigin = useCallback(
    (value: boolean) => setReturnToOriginState(value),
    [],
  );

  useEffect(() => {
    if (!hydrated) return;
    writeUrlState(
      {
        favorites,
        want,
        size,
        originId: origin.kind === "preset" ? origin.id : null,
        perfumeId: mapPerfume,
      },
      "replace",
    );
  }, [hydrated, favorites, want, size, origin, mapPerfume]);

  useEffect(() => {
    if (!hydrated) return;
    writeStoredCollection({
      favorites,
      want,
      size,
      originId: origin.kind === "preset" ? origin.id : lastPresetOrigin.current,
      presetId,
    });
  }, [hydrated, favorites, want, size, origin, presetId]);

  useEffect(() => {
    if (!hydrated) return;
    const onPopState = () => {
      const next = sanitizeUrlState(readUrlState(), { hasPerfume, hasOrigin });
      const params = new URLSearchParams(window.location.search);
      if (params.has("fav")) setFavorites(next.favorites);
      if (params.has("want")) setWant(next.want);
      if (params.has("size")) setSizeState(next.size);
      if (next.originId) {
        lastPresetOrigin.current = next.originId;
        setOrigin({ kind: "preset", id: next.originId });
      }
      setMapPerfumeState(next.perfumeId);
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, [hydrated, hasPerfume, hasOrigin]);

  const value = useMemo<EstelaContextValue>(
    () => ({
      cityId,
      cityPack,
      catalog,
      catalogById,
      presets: PRESETS,
      presetId,
      activePresetId,
      favorites,
      favoritePerfumes,
      favoriteSet,
      want,
      wantSet,
      size,
      origin,
      resolvedOrigin,
      theme,
      resolvedTheme,
      focusId,
      focusPerfume,
      mapPerfume,
      maxStops,
      includeConsultar,
      includeAlternativas,
      returnToOrigin,
      toast,
      hydrated,
      affinity,
      effectiveWant,
      isUsingTopFour,
      solution,
      selectPreset,
      toggleFavorite,
      toggleWant,
      setSize,
      setOriginPreset,
      requestGeoOrigin,
      setTheme,
      setFocusId,
      setMapPerfume,
      setMaxStops,
      setIncludeConsultar,
      setIncludeAlternativas,
      setReturnToOrigin,
      clearToast,
      notify,
    }),
    [
      cityId,
      cityPack,
      catalog,
      catalogById,
      presetId,
      activePresetId,
      favorites,
      favoritePerfumes,
      favoriteSet,
      want,
      wantSet,
      size,
      origin,
      resolvedOrigin,
      theme,
      resolvedTheme,
      focusId,
      focusPerfume,
      mapPerfume,
      maxStops,
      includeConsultar,
      includeAlternativas,
      returnToOrigin,
      toast,
      hydrated,
      affinity,
      effectiveWant,
      isUsingTopFour,
      solution,
      selectPreset,
      toggleFavorite,
      toggleWant,
      setSize,
      setOriginPreset,
      requestGeoOrigin,
      setTheme,
      setFocusId,
      setMapPerfume,
      setMaxStops,
      setIncludeConsultar,
      setIncludeAlternativas,
      setReturnToOrigin,
      clearToast,
      notify,
    ],
  );

  return createElement(EstelaContext.Provider, { value }, children);
}
