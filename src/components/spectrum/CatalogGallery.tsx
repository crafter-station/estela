"use client";

import { Check, MapPin, Plus, Star } from "lucide-react";
import Link from "next/link";
import { useMemo } from "react";
import { BottleArt } from "@/components/bottle/BottleArt";
import { Pyramid } from "@/components/ui/Pyramid";
import type { Perfume } from "@/data/types";
import { formatMoney, getPerfumeCityPriceSummary } from "@/engine/prices";
import { cn } from "@/lib/cn";
import { useEstela } from "@/state/store";

interface CatalogGalleryProps {
  perfumes: Perfume[];
}

export function CatalogGallery({ perfumes }: CatalogGalleryProps) {
  const {
    cityPack,
    focusId,
    setFocusId,
    favoriteSet,
    wantSet,
    toggleFavorite,
    toggleWant,
    setMapPerfume,
  } = useEstela();

  const summaries = useMemo(() => {
    const map = new Map<
      string,
      ReturnType<typeof getPerfumeCityPriceSummary>
    >();
    for (const perfume of perfumes) {
      map.set(
        perfume.id,
        getPerfumeCityPriceSummary(perfume.id, cityPack.stores),
      );
    }
    return map;
  }, [perfumes, cityPack.stores]);

  return (
    <section className="gallery" aria-label="Catálogo de perfumes">
      <div className="gallery-head">
        <h2 className="editorial-subtitle">Catálogo</h2>
        <span className="mono-label">{perfumes.length} perfumes</span>
      </div>
      <div className="gallery-grid">
        {perfumes.map((perfume) => {
          const summary = summaries.get(perfume.id);
          const isFavorite = favoriteSet.has(perfume.id);
          const inWant = wantSet.has(perfume.id);
          const prices = [
            summary?.best50
              ? `50 ml ${formatMoney(summary.best50.price.amount, cityPack.currency)}`
              : null,
            summary?.best100
              ? `100 ml ${formatMoney(summary.best100.price.amount, cityPack.currency)}`
              : null,
          ].filter((value): value is string => Boolean(value));

          return (
            <article
              className={cn(
                "gallery-card",
                focusId === perfume.id && "is-focused",
              )}
              key={perfume.id}
            >
              <button
                type="button"
                className="gallery-art-button"
                onClick={() => setFocusId(perfume.id)}
                aria-label={`Ver ${perfume.name} en el inspector`}
              >
                <BottleArt perfume={perfume} size={104} />
              </button>
              <div className="gallery-copy">
                <span className="gallery-brand">{perfume.brand}</span>
                <span className="gallery-name">{perfume.name}</span>
              </div>
              <Pyramid pyramid={perfume.pyramid} compact />
              <span className="gallery-prices">
                {prices.length > 0
                  ? prices.join(" · ")
                  : "sin precio publicado"}
              </span>
              <div className="gallery-actions">
                <button
                  type="button"
                  className={cn("icon-btn", isFavorite && "is-favorite")}
                  aria-pressed={isFavorite}
                  aria-label={
                    isFavorite ? "Quitar de tu estela" : "Marcar como favorito"
                  }
                  onClick={() => toggleFavorite(perfume.id)}
                >
                  <Star size={14} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  className={cn("icon-btn", inWant && "is-want")}
                  aria-pressed={inWant}
                  aria-label={
                    inWant
                      ? "Quitar de la lista"
                      : "Agregar a la lista para probar"
                  }
                  onClick={() => toggleWant(perfume.id)}
                >
                  {inWant ? (
                    <Check size={14} aria-hidden="true" />
                  ) : (
                    <Plus size={14} aria-hidden="true" />
                  )}
                </button>
                <Link
                  href={`/mapa/?perfume=${perfume.id}`}
                  className="icon-btn"
                  aria-label={`Ver tiendas con ${perfume.shortName} en el mapa`}
                  onClick={() => setMapPerfume(perfume.id)}
                >
                  <MapPin size={14} aria-hidden="true" />
                </Link>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
