"use client";

import { Plus, Search, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { BottleThumb } from "@/components/bottle/BottleThumb";
import { AffinityMeter } from "@/components/ui/AffinityMeter";
import { cn } from "@/lib/cn";
import { useEstela } from "@/state/store";

interface FavoritesPickerProps {
  label?: string;
  className?: string;
}

export function FavoritesPicker({
  label = "Editar",
  className,
}: FavoritesPickerProps) {
  const { catalog, favorites, toggleFavorite, affinity } = useEstela();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!open) return;
    setQuery("");
    const focusTimer = setTimeout(() => inputRef.current?.focus(), 40);
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      clearTimeout(focusTimer);
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [open]);

  const bucketById = useMemo(() => {
    const map = new Map<string, (typeof affinity.ranked)[number]["bucket"]>();
    for (const item of affinity.ranked) map.set(item.perfume.id, item.bucket);
    return map;
  }, [affinity.ranked]);

  const results = useMemo(() => {
    const term = query.trim().toLowerCase();
    const rows = catalog
      .map((perfume) => ({
        perfume,
        picked: favorites.includes(perfume.id),
        bucket: bucketById.get(perfume.id) ?? null,
      }))
      .filter((row) => {
        if (!term) return true;
        const haystack =
          `${row.perfume.brand} ${row.perfume.name} ${row.perfume.shortName}`.toLowerCase();
        return haystack.includes(term);
      });
    return rows.sort((a, b) => {
      if (a.picked !== b.picked) return a.picked ? -1 : 1;
      return a.perfume.name.localeCompare(b.perfume.name, "es");
    });
  }, [catalog, query, favorites, bucketById]);

  return (
    <>
      <button
        type="button"
        className={cn("btn btn-quiet btn-sm", className)}
        onClick={() => setOpen(true)}
      >
        {label}
      </button>
      {open ? (
        <div
          className="dialog-backdrop"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setOpen(false);
          }}
        >
          <div
            className="dialog"
            role="dialog"
            aria-modal="true"
            aria-label="Elegir favoritos"
          >
            <div className="dialog-head">
              <div>
                <h2 className="dialog-title">Tu estela</h2>
                <p className="plan-note">
                  Elige entre 3 y 6 perfumes que ya conoces.
                </p>
              </div>
              <button
                type="button"
                className="icon-btn"
                onClick={() => setOpen(false)}
                aria-label="Cerrar"
              >
                <X size={15} aria-hidden="true" />
              </button>
            </div>

            <label className="search-field">
              <Search size={14} aria-hidden="true" />
              <input
                ref={inputRef}
                type="search"
                value={query}
                placeholder="Buscar marca o perfume"
                onChange={(event) => setQuery(event.currentTarget.value)}
              />
            </label>

            <div className="dialog-body">
              {results.map((row) => (
                <button
                  key={row.perfume.id}
                  type="button"
                  className={cn("picker-row", row.picked && "is-picked")}
                  aria-pressed={row.picked}
                  onClick={() => toggleFavorite(row.perfume.id)}
                >
                  <span className="picker-glyph">
                    <BottleThumb perfume={row.perfume} size={28} />
                  </span>
                  <span className="picker-copy">
                    <span className="picker-name">{row.perfume.name}</span>
                    <span className="picker-meta">
                      {row.perfume.brand} · {row.perfume.concentration}
                    </span>
                  </span>
                  {row.bucket ? <AffinityMeter bucket={row.bucket} /> : null}
                  {row.picked ? (
                    <span className="picker-meta">En tu estela</span>
                  ) : (
                    <Plus size={14} aria-hidden="true" />
                  )}
                </button>
              ))}
              {results.length === 0 ? (
                <p className="plan-note">Sin coincidencias.</p>
              ) : null}
            </div>

            <div className="dialog-foot">
              <span>
                {favorites.length}/6 favoritos
                {favorites.length < 3
                  ? ` · faltan ${3 - favorites.length}`
                  : ""}
              </span>
              <button
                type="button"
                className="btn btn-dark btn-sm"
                onClick={() => setOpen(false)}
              >
                Listo
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
