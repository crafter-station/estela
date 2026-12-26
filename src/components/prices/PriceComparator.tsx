"use client";

import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { BottleThumb } from "@/components/bottle/BottleThumb";
import { AffinityMeter } from "@/components/ui/AffinityMeter";
import { COPY } from "@/copy/es";
import type { Perfume } from "@/data/types";
import {
  formatMoney,
  formatPerMl,
  getPerfumeCityPriceSummary,
} from "@/engine/prices";
import { cn } from "@/lib/cn";
import { useEstela } from "@/state/store";

type SortKey = "afinidad" | "menor50" | "menor100" | "porMl";

const SORT_LABELS: Array<{ key: SortKey; label: string }> = [
  { key: "afinidad", label: "Afinidad" },
  { key: "menor50", label: "Menor 50 ml" },
  { key: "menor100", label: "Menor 100 ml" },
  { key: "porMl", label: "Mejor S/ por ml" },
];

const SOURCE_LABEL: Record<string, string> = {
  "web-oficial": "web oficial",
  "tienda-fisica": "tienda física",
  "whatsapp-tienda": "whatsapp",
  marketplace: "marketplace",
  comunidad: "comunidad",
};

interface Row {
  perfume: Perfume;
  best50?: {
    amount: number;
    storeName: string;
    checkedAt: string;
    kind: string;
  };
  best100?: {
    amount: number;
    storeName: string;
    checkedAt: string;
    kind: string;
  };
  otherSizes: Array<{ sizeMl: number; amount: number }>;
  alternatives: Array<{ label: string; sizeMl: number; amount: number }>;
  otherBest?: { checkedAt: string; kind: string };
  perMl: number | null;
  perMlText: string | null;
  perMlBasis: 50 | 100 | null;
  render100: number | null;
  affinityRank: number;
  bucket: "muy-alta" | "alta" | "media" | "baja" | null;
  pinned: boolean;
}

