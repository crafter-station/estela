"use client";

import { ArrowRight, Check, Plus } from "lucide-react";
import Link from "next/link";
import { BottleArt } from "@/components/bottle/BottleArt";
import { AffinityMeter } from "@/components/ui/AffinityMeter";
import { Pyramid } from "@/components/ui/Pyramid";
import { COPY } from "@/copy/es";
import {
  formatMoney,
  formatPerMl,
  getPerfumeCityPriceSummary,
} from "@/engine/prices";
import { cn } from "@/lib/cn";
import { useEstela } from "@/state/store";

export function Inspector() {
  const {
    focusPerfume,
    affinity,
    catalogById,
    catalog,
    cityPack,
    favoriteSet,
    wantSet,
    toggleFavorite,
    toggleWant,
    setMapPerfume,
  } = useEstela();

  const suggested = focusPerfume ?? affinity.ranked[0]?.perfume ?? catalog[0];
  if (!suggested) return null;
  const perfume = catalogById[suggested.id] ?? suggested;
  const result =
    affinity.ranked.find((item) => item.perfume.id === perfume.id) ?? null;
  const summary = getPerfumeCityPriceSummary(perfume.id, cityPack.stores);
  const isFavorite = favoriteSet.has(perfume.id);
  const inWant = wantSet.has(perfume.id);
  const isSuggestion = !focusPerfume;

  const alternatives: Array<{
    label: string;
    sizeMl: number;
    amount: number;
  }> = [];
  for (const store of cityPack.stores) {
    for (const offer of store.offers) {
      if (offer.perfumeId !== perfume.id) continue;
      if (offer.availability !== "alternativa" || !offer.substitute) continue;
      if (alternatives.some((item) => item.label === offer.substitute?.label))
        continue;
      const price = offer.prices.reduce<
        { sizeMl: number; amount: number } | undefined
      >(
        (best, entry) => (!best || entry.amount < best.amount ? entry : best),
        undefined,
      );
      if (!price) continue;
      alternatives.push({
        label: offer.substitute.label,
        sizeMl: price.sizeMl,
        amount: price.amount,
      });
    }
  }

  const priceCards = [
    {
      key: "50" as const,
      label: "50 ml",
      hit: summary.best50,
    },
    {
      key: "100" as const,
      label: "100 ml",
      hit: summary.best100,
    },
  ];

  return (
    <section className="inspector" aria-label="Inspector de perfume">
      <BottleArt perfume={perfume} size={205} className="inspector-art" />

      <div className="inspector-head">
        <span className="inspector-brand">{perfume.brand}</span>
        <h2 className="inspector-name">{perfume.name}</h2>
        <span className="inspector-meta">
          <span>{perfume.concentration}</span>
          <span aria-hidden="true">·</span>
          <span>{perfume.segment}</span>
          {perfume.year ? (
            <>
              <span aria-hidden="true">·</span>
              <span>{perfume.year}</span>
            </>
          ) : null}
          {isSuggestion ? <em className="mono-label">sugerido</em> : null}
        </span>
      </div>

      {result ? (
        <div>
          <div className="inspector-meta">
            <AffinityMeter bucket={result.bucket} showLabel />
            <span>
              {result.reasons.length > 0
                ? result.reasons[0]
                : COPY.affinityDisclaimer}
            </span>
          </div>
          <ul className="inspector-reasons" style={{ marginTop: 6 }}>
            {result.reasons.map((reason) => (
              <li key={reason}>{reason}</li>
            ))}
          </ul>
        </div>
      ) : isFavorite ? (
        <p className="plan-note">
          Es una de tus referencias: tu zona de afinidad se calcula con tus
          favoritos.
        </p>
      ) : (
        <p className="plan-note">{COPY.needMoreFavorites}</p>
      )}

      <p className="plan-note">{perfume.occasion}</p>

      <Pyramid pyramid={perfume.pyramid} compact />

      <div className="price-pair">
        {priceCards.map((card) => (
          <div
            className={cn("price-card", !card.hit && "is-empty")}
            key={card.key}
          >
            <span className="price-card-label">{card.label}</span>
            <span className="price-card-value">
              {card.hit
                ? formatMoney(card.hit.price.amount, cityPack.currency)
                : "Sin dato"}
            </span>
            <span className="price-card-meta">
              {card.hit
                ? `${card.hit.store.shortName} · ${formatPerMl(card.hit.price.amount, card.key === "50" ? 50 : 100, cityPack.currency)}`
                : "ninguna tienda publica este tamaño"}
            </span>
          </div>
        ))}
      </div>

      {alternatives.length > 0 ? (
        <p className="plan-note">
          Sin precio propio en Lima:{" "}
          {alternatives
            .map(
              (entry) =>
                `≈ Alternativa: ${entry.label} (${entry.sizeMl} ml · ${formatMoney(entry.amount, cityPack.currency)})`,
            )
            .join(" · ")}
        </p>
      ) : null}

      <div className="inspector-actions">
        <button
          type="button"
          className={cn("btn btn-sm", isFavorite ? "btn-dark" : "btn-outline")}
          aria-pressed={isFavorite}
          onClick={() => toggleFavorite(perfume.id)}
        >
          {isFavorite ? (
            <>
              <Check size={12} aria-hidden="true" /> En tu estela
            </>
          ) : (
            "Marcar como favorito"
          )}
        </button>
        <button
          type="button"
          className={cn("btn btn-sm", inWant ? "btn-dark" : "btn-outline")}
          aria-pressed={inWant}
          onClick={() => toggleWant(perfume.id)}
        >
          {inWant ? (
            <>
              <Check size={12} aria-hidden="true" /> En lista
            </>
          ) : (
            <>
              <Plus size={12} aria-hidden="true" /> Quiero probar
            </>
          )}
        </button>
      </div>

      <Link
        href={`/mapa/?perfume=${perfume.id}`}
        className="btn btn-primary btn-block"
        onClick={() => setMapPerfume(perfume.id)}
      >
        Ver dónde probarlo en el mapa
        <ArrowRight size={14} aria-hidden="true" />
      </Link>
    </section>
  );
}
