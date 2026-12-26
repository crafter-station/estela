import { bottleGlyphSvgString } from "@/components/bottle/BottleGlyph";
import type { Perfume, Store, Zone } from "@/data/types";
import { escapeHtml, safeBottleImageSrc } from "@/engine/escape";
import type { PinLabel } from "../helpers";

function text(value: unknown): string {
  if (value === null || value === undefined) return "";
  return escapeHtml(String(value));
}

function attr(value: unknown): string {
  return text(value).replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

function bottleVisualMarkup(
  perfume: Perfume | null | undefined,
  size: number,
): string {
  if (!perfume) return "";
  const safeSrc = safeBottleImageSrc(perfume.image?.src);
  if (safeSrc) {
    return `<img src="${attr(safeSrc)}" alt="" width="${size}" height="${size}" referrerpolicy="no-referrer" style="width:${size}px;height:${size}px;object-fit:contain;display:block" loading="lazy" decoding="async" />`;
  }
  try {
    return bottleGlyphSvgString(perfume.bottle, size);
  } catch {
    return "";
  }
}

function offerWord(count: number): string {
  return count === 1 ? "1 oferta" : `${count} ofertas`;
}

const CATEGORY_CLASS: Record<Store["category"], string> = {
  hub: "cat-hub",
  nicho: "cat-nicho",
  diseñador: "cat-disenador",
  boutique: "cat-boutique",
};

const GLYPH_SLOT =
  "display:inline-flex;align-items:center;justify-content:center;flex:0 0 auto";
const PIN_GLYPH_CIRCLE =
  "display:inline-flex;align-items:center;justify-content:center;flex:0 0 auto;width:28px;height:28px;border-radius:999px;background:var(--surface-2);box-shadow:inset 0 0 0 1px rgba(28,26,23,0.12);overflow:hidden;padding:2px";
const PIN_COPY =
  "display:flex;flex-direction:column;justify-content:center;flex:1 1 auto;min-width:0;line-height:1.2;gap:1px";
const PIN_LINE_1 =
  "font-size:9.5px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis";
const PIN_LINE_2 =
  "font-size:9px;opacity:0.78;white-space:nowrap;overflow:hidden;text-overflow:ellipsis";
const PIN_COUNT =
  "flex:0 0 auto;display:inline-flex;align-items:center;justify-content:center;min-width:15px;height:15px;padding:0 3px;border-radius:999px;font-family:var(--font-mono);font-size:8.5px;font-weight:700;background:color-mix(in srgb, var(--bg) 20%, transparent)";

export function renderOriginPinHtml(label: string): string {
  return `<div class="estela-pin estela-pin-origin" data-origin-pin="true">
  <span class="estela-pin-wrap">
    <span class="node-pulse" style="position:absolute;width:34px;height:34px;border-radius:999px;border:2px solid var(--accent);background:color-mix(in srgb, var(--accent) 18%, transparent)"></span>
    <span style="width:16px;height:16px;border-radius:999px;background:var(--accent);border:3px solid var(--surface);box-shadow:var(--shadow-2)"></span>
    <span class="estela-pin-tag">${text(label)}</span>
  </span>
</div>`;
}

export function renderZonePinHtml(
  zone: Zone,
  count: number,
  min50Text: string,
  min100Text: string,
  heroPerfume: Perfume | null | undefined,
): string {
  const hero = bottleVisualMarkup(heroPerfume, 30);
  const prices = [
    min50Text ? `50 ml ${min50Text}` : "",
    min100Text ? `100 ml ${min100Text}` : "",
  ]
    .filter(Boolean)
    .join(" · ");
  return `<button type="button" class="estela-pin estela-zone-pill" data-zone-id="${attr(zone.id)}" aria-label="${attr(`${zone.name}: ${count} tiendas`)}">
  <span style="${GLYPH_SLOT};width:32px;height:32px;border-radius:999px;background:rgba(255,255,255,0.12);padding:2px">${hero || `<span style="width:9px;height:9px;border-radius:999px;background:var(--accent)"></span>`}</span>
  <span style="display:flex;flex-direction:column;line-height:1.16;align-items:flex-start;gap:1px">
    <span style="font-family:var(--font-serif);font-size:12.5px;font-weight:600;letter-spacing:0.01em">${text(zone.name)}</span>
    ${prices ? `<span class="font-price" style="font-size:9.5px;opacity:0.84">${text(prices)}</span>` : ""}
  </span>
  <span class="font-price" style="display:inline-flex;align-items:center;font-size:10px;background:color-mix(in srgb, var(--bg) 22%, transparent);border-radius:999px;padding:1px 6px">${text(count)}</span>
</button>`;
}

export function renderStorePinHtml(
  store: Store,
  label: PinLabel,
  perfume: Perfume | null | undefined,
  offerCount: number,
  stepNum: number | null,
  isHub: boolean,
): string {
  const classes = [
    "estela-pin",
    "estela-pin-store",
    CATEGORY_CLASS[store.category] ?? "cat-boutique",
    isHub ? "is-hub" : "",
    stepNum ? "is-route" : "",
  ]
    .filter(Boolean)
    .join(" ");
  const step =
    typeof stepNum === "number" && stepNum > 0
      ? `<span class="estela-pin-step">${text(stepNum)}</span>`
      : "";
  const visual = bottleVisualMarkup(perfume, 24);
  const count =
    offerCount > 0
      ? `<span style="${PIN_COUNT}" aria-hidden="true">${text(offerCount)}</span>`
      : "";
  const second = label.line2
    ? `<span class="font-price" style="${PIN_LINE_2}">${text(label.line2)}</span>`
    : "";
  const spoken = [label.line1, label.line2, offerWord(offerCount)]
    .filter(Boolean)
    .join(" · ");
  return `<button type="button" class="${classes}" data-store-id="${attr(store.id)}" data-action="open-store" aria-label="${attr(`${store.shortName}: ${spoken}`)}">
  <span class="estela-pin-wrap">
    <span class="estela-store-pill">
      <span style="${PIN_GLYPH_CIRCLE}">${visual || `<span style="width:5px;height:5px;border-radius:999px;background:var(--accent)"></span>`}</span>
      <span style="${PIN_COPY}">
        <span style="${PIN_LINE_1}">${text(label.line1)}</span>
        ${second}
      </span>
      ${count}
      ${step}
    </span>
    <span class="estela-pin-tail"></span>
    <span class="estela-pin-tag">${text(store.shortName)}</span>
  </span>
</button>`;
}

export function renderSpiderPinHtml(
  perfume: Perfume,
  priceText: string,
  isFav: boolean,
  isFocused: boolean,
): string {
  const classes = ["estela-spider-pill", isFocused ? "is-focus" : ""]
    .filter(Boolean)
    .join(" ");
  const fav = isFav
    ? `<span aria-hidden="true" style="font-size:9px;color:var(--plum);line-height:1">♥</span>`
    : "";
  return `<button type="button" class="${classes}" data-perfume-id="${attr(perfume.id)}" data-action="focus-perfume" aria-label="${attr(`${perfume.shortName}: ${priceText || "sin precio"}`)}">
  <span style="${GLYPH_SLOT};width:26px;height:26px;border-radius:999px;background:var(--surface-2);padding:2px">${bottleVisualMarkup(perfume, 22)}</span>
  <span style="display:flex;flex-direction:column;line-height:1.1;align-items:flex-start;gap:1px">
    <span style="font-size:10.5px;font-weight:600;max-width:132px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${text(perfume.shortName)}</span>
    <span class="font-price" style="font-size:9px;opacity:0.78;white-space:nowrap">${text(priceText || "consultar")}</span>
  </span>
  ${fav}
</button>`;
}
