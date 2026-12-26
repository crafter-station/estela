"use client";

import {
  Clock,
  ExternalLink,
  MapPin,
  MessageCircle,
  Navigation,
  Sparkles,
  X,
} from "lucide-react";
import { type ReactNode, useEffect } from "react";

import { AVAILABILITY_META } from "@/copy/es";
import type { CityPack, Perfume, SizeMode, Store } from "@/data/types";

import {
  directionsHref,
  distanceKm,
  etaMinutes,
  formatAmount,
  formatKm,
  formatMinutes,
  formatPerMlAmount,
  type LatLon,
  lookupPerfume,
  priceSizeLabel,
  safeHref,
  sourceLabel,
  wazeHref,
  whatsappHref,
} from "./helpers";

export interface StoreDrawerProps {
  store: Store;
  pack: CityPack;
  origin: (LatLon & { label?: string }) | null;
  omitOrigin?: boolean;
  returnToOrigin?: boolean;
  size: SizeMode;
  want: string[];
  catalogById: Map<string, Perfume> | Record<string, Perfume> | undefined;
  stepNumber?: number | null;
  onToggleWant: (perfumeId: string) => void;
  onSpread: () => void;
  onClose: () => void;
}

function ActionLink({
  href,
  label,
  icon,
}: {
  href: string;
  label: string;
  icon: ReactNode;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-1 rounded-full border border-line px-2 py-1 text-[10.5px] font-medium text-ink-2 transition-colors hover:border-accent hover:text-ink"
    >
      {icon}
      <span>{label}</span>
    </a>
  );
}

