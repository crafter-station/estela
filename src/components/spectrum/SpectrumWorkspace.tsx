"use client";

import { useMemo, useState } from "react";
import { CatalogGallery } from "@/components/spectrum/CatalogGallery";
import { Inspector } from "@/components/spectrum/Inspector";
import { SpectrumChart } from "@/components/spectrum/SpectrumChart";
import { COPY } from "@/copy/es";
import type { Perfume } from "@/data/types";
import { cn } from "@/lib/cn";
import { useEstela } from "@/state/store";

const SEGMENTS: Array<{ value: "todos" | Perfume["segment"]; label: string }> =
  [
    { value: "todos", label: "Todos" },
    { value: "diseñador", label: "Diseñador" },
    { value: "nicho", label: "Nicho" },
    { value: "arabe", label: "Árabe" },
    { value: "indie", label: "Indie" },
  ];

const AFFINITY_FILTERS = [
  { value: "todos", label: "Todo el catálogo" },
  { value: "zona", label: "Mi zona" },
  { value: "favoritos", label: "Favoritos" },
] as const;

type AffinityFilter = (typeof AFFINITY_FILTERS)[number]["value"];

export function SpectrumWorkspace() {
  const { catalog, cityPack, affinity, favoriteSet } = useEstela();
  const [segment, setSegment] = useState<"todos" | Perfume["segment"]>("todos");
  const [affinityFilter, setAffinityFilter] = useState<AffinityFilter>("todos");
  const [showLabels, setShowLabels] = useState(true);

  const inZone = useMemo(() => {
    const ids = new Set<string>();
    for (const item of affinity.ranked) {
      if (item.bucket === "muy-alta" || item.bucket === "alta")
        ids.add(item.perfume.id);
    }
    return ids;
  }, [affinity.ranked]);

  const filtered = useMemo(() => {
    return catalog.filter((perfume) => {
      if (segment !== "todos" && perfume.segment !== segment) return false;
      if (affinityFilter === "favoritos") return favoriteSet.has(perfume.id);
      if (affinityFilter === "zona") return inZone.has(perfume.id);
      return true;
    });
  }, [catalog, segment, affinityFilter, favoriteSet, inZone]);

  const total = filtered.length;

  return (
    <div className="workspace">
      <header className="workspace-head">
        <p className="eyebrow">Espectro olfativo · {cityPack.name}</p>
        <h1 className="editorial-title">Tu estela en el plano</h1>
        <p className="editorial-lead workspace-subtitle">
          {COPY.tagline} Marca favoritos para dibujar tu zona, elige qué probar
          y Estela arma el recorrido mínimo por tiendas reales.
        </p>
      </header>

      <div className="workspace-toolbar">
        <fieldset className="filter-cluster">
          <fieldset className="filter-group" aria-label="Segmento">
            {SEGMENTS.map((option) => (
              <button
                key={option.value}
                type="button"
                className={cn(
                  "filter-chip",
                  segment === option.value && "is-active",
                )}
                aria-pressed={segment === option.value}
                onClick={() => setSegment(option.value)}
              >
                {option.label}
              </button>
            ))}
          </fieldset>
          <fieldset className="filter-group" aria-label="Filtro de afinidad">
            {AFFINITY_FILTERS.map((option) => (
              <button
                key={option.value}
                type="button"
                className={cn(
                  "filter-chip",
                  affinityFilter === option.value && "is-active",
                )}
                aria-pressed={affinityFilter === option.value}
                onClick={() => setAffinityFilter(option.value)}
              >
                {option.label}
              </button>
            ))}
          </fieldset>
          <button
            type="button"
            className={cn(
              "filter-chip filter-chip-standalone",
              showLabels && "is-active",
            )}
            aria-pressed={showLabels}
            onClick={() => setShowLabels((value) => !value)}
          >
            Etiquetas
          </button>
        </fieldset>
        <span className="mono-label">{total} en el plano</span>
      </div>

      <div className="workspace-body">
        <div className="workspace-canvas">
          <SpectrumChart perfumes={filtered} showLabels={showLabels} />
          <CatalogGallery perfumes={filtered} />
        </div>
        <aside className="workspace-inspector" aria-label="Inspector">
          <Inspector />
        </aside>
      </div>

      <p className="plan-note">{COPY.affinityDisclaimer}</p>
    </div>
  );
}
