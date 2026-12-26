import { readFileSync } from "node:fs";
import { join, resolve } from "node:path";

const CSS_PATH = join(
  resolve(import.meta.dir, ".."),
  "src",
  "app",
  "globals.css",
);
const MIN_RATIO = 4.5;

const TEXT_TOKENS = [
  "ink",
  "ink-2",
  "ink-3",
  "accent",
  "plum",
  "ok",
  "warn",
  "alt",
];
const SURFACE_TOKENS = [
  "bg",
  "surface",
  "surface-2",
  "sunken",
  "accent-soft",
  "plum-soft",
  "pin-bg",
  "q-cn",
  "q-fn",
  "q-cd",
  "q-fd",
];
const EXPLICIT_PAIRS: Array<[string, string]> = [
  ["on-accent", "accent"],
  ["pin-ink", "pin-bg"],
];

type Palette = Record<string, string>;

function parseBlock(css: string, marker: string): Palette {
  const start = css.indexOf(marker);
  if (start < 0)
    throw new Error(`No se encontro el bloque ${marker} en globals.css`);
  const open = css.indexOf("{", start);
  const close = css.indexOf("}", open);
  if (open < 0 || close < 0) throw new Error(`Bloque ${marker} mal formado`);
  const body = css.slice(open + 1, close);
  const palette: Palette = {};
  for (const match of body.matchAll(
    /--([a-z0-9-]+)\s*:\s*(#[0-9a-fA-F]{6})/g,
  )) {
    palette[match[1]] = match[2];
  }
  return palette;
}

function channel(value: number): number {
  const normalized = value / 255;
  return normalized <= 0.03928
    ? normalized / 12.92
    : ((normalized + 0.055) / 1.055) ** 2.4;
}

function luminance(hex: string): number {
  const clean = hex.replace("#", "");
  const r = Number.parseInt(clean.slice(0, 2), 16);
  const g = Number.parseInt(clean.slice(2, 4), 16);
  const b = Number.parseInt(clean.slice(4, 6), 16);
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

function contrast(a: string, b: string): number {
  const first = luminance(a);
  const second = luminance(b);
  const lighter = Math.max(first, second);
  const darker = Math.min(first, second);
  return (lighter + 0.05) / (darker + 0.05);
}

const css = readFileSync(CSS_PATH, "utf8");
const themes: Array<{ name: string; palette: Palette }> = [
  { name: "light", palette: parseBlock(css, '[data-theme="light"]') },
  { name: "dark", palette: parseBlock(css, '[data-theme="dark"]') },
];

const failures: string[] = [];
let checked = 0;

for (const theme of themes) {
  const pairs: Array<[string, string]> = [...EXPLICIT_PAIRS];
  for (const text of TEXT_TOKENS) {
    for (const surface of SURFACE_TOKENS) pairs.push([text, surface]);
  }

  for (const [textToken, surfaceToken] of pairs) {
    const text = theme.palette[textToken];
    const surface = theme.palette[surfaceToken];
    if (!text || !surface) {
      failures.push(
        `${theme.name}: falta el token ${!text ? textToken : surfaceToken}`,
      );
      continue;
    }
    checked += 1;
    const ratio = contrast(text, surface);
    if (ratio < MIN_RATIO) {
      failures.push(
        `${theme.name}: ${textToken} sobre ${surfaceToken} = ${ratio.toFixed(2)}:1 (< ${MIN_RATIO}:1)`,
      );
    }
  }
}

if (failures.length > 0) {
  for (const failure of failures) console.error(failure);
  console.error(
    `\n${failures.length} par(es) de contraste por debajo de ${MIN_RATIO}:1`,
  );
  process.exit(1);
}

console.log(
  `contraste ok: ${checked} pares texto/superficie por encima de ${MIN_RATIO}:1 en light y dark`,
);