export function StoreDrawer({
  store,
  pack,
  origin,
  omitOrigin = false,
  returnToOrigin = false,
  size,
  want,
  catalogById,
  stepNumber,
  onToggleWant,
  onSpread,
  onClose,
}: StoreDrawerProps) {
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const km = origin ? distanceKm(origin, store) : null;
  const minutes = km === null ? null : etaMinutes(km, pack);
  const maps = origin
    ? directionsHref(origin, [store], { omitOrigin, returnToOrigin })
    : null;
  const waze = wazeHref(store);
  const whatsapp = whatsappHref(store.contact?.whatsapp);
  const web = safeHref(store.contact?.web);
  const instagram = safeHref(store.contact?.instagram);

  return (
    <aside
      aria-label={`Detalle de tienda ${store.name}`}
      style={{ boxShadow: "var(--shadow-2)" }}
      className="absolute inset-y-3 right-3 z-30 flex w-[min(392px,calc(100%-1.5rem))] flex-col overflow-hidden rounded-[var(--radius-l)] border border-line bg-surface"
    >
      <header className="flex flex-col gap-1 border-b border-line px-4 pb-3 pt-3.5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[9.5px] font-semibold uppercase tracking-[0.16em] text-ink-3">
              {stepNumber
                ? `Parada ${stepNumber}`
                : (store.chain ?? store.category)}
            </p>
            <h2 className="truncate font-serif text-[19px] leading-snug text-ink">
              {store.name}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar detalle de tienda"
            className="rounded-full border border-line p-1 text-ink-3 transition-colors hover:text-ink"
          >
            <X size={14} />
          </button>
        </div>
        <p className="flex items-start gap-1.5 text-[11px] leading-snug text-ink-2">
          <MapPin size={12} className="mt-[2px] shrink-0 text-ink-3" />
          <span>
            {store.district} · {store.address}
          </span>
        </p>
        {store.hours ? (
          <p className="flex items-start gap-1.5 text-[11px] text-ink-3">
            <Clock size={12} className="mt-[2px] shrink-0" />
            <span>{store.hours}</span>
          </p>
        ) : null}
        <div className="mt-1 flex items-center gap-2 font-price text-[11px] text-ink-2">
          <span>{km === null ? "Origen sin definir" : formatKm(km)}</span>
          <span className="text-ink-3">·</span>
          <span>{minutes === null ? "—" : formatMinutes(minutes)}</span>
          <span className="text-ink-3">·</span>
          <span className="text-ink-3">{store.offers.length} ofertas</span>
        </div>
      </header>

      <div className="flex flex-wrap items-center gap-1.5 border-b border-line px-4 py-2.5">
        {maps ? (
          <ActionLink
            href={maps}
            label="Google Maps"
            icon={<Navigation size={11} />}
          />
        ) : null}
        {waze ? (
          <ActionLink
            href={waze}
            label="Waze"
            icon={<Navigation size={11} />}
          />
        ) : null}
        {whatsapp ? (
          <ActionLink
            href={whatsapp}
            label="WhatsApp"
            icon={<MessageCircle size={11} />}
          />
        ) : null}
        {web ? (
          <ActionLink
            href={web}
            label="Web"
            icon={<ExternalLink size={11} />}
          />
        ) : null}
        {instagram ? (
          <ActionLink
            href={instagram}
            label="Instagram"
            icon={<ExternalLink size={11} />}
          />
        ) : null}
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-3">
        <ul className="flex flex-col gap-2.5">
          {store.offers.map((offer) => {
            const perfume = lookupPerfume(catalogById, offer.perfumeId);
            const meta = AVAILABILITY_META[offer.availability];
            const prices = [...offer.prices]
              .sort((a, b) => a.sizeMl - b.sizeMl)
              .reduce<typeof offer.prices>((list, price) => {
                const existing = list.find(
                  (item) => item.sizeMl === price.sizeMl,
                );
                if (!existing) list.push(price);
                else if (price.amount < existing.amount)
                  list[list.indexOf(existing)] = price;
                return list;
              }, []);
            const largest =
              prices.length > 0 ? prices[prices.length - 1] : null;
            const source = largest?.source;
            const listed = want.includes(offer.perfumeId);
            const isAlternative =
              offer.availability === "alternativa" && Boolean(offer.substitute);
            return (
              <li
                key={`${offer.perfumeId}-${offer.availability}`}
                className="flex flex-col gap-1"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate text-[12.5px] font-semibold text-ink">
                      {perfume?.shortName ?? offer.perfumeId}
                    </p>
                    <p className="truncate text-[10.5px] text-ink-3">
                      {perfume
                        ? `${perfume.brand} · ${perfume.concentration}`
                        : "Perfume"}
                      {offer.tester ? " · tester" : ""}
                    </p>
                  </div>
                  <span
                    className="shrink-0 rounded-full border px-1.5 py-[1px] font-price text-[9.5px]"
                    style={{
                      color:
                        meta.tone === "ok"
                          ? "var(--ok)"
                          : meta.tone === "warn"
                            ? "var(--warn)"
                            : "var(--alt)",
                      borderColor:
                        meta.tone === "ok"
                          ? "var(--ok)"
                          : meta.tone === "warn"
                            ? "var(--warn)"
                            : "var(--alt)",
                    }}
                  >
                    {meta.glyph} {meta.label}
                  </span>
                </div>
                {isAlternative && offer.substitute ? (
                  <p className="text-[10.5px] font-medium text-[var(--alt)]">
                    ≈ Alternativa: {offer.substitute.label}
                  </p>
                ) : null}
                {prices.length > 0 ? (
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 font-price text-[11px] text-ink">
                    {prices.map((price) => {
                      const emphasized =
                        size === "both" || size === price.sizeMl;
                      return (
                        <span
                          key={price.sizeMl}
                          className={emphasized ? "text-ink" : "text-ink-2"}
                        >
                          {priceSizeLabel(price.sizeMl)}{" "}
                          <strong className="font-semibold">
                            {formatAmount(price.amount, pack.currency)}
                          </strong>
                        </span>
                      );
                    })}
                    {largest ? (
                      <span className="text-ink-3">
                        {formatPerMlAmount(
                          largest.amount,
                          largest.sizeMl,
                          pack.currency,
                        )}
                      </span>
                    ) : null}
                  </div>
                ) : (
                  <p className="font-price text-[11px] text-ink-2">
                    {isAlternative ? "≈ Alternativa · Consultar" : "Consultar"}
                  </p>
                )}
                {isAlternative && prices.length > 0 ? (
                  <p className="text-[10px] text-ink-3">
                    Precio del sustituto, no del perfume original.
                  </p>
                ) : null}
                {offer.note ? (
                  <p className="text-[10.5px] text-ink-3">{offer.note}</p>
                ) : null}
                <div className="flex items-center justify-between gap-2 text-[10px] text-ink-3">
                  <span>
                    {source
                      ? `${sourceLabel(source.kind)} · ${source.checkedAt}`
                      : "Sin fuente"}
                    {source?.url ? (
                      <>
                        {" · "}
                        <a
                          href={safeHref(source.url) ?? "#"}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="underline decoration-line-strong underline-offset-2 hover:text-ink"
                        >
                          ver
                        </a>
                      </>
                    ) : null}
                  </span>
                  <button
                    type="button"
                    onClick={() => onToggleWant(offer.perfumeId)}
                    aria-pressed={listed}
                    className="rounded-full border border-line px-1.5 py-[1px] text-[9.5px] font-medium text-ink-2 transition-colors hover:border-accent hover:text-ink"
                  >
                    {listed ? "En mi lista" : "Quiero probar"}
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      </div>

      <footer className="border-t border-line px-4 py-2.5">
        <button
          type="button"
          onClick={onSpread}
          className="inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-ink px-3 py-1.5 text-[11.5px] font-semibold text-bg transition-opacity hover:opacity-90"
        >
          <Sparkles size={12} />
          Esparcir frascos
        </button>
      </footer>
    </aside>
  );
}