export function PriceComparator() {
  const {
    catalog,
    cityPack,
    size,
    affinity,
    favorites,
    want,
    wantSet,
    setMapPerfume,
    focusId,
  } = useEstela();
  const [sort, setSort] = useState<SortKey>("afinidad");

  const rows = useMemo<Row[]>(() => {
    const rankById = new Map<string, number>();
    const bucketById = new Map<string, Row["bucket"]>();
    affinity.ranked.forEach((item, index) => {
      rankById.set(item.perfume.id, index);
      bucketById.set(item.perfume.id, item.bucket);
    });

    return catalog.map((perfume) => {
      const summary = getPerfumeCityPriceSummary(perfume.id, cityPack.stores);
      const otherSizes: Array<{ sizeMl: number; amount: number }> = [];
      for (const store of cityPack.stores) {
        const offer = store.offers.find(
          (item) => item.perfumeId === perfume.id,
        );
        if (!offer) continue;
        for (const price of offer.prices) {
          if (price.sizeMl === 50 || price.sizeMl === 100) continue;
          otherSizes.push({ sizeMl: price.sizeMl, amount: price.amount });
        }
      }
      const dedupedOther: Array<{ sizeMl: number; amount: number }> = [];
      for (const entry of otherSizes) {
        const existing = dedupedOther.find(
          (item) => item.sizeMl === entry.sizeMl,
        );
        if (!existing) dedupedOther.push(entry);
        else if (entry.amount < existing.amount) existing.amount = entry.amount;
      }

      const alternatives: Array<{
        label: string;
        sizeMl: number;
        amount: number;
      }> = [];
      for (const store of cityPack.stores) {
        const offer = store.offers.find(
          (item) =>
            item.perfumeId === perfume.id &&
            item.availability === "alternativa" &&
            Boolean(item.substitute),
        );
        if (!offer?.substitute) continue;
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

      const otherBest = summary.bestOther
        ? {
            checkedAt: summary.bestOther.price.source.checkedAt,
            kind: summary.bestOther.price.source.kind,
          }
        : undefined;

      const best50 = summary.best50
        ? {
            amount: summary.best50.price.amount,
            storeName: summary.best50.store.shortName,
            checkedAt: summary.best50.price.source.checkedAt,
            kind: summary.best50.price.source.kind,
          }
        : undefined;
      const best100 = summary.best100
        ? {
            amount: summary.best100.price.amount,
            storeName: summary.best100.store.shortName,
            checkedAt: summary.best100.price.source.checkedAt,
            kind: summary.best100.price.source.kind,
          }
        : undefined;

      const perMlBasis: 50 | 100 | null = best100 ? 100 : best50 ? 50 : null;
      const perMl =
        perMlBasis === 100 && best100
          ? best100.amount / 100
          : perMlBasis === 50 && best50
            ? best50.amount / 50
            : null;
      const perMlText =
        perMlBasis === 100 && best100
          ? formatPerMl(best100.amount, 100, cityPack.currency)
          : perMlBasis === 50 && best50
            ? formatPerMl(best50.amount, 50, cityPack.currency)
            : null;
      const render100 =
        best50 && best100
          ? Math.round(
              ((best50.amount / 50 - best100.amount / 100) /
                (best50.amount / 50)) *
                100,
            )
          : null;

      return {
        perfume,
        best50,
        best100,
        otherSizes: dedupedOther.sort((a, b) => a.sizeMl - b.sizeMl),
        alternatives,
        otherBest,
        perMl,
        perMlText,
        perMlBasis,
        render100,
        affinityRank: rankById.get(perfume.id) ?? Number.MAX_SAFE_INTEGER,
        bucket: bucketById.get(perfume.id) ?? null,
        pinned: wantSet.has(perfume.id),
      };
    });
  }, [catalog, cityPack.stores, cityPack.currency, affinity.ranked, wantSet]);

  const sorted = useMemo(() => {
    const byValue = (value: number | null | undefined) =>
      value === null || value === undefined ? Number.POSITIVE_INFINITY : value;
    const list = rows.slice().sort((a, b) => {
      if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
      switch (sort) {
        case "menor50":
          return (
            byValue(a.best50?.amount) - byValue(b.best50?.amount) ||
            a.affinityRank - b.affinityRank
          );
        case "menor100":
          return (
            byValue(a.best100?.amount) - byValue(b.best100?.amount) ||
            a.affinityRank - b.affinityRank
          );
        case "porMl":
          return (
            byValue(a.perMl) - byValue(b.perMl) ||
            a.affinityRank - b.affinityRank
          );
        default:
          return (
            a.affinityRank - b.affinityRank ||
            a.perfume.name.localeCompare(b.perfume.name, "es")
          );
      }
    });
    return list;
  }, [rows, sort]);

  const unavailable = useMemo(
    () =>
      rows.filter(
        (row) => !row.best50 && !row.best100 && row.otherSizes.length === 0,
      ).length,
    [rows],
  );

  return (
    <div className="prices">
      <header className="prices-head">
        <p className="eyebrow">Precios en {cityPack.name}</p>
        <h1 className="editorial-title">¿Cuánto cuesta y cuánto rinde?</h1>
        <p className="editorial-lead">
          Mejor precio publicado por tamaño, con su tienda y su fecha de
          verificación. Sin conversiones: si una tienda solo vende 75 ml, lo
          verás como 75 ml.
        </p>
        <div className="prices-toolbar">
          <fieldset className="filter-cluster" aria-label="Orden de la tabla">
            {SORT_LABELS.map((option) => (
              <button
                key={option.key}
                type="button"
                className={cn(
                  "filter-chip",
                  sort === option.key && "is-active",
                )}
                aria-pressed={sort === option.key}
                onClick={() => setSort(option.key)}
              >
                {option.label}
              </button>
            ))}
          </fieldset>
          <span className="mono-label">
            {favorites.length} favoritos · {want.length} en lista ·{" "}
            {unavailable} sin precio
          </span>
        </div>
      </header>

      <div className="price-table-wrap">
        <table className="price-table">
          <thead>
            <tr>
              <th scope="col">Perfume</th>
              <th
                scope="col"
                className={size === 50 ? "is-emphasis" : undefined}
              >
                50 ml
              </th>
              <th
                scope="col"
                className={size === 100 ? "is-emphasis" : undefined}
              >
                100 ml
              </th>
              <th scope="col">S/ por ml</th>
              <th scope="col">Rinde</th>
              <th scope="col">Otros tamaños</th>
              <th scope="col">Fuente</th>
              <th scope="col">
                <span className="sr-only">Acciones</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {sorted.map((row) => {
              const isFocused = focusId === row.perfume.id;
              return (
                <tr
                  key={row.perfume.id}
                  className={cn(
                    row.pinned && "is-pinned",
                    isFocused && "is-focused",
                  )}
                >
                  <td>
                    <div className="table-perfume">
                      <span className="table-glyph">
                        <BottleThumb perfume={row.perfume} size={32} />
                      </span>
                      <div className="table-copy">
                        <span className="table-name">{row.perfume.name}</span>
                        <span className="table-brand">
                          {row.perfume.brand} · {row.perfume.concentration}
                        </span>
                      </div>
                      {row.bucket ? (
                        <AffinityMeter bucket={row.bucket} />
                      ) : null}
                    </div>
                  </td>
                  <td className={cn("num", size === 50 && "is-emphasis")}>
                    {row.best50 ? (
                      <>
                        {formatMoney(row.best50.amount, cityPack.currency)}
                        <span className="price-store">
                          {row.best50.storeName}
                        </span>
                      </>
                    ) : (
                      <span className="price-store">sin dato</span>
                    )}
                  </td>
                  <td className={cn("num", size === 100 && "is-emphasis")}>
                    {row.best100 ? (
                      <>
                        {formatMoney(row.best100.amount, cityPack.currency)}
                        <span className="price-store">
                          {row.best100.storeName}
                        </span>
                      </>
                    ) : (
                      <span className="price-store">sin dato</span>
                    )}
                  </td>
                  <td className="num">
                    {row.perMlText ? (
                      <>
                        {row.perMlText}
                        <span className="price-store">
                          base {row.perMlBasis} ml
                        </span>
                      </>
                    ) : (
                      <span className="price-store">—</span>
                    )}
                  </td>
                  <td>
                    {row.render100 !== null && row.render100 > 0 ? (
                      <span className="badge badge-save">
                        100 ml rinde {row.render100}% más por ml
                      </span>
                    ) : row.render100 !== null ? (
                      <span className="badge badge-muted">
                        100 ml no rinde más
                      </span>
                    ) : row.best50 || row.best100 ? (
                      <span className="price-store">falta el otro tamaño</span>
                    ) : (
                      <span className="price-store">sin ambos tamaños</span>
                    )}
                  </td>
                  <td>
                    {row.otherSizes.length > 0 ? (
                      <span className="other-sizes">
                        {row.otherSizes
                          .map(
                            (entry) =>
                              `${entry.sizeMl} ml · ${formatMoney(entry.amount, cityPack.currency)}`,
                          )
                          .join("  ·  ")}
                      </span>
                    ) : null}
                    {row.alternatives.map((entry) => (
                      <span
                        className="price-alt"
                        key={`${entry.label}-${entry.sizeMl}`}
                      >
                        ≈ Alternativa: {entry.label} ({entry.sizeMl} ml ·{" "}
                        {formatMoney(entry.amount, cityPack.currency)})
                      </span>
                    ))}
                    {row.otherSizes.length === 0 &&
                    row.alternatives.length === 0 ? (
                      <span className="price-store">—</span>
                    ) : null}
                  </td>
                  <td>
                    {(row.best100 ?? row.best50 ?? row.otherBest) ? (
                      <>
                        <span className="price-store">
                          {
                            (row.best100 ?? row.best50 ?? row.otherBest)
                              ?.checkedAt
                          }
                        </span>
                        <span className="price-store">
                          {SOURCE_LABEL[
                            (row.best100 ?? row.best50 ?? row.otherBest)
                              ?.kind ?? ""
                          ] ?? ""}
                        </span>
                      </>
                    ) : (
                      <span className="price-store">sin oferta</span>
                    )}
                  </td>
                  <td>
                    <Link
                      href={`/mapa/?perfume=${row.perfume.id}`}
                      className="btn btn-quiet btn-sm"
                      onClick={() => setMapPerfume(row.perfume.id)}
                    >
                      Mapa
                      <ArrowRight size={12} aria-hidden="true" />
                    </Link>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <p className="plan-note">{COPY.affinityDisclaimer}</p>
    </div>
  );
}
