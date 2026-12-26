"use client";

import { AVAILABILITY_META } from "@/copy/es";

const ITEMS = [
  {
    label: "Zona",
    hint: "Precio de arranque 50 / 100 ml",
    swatch: "var(--ink)",
    shape: "pill",
  },
  {
    label: "Tienda",
    hint: "Precio exacto por tamaño",
    swatch: "var(--accent)",
    shape: "pill",
  },
  {
    label: "Frasco",
    hint: "Frascos esparcidos con radio",
    swatch: "var(--plum)",
    shape: "dot",
  },
  {
    label: "Ruta",
    hint: "Set Cover: mínimo de paradas",
    swatch: "var(--accent)",
    shape: "line",
  },
] as const;

export function Legend() {
  return (
    <div
      style={{ boxShadow: "var(--shadow-1)" }}
      className="flex flex-col gap-1.5 rounded-[var(--radius-m)] border border-line bg-surface/94 px-2.5 py-2 backdrop-blur"
    >
      <p className="text-[9px] font-semibold uppercase tracking-[0.16em] text-ink-3">
        Leyenda
      </p>
      <ul className="flex flex-col gap-1">
        {ITEMS.map((item) => (
          <li
            key={item.label}
            className="flex items-center gap-2 text-[10.5px] text-ink-2"
          >
            {item.shape === "line" ? (
              <span
                aria-hidden="true"
                style={{ backgroundColor: item.swatch }}
                className="h-[2px] w-4 rounded-full"
              />
            ) : (
              <span
                aria-hidden="true"
                style={{
                  backgroundColor:
                    item.shape === "dot" ? item.swatch : "transparent",
                  borderColor: item.swatch,
                  borderRadius: item.shape === "dot" ? "999px" : "4px",
                }}
                className="h-2.5 w-2.5 shrink-0 border-[1.5px]"
              />
            )}
            <span className="font-medium text-ink">{item.label}</span>
            <span className="text-ink-3">{item.hint}</span>
          </li>
        ))}
      </ul>
      <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 border-t border-line pt-1.5">
        {Object.values(AVAILABILITY_META).map((meta) => (
          <span
            key={meta.label}
            className="font-price text-[10px]"
            style={{
              color:
                meta.tone === "ok"
                  ? "var(--ok)"
                  : meta.tone === "warn"
                    ? "var(--warn)"
                    : "var(--alt)",
            }}
          >
            {meta.glyph} {meta.label}
          </span>
        ))}
      </div>
    </div>
  );
}
