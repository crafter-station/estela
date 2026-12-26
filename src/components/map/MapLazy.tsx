"use client";

import dynamic from "next/dynamic";

const MapView = dynamic(() => import("./MapView.client"), {
  ssr: false,
  loading: () => <MapSkeleton />,
});

function MapSkeleton() {
  return (
    <div className="absolute inset-0 flex flex-col justify-between bg-surface px-5 py-5">
      <div className="flex items-start justify-between gap-3">
        <div className="h-8 w-52 animate-pulse rounded-full bg-surface-2" />
        <div className="h-8 w-40 animate-pulse rounded-full bg-surface-2" />
      </div>
      <div className="flex flex-col items-center gap-2 text-center">
        <p className="font-serif text-[15px] leading-snug text-ink-2">
          Preparando el mapa
        </p>
        <p className="max-w-[26ch] text-[11px] leading-relaxed text-ink-3">
          Cargando las tiendas, sus frascos y la ruta con menos paradas.
        </p>
        <span className="mt-1 h-px w-16 bg-line-strong" />
      </div>
      <div className="flex items-end justify-between gap-3">
        <div className="h-16 w-44 animate-pulse rounded-[var(--radius-m)] bg-surface-2/80" />
        <div className="h-8 w-24 animate-pulse rounded-full bg-surface-2" />
      </div>
    </div>
  );
}

export function MapLazy() {
  return (
    <div className="relative h-full w-full overflow-hidden rounded-[var(--radius-l)] border border-line bg-surface">
      <MapView />
    </div>
  );
}

export default MapLazy;
