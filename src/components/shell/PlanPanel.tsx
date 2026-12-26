"use client";

import { ArrowUpRight, Check, Plus, X } from "lucide-react";
import Link from "next/link";
import { BottleThumb } from "@/components/bottle/BottleThumb";
import { buildGoogleMapsDirectionsUrl } from "@/components/map/helpers";
import { FavoritesPicker } from "@/components/profile/FavoritesPicker";
import { AffinityMeter } from "@/components/ui/AffinityMeter";
import { Toggle } from "@/components/ui/Toggle";
import { AVAILABILITY_META, COPY } from "@/copy/es";
import { formatMoney } from "@/engine/prices";
import { cn } from "@/lib/cn";
import { useEstela } from "@/state/store";

const CONFIDENCE_LABEL = {
  alta: "confianza alta",
  media: "confianza media",
  baja: "confianza baja",
};

export function PlanPanel() {
  const {
    presets,
    activePresetId,
    selectPreset,
    favoritePerfumes,
    favorites,
    toggleFavorite,
    affinity,
    catalogById,
    effectiveWant,
    isUsingTopFour,
    wantSet,
    toggleWant,
    solution,
    maxStops,
    setMaxStops,
    includeConsultar,
    setIncludeConsultar,
    includeAlternativas,
    setIncludeAlternativas,
    returnToOrigin,
    setReturnToOrigin,
    origin,
    resolvedOrigin,
    cityPack,
    size,
    setSize,
    setMapPerfume,
  } = useEstela();

  const wantTotal = effectiveWant.length;
  const candidates = affinity.ranked.slice(0, 6);
  const routeUrl = buildGoogleMapsDirectionsUrl(
    { lat: resolvedOrigin.lat, lon: resolvedOrigin.lon },
    solution.stops.map((stop) => stop.store),
    {
      omitOrigin: origin.kind === "geo",
      returnToOrigin: returnToOrigin && origin.kind !== "geo",
    },
  );
  const activeChip = maxStops;
  const pareto = solution.pareto.filter(
    (step) => step.stops > 0 && step.stops <= 4,
  );

  return (
    <div className="plan-panel">
      <section className="plan-block" aria-labelledby="plan-estela">
        <p className="plan-kicker" id="plan-estela">
          Tu estela
          <span>{favorites.length}/6</span>
        </p>
        <div className="preset-row">
          {presets.map((preset) => (
            <button
              key={preset.id}
              type="button"
              className={cn(
                "preset-pill",
                activePresetId === preset.id && "is-active",
              )}
              aria-pressed={activePresetId === preset.id}
              onClick={() => selectPreset(preset.id)}
              title={preset.tagline}
            >
              {preset.name}
            </button>
          ))}
        </div>
        <div className="favorite-chips">
          {favoritePerfumes.length > 0 ? (
            favoritePerfumes.map((perfume) => (
              <span className="chip" key={perfume.id}>
                {perfume.shortName}
                <button
                  type="button"
                  className="chip-remove"
                  onClick={() => toggleFavorite(perfume.id)}
                  aria-label={`Quitar ${perfume.shortName} de tu estela`}
                >
                  <X size={11} aria-hidden="true" />
                </button>
              </span>
            ))
          ) : (
            <span className="plan-note">{COPY.needMoreFavorites}</span>
          )}
        </div>
        <FavoritesPicker label="Editar favoritos" className="btn-block" />
        <div className="plan-size">
          <span className="mono-label">Tamaño</span>
          <fieldset className="filter-group" aria-label="Tamaño de referencia">
            {[
              { value: 50 as const, label: "50" },
              { value: 100 as const, label: "100" },
              { value: "both" as const, label: "Ambos" },
            ].map((option) => (
              <button
                key={String(option.value)}
                type="button"
                className={cn(
                  "filter-chip",
                  size === option.value && "is-active",
                )}
                aria-pressed={size === option.value}
                onClick={() => setSize(option.value)}
              >
                {option.label}
              </button>
            ))}
          </fieldset>
        </div>
        {favorites.length < 3 ? (
          <p className="plan-note">{COPY.needMoreFavorites}</p>
        ) : null}
      </section>

      <section className="plan-block" aria-labelledby="plan-para-ti">
        <p className="plan-kicker" id="plan-para-ti">
          Para ti
          <span>{candidates.length > 0 ? "top 6" : "sin datos"}</span>
        </p>
        {candidates.length > 0 ? (
          <ul className="candidate-list">
            {candidates.map((item) => {
              const inWant = wantSet.has(item.perfume.id);
              return (
                <li className="candidate-row" key={item.perfume.id}>
                  <span className="candidate-glyph">
                    <BottleThumb perfume={item.perfume} size={30} />
                  </span>
                  <span className="candidate-copy">
                    <span className="candidate-name">
                      {item.perfume.shortName}
                    </span>
                    <span className="candidate-brand">
                      {item.perfume.brand}
                    </span>
                  </span>
                  <AffinityMeter bucket={item.bucket} />
                  <button
                    type="button"
                    className={cn(
                      "btn btn-sm",
                      inWant ? "btn-dark" : "btn-outline",
                    )}
                    aria-pressed={inWant}
                    onClick={() => toggleWant(item.perfume.id)}
                  >
                    {inWant ? (
                      <>
                        <Check size={12} aria-hidden="true" /> En lista
                      </>
                    ) : (
                      <>
                        <Plus size={12} aria-hidden="true" /> Probar
                      </>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="plan-note">{COPY.needMoreFavorites}</p>
        )}
        <p className="plan-note">
          {isUsingTopFour
            ? "Recorrido calculado con tu top 4. Agrega perfumes a la lista para cambiarlo."
            : `${wantTotal} perfumes en tu lista para probar.`}
        </p>
      </section>

      <section className="plan-block" aria-labelledby="plan-recorrido">
        <p className="plan-kicker" id="plan-recorrido">
          Recorrido mínimo
          <span>{CONFIDENCE_LABEL[solution.confidence]}</span>
        </p>

        {pareto.length > 1 || activeChip !== null ? (
          <fieldset className="pareto-row" aria-label="Paradas disponibles">
            {pareto.length > 1
              ? pareto.map((step) => {
                  const active = activeChip === step.stops;
                  return (
                    <button
                      key={step.stops}
                      type="button"
                      className={cn("pareto-chip", active && "is-active")}
                      aria-pressed={active}
                      onClick={() =>
                        setMaxStops(
                          active ? null : (step.stops as 1 | 2 | 3 | 4),
                        )
                      }
                    >
                      <span className="pareto-chip-main">
                        {step.stops} parada{step.stops === 1 ? "" : "s"}
                      </span>
                      <span className="pareto-chip-meta">
                        {step.covered}/{step.total}
                      </span>
                    </button>
                  );
                })
              : null}
            {activeChip !== null ? (
              <button
                type="button"
                className="pareto-chip"
                aria-pressed={false}
                onClick={() => setMaxStops(null)}
              >
                <span className="pareto-chip-main">Auto</span>
                <span className="pareto-chip-meta">mínimo</span>
              </button>
            ) : null}
          </fieldset>
        ) : null}

        {solution.stops.length > 0 ? (
          <>
            <p className="plan-note">
              {solution.covered.length}/{wantTotal} perfumes ·{" "}
              {solution.stops.length} parada
              {solution.stops.length === 1 ? "" : "s"} · ≈ {solution.etaMin} min
              · {solution.pathKm.toFixed(1)} km
            </p>
            <ol className="step-list">
              {solution.stops.map((stop, index) => (
                <li className="step" key={stop.store.id}>
                  <span className="step-num">{index + 1}</span>
                  <span className="step-body">
                    <span className="step-store">{stop.store.shortName}</span>
                    <span className="step-meta"> · {stop.store.district}</span>
                    <span className="step-items">
                      {stop.items.map((item) => {
                        const perfume = catalogById[item.perfumeId];
                        const meta = AVAILABILITY_META[item.availability];
                        const price = item.best50 ?? item.best100;
                        return (
                          <span
                            className={cn("avail", meta.tone)}
                            key={item.perfumeId}
                            title={
                              item.substituteLabel
                                ? `${meta.label}: ${item.substituteLabel}`
                                : meta.label
                            }
                          >
                            <span aria-hidden="true">{meta.glyph}</span>
                            {perfume ? perfume.shortName : item.perfumeId}
                            {price ? (
                              <span className="step-meta">
                                {" "}
                                {formatMoney(price.amount, cityPack.currency)}
                              </span>
                            ) : null}
                          </span>
                        );
                      })}
                    </span>
                  </span>
                </li>
              ))}
            </ol>
          </>
        ) : (
          <p className="plan-note">
            {wantTotal === 0
              ? "Elige favoritos para generar tu lista y el recorrido."
              : "Ninguna tienda del pack cubre tu lista con los filtros actuales."}
          </p>
        )}

        {solution.uncoverable.length > 0 ? (
          <p className="plan-note">
            Sin oferta en Lima:{" "}
            {solution.uncoverable
              .map((id) => catalogById[id]?.shortName ?? id)
              .join(", ")}
            .
          </p>
        ) : null}

        {solution.upgrade ? (
          <p className="plan-note">{solution.upgrade.note}</p>
        ) : null}

        <div className="plan-toggles">
          <Toggle
            checked={includeConsultar}
            onChange={setIncludeConsultar}
            label='Incluir "Consultar"'
            hint="Tiendas que no publican stock"
          />
          <Toggle
            checked={includeAlternativas}
            onChange={setIncludeAlternativas}
            label='Incluir "Alternativas"'
            hint="Sustitutos declarados por la tienda"
          />
          <Toggle
            checked={returnToOrigin}
            onChange={setReturnToOrigin}
            label="Volver al punto de partida"
            hint="Ida y vuelta"
          />
        </div>

        <div className="plan-footer">
          <a
            className="btn btn-primary btn-block"
            href={routeUrl}
            target="_blank"
            rel="noreferrer noopener"
            aria-disabled={solution.stops.length === 0}
            onClick={(event) => {
              if (solution.stops.length === 0) event.preventDefault();
            }}
          >
            Abrir recorrido en Google Maps
            <ArrowUpRight size={14} aria-hidden="true" />
          </a>
          <Link
            href={
              solution.covered[0]
                ? `/mapa/?perfume=${solution.covered[0]}`
                : "/mapa/"
            }
            className="btn btn-quiet btn-block"
            onClick={() => setMapPerfume(solution.covered[0] ?? null)}
          >
            Ver tiendas en el mapa
          </Link>
        </div>
      </section>
    </div>
  );
}
