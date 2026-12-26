"use client";

import { useId } from "react";
import type { BottleGlyphSpec } from "@/data/types";
import { cn } from "@/lib/cn";

type Silhouette = BottleGlyphSpec["silhouette"];
type CapShape = BottleGlyphSpec["capShape"];

export interface GlyphBox {
  left: number;
  right: number;
  top: number;
  bottom: number;
}

interface SilhouetteDef {
  body: string;
  box: GlyphBox;
  facets?: string[];
  narrowNeck?: boolean;
  liquidRatio?: number;
}

const TOP = 130;

const SILHOUETTES: Record<Silhouette, SilhouetteDef> = {
  flacon: {
    body: "M26 60 C26 42 37 34 50 34 C63 34 74 42 74 60 V112 C74 123 68 130 58 130 H42 C32 130 26 123 26 112 Z",
    box: { left: 26, right: 74, top: 34, bottom: TOP },
    liquidRatio: 0.44,
  },
  column: {
    body: "M34 38 H66 V122 C66 127 62 130 57 130 H43 C38 130 34 127 34 122 Z",
    box: { left: 34, right: 66, top: 34, bottom: TOP },
    liquidRatio: 0.46,
  },
  faceted: {
    body: "M38 34 H62 L74 52 V112 L62 130 H38 L26 112 V52 Z",
    box: { left: 26, right: 74, top: 34, bottom: TOP },
    facets: ["M38 34 L50 52 L62 34", "M38 130 L50 110 L62 130", "M50 52 V110"],
    liquidRatio: 0.44,
  },
  orb: {
    body: "M50 42 C66 42 80 62 80 88 C80 114 67 130 50 130 C33 130 20 114 20 88 C20 62 34 42 50 42 Z",
    box: { left: 20, right: 80, top: 42, bottom: TOP },
    liquidRatio: 0.42,
  },
  block: {
    body: "M26 50 H74 C78 50 80 53 80 57 V120 C80 126 74 130 66 130 H34 C26 130 20 126 20 120 V57 C20 53 22 50 26 50 Z",
    box: { left: 20, right: 80, top: 50, bottom: TOP },
    liquidRatio: 0.4,
  },
  butterfly: {
    body: "M34 40 H66 C70 40 72 43 71 48 L65 76 C64 82 62 86 60 90 L70 114 C72 121 66 130 56 130 H44 C34 130 28 121 30 114 L40 90 C38 86 36 82 35 76 L29 48 C28 43 30 40 34 40 Z",
    box: { left: 24, right: 76, top: 40, bottom: TOP },
    liquidRatio: 0.42,
  },
  drop: {
    body: "M50 34 C56 52 78 70 78 94 C78 116 65 130 50 130 C35 130 22 116 22 94 C22 70 44 52 50 34 Z",
    box: { left: 22, right: 78, top: 34, bottom: TOP },
    narrowNeck: true,
    liquidRatio: 0.46,
  },
};

const CAP_HEIGHTS: Record<CapShape, number> = {
  cube: 18,
  dome: 21,
  tall: 25,
  flat: 8,
  ornate: 20,
};

const CAP_HALF_WIDTH: Record<CapShape, number> = {
  cube: 11,
  dome: 12,
  tall: 9,
  flat: 16,
  ornate: 12,
};

function capPath(shape: CapShape, cx: number, bottom: number): string {
  const h = CAP_HEIGHTS[shape];
  const w = CAP_HALF_WIDTH[shape];
  const top = bottom - h;
  switch (shape) {
    case "cube":
      return `M${cx - w} ${top + 2} C${cx - w} ${top} ${cx - w + 2} ${top} ${cx - w + 3} ${top} H${cx + w - 3} C${cx + w - 2} ${top} ${cx + w} ${top} ${cx + w} ${top + 2} V${bottom} H${cx - w} Z`;
    case "dome":
      return `M${cx - w} ${bottom} C${cx - w} ${top + 4} ${cx - 6} ${top} ${cx} ${top} C${cx + 6} ${top} ${cx + w} ${top + 4} ${cx + w} ${bottom} Z`;
    case "tall":
      return `M${cx - w} ${top + 1} C${cx - w} ${top} ${cx - w + 1} ${top} ${cx - w + 2} ${top} H${cx + w - 2} C${cx + w - 1} ${top} ${cx + w} ${top} ${cx + w} ${top + 1} V${bottom} H${cx - w} Z`;
    case "flat":
      return `M${cx - w} ${top + 1} C${cx - w} ${top} ${cx - w + 1} ${top} ${cx - w + 2} ${top} H${cx + w - 2} C${cx + w - 1} ${top} ${cx + w} ${top} ${cx + w} ${top + 1} V${bottom - 3} H${cx - w} Z`;
    case "ornate":
      return `M${cx - w} ${bottom} V${top + 9} L${cx - 6} ${top + 5} L${cx} ${top} L${cx + 6} ${top + 5} L${cx + w} ${top + 9} V${bottom} Z`;
  }
}

export interface GlyphParts {
  box: GlyphBox;
  bodyPath: string;
  capPath: string;
  neckPath: string;
  facets: string[];
  capTop: number;
  capBottom: number;
  liquidTop: number;
  liquidBottom: number;
  highlightX: number;
  highlightTop: number;
  labelRect: { x: number; y: number; w: number; h: number } | null;
}

export function buildGlyphParts(
  spec: BottleGlyphSpec,
  withLabel: boolean,
): GlyphParts {
  const def = SILHOUETTES[spec.silhouette];
  const { left, right, top, bottom } = def.box;
  const capBottom = top - 4;
  const capTop = capBottom - CAP_HEIGHTS[spec.capShape];
  const liquidRatio = def.liquidRatio ?? 0.44;
  const liquidTop = Math.round(top + (bottom - top) * liquidRatio);
  const width = right - left;
  const labelW = Math.round(width * 0.56);
  const neck = def.narrowNeck
    ? `M46 ${capBottom} H54 L55 ${top} H45 Z`
    : `M43 ${capBottom} H57 L59 ${top} H41 Z`;
  return {
    box: def.box,
    bodyPath: def.body,
    capPath: capPath(spec.capShape, 50, capBottom),
    neckPath: neck,
    facets: def.facets ?? [],
    capTop,
    capBottom,
    liquidTop,
    liquidBottom: bottom,
    highlightX: Math.round(left + width * 0.22),
    highlightTop: top + 14,
    labelRect: withLabel
      ? {
          x: 50 - Math.round(labelW / 2),
          y: Math.round(top + (bottom - top) * 0.46),
          w: labelW,
          h: 20,
        }
      : null,
  };
}

const GLASS_FILL: Record<BottleGlyphSpec["glass"], number> = {
  clear: 0.06,
  frosted: 0.24,
  tinted: 0.1,
};

interface GlyphProps {
  bottle: BottleGlyphSpec;
  size?: number;
  className?: string;
  title?: string;
  showLabel?: boolean;
}

export function BottleGlyph({
  bottle,
  size = 96,
  className,
  title,
  showLabel = false,
}: GlyphProps) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const parts = buildGlyphParts(bottle, showLabel);
  const liquidId = `liquid${uid}`;
  const glassId = `glass${uid}`;
  const clipId = `clip${uid}`;
  const label = title ? <title>{title}</title> : null;

  return (
    <svg
      viewBox="0 0 100 140"
      width={size}
      height={(size * 140) / 100}
      className={cn("bottle-glyph", className)}
      role={title ? "img" : "presentation"}
      aria-hidden={title ? undefined : true}
      focusable="false"
    >
      {label}
      <defs>
        <linearGradient
          id={liquidId}
          gradientUnits="userSpaceOnUse"
          x1="0"
          y1={parts.liquidTop}
          x2="0"
          y2={parts.liquidBottom}
        >
          <stop offset="0" stopColor={bottle.liquid} stopOpacity="0.85" />
          <stop offset="1" stopColor={bottle.liquid} stopOpacity="0.52" />
        </linearGradient>
        <linearGradient
          id={glassId}
          gradientUnits="userSpaceOnUse"
          x1="0"
          y1="0"
          x2="28"
          y2="140"
        >
          <stop
            offset="0"
            stopColor="#FFFFFF"
            stopOpacity={GLASS_FILL[bottle.glass] * 1.6}
          />
          <stop
            offset="0.55"
            stopColor="#FFFFFF"
            stopOpacity={GLASS_FILL[bottle.glass] * 0.5}
          />
          <stop offset="1" stopColor="#FFFFFF" stopOpacity="0.02" />
        </linearGradient>
        <clipPath id={clipId}>
          <path d={parts.bodyPath} />
        </clipPath>
      </defs>

      <path
        d={parts.capPath}
        fill={bottle.cap}
        stroke="var(--ink-2)"
        strokeOpacity="0.22"
        strokeWidth="0.9"
      />

      <path
        d={parts.neckPath}
        fill={bottle.cap}
        fillOpacity="0.9"
        stroke="var(--ink-2)"
        strokeOpacity="0.2"
        strokeWidth="0.8"
      />
      <rect
        x="42"
        y={Math.max(0, parts.capBottom)}
        width="16"
        height="4"
        fill={bottle.glass === "clear" ? "#FFFFFF" : bottle.liquid}
        fillOpacity={bottle.glass === "clear" ? 0.28 : 0.22}
      />

      <path d={parts.bodyPath} fill={`url(#${glassId})`} />
      <path
        d={parts.bodyPath}
        fill={bottle.glass === "tinted" ? bottle.liquid : "none"}
        fillOpacity="0.08"
      />

      <g clipPath={`url(#${clipId})`}>
        <rect
          x="0"
          y={parts.liquidTop}
          width="100"
          height={Math.max(0, 140 - parts.liquidTop)}
          fill={`url(#${liquidId})`}
        />
        <line
          x1="0"
          y1={parts.liquidTop}
          x2="100"
          y2={parts.liquidTop}
          stroke={bottle.liquid}
          strokeOpacity="0.5"
          strokeWidth="1"
        />
        {parts.facets.map((d) => (
          <path
            key={d}
            d={d}
            fill="none"
            stroke="#FFFFFF"
            strokeOpacity="0.16"
            strokeWidth="0.9"
          />
        ))}
        <line
          x1={parts.highlightX}
          y1={parts.highlightTop}
          x2={parts.highlightX}
          y2={parts.liquidBottom - 14}
          stroke="#FFFFFF"
          strokeOpacity="0.58"
          strokeWidth="1"
          strokeLinecap="round"
        />
        <line
          x1={parts.highlightX + 2.5}
          y1={parts.highlightTop + 2}
          x2={parts.highlightX + 2.5}
          y2={parts.liquidBottom - 30}
          stroke="#FFFFFF"
          strokeOpacity="0.22"
          strokeWidth="0.8"
          strokeLinecap="round"
        />
        {parts.labelRect ? (
          <g>
            <rect
              x={parts.labelRect.x}
              y={parts.labelRect.y}
              width={parts.labelRect.w}
              height={parts.labelRect.h}
              rx="1.5"
              fill="var(--surface)"
              fillOpacity="0.44"
              stroke="var(--ink)"
              strokeOpacity="0.14"
              strokeWidth="0.8"
            />
            <line
              x1={parts.labelRect.x + 6}
              y1={parts.labelRect.y + 8}
              x2={parts.labelRect.x + parts.labelRect.w - 6}
              y2={parts.labelRect.y + 8}
              stroke="var(--ink)"
              strokeOpacity="0.3"
              strokeWidth="0.9"
            />
            <line
              x1={parts.labelRect.x + 6}
              y1={parts.labelRect.y + 13}
              x2={parts.labelRect.x + parts.labelRect.w - 14}
              y2={parts.labelRect.y + 13}
              stroke="var(--ink)"
              strokeOpacity="0.18"
              strokeWidth="0.8"
            />
          </g>
        ) : null}
      </g>

      <path
        d={parts.bodyPath}
        fill="none"
        stroke="var(--ink-2)"
        strokeOpacity="0.46"
        strokeWidth="1.25"
      />
    </svg>
  );
}

let glyphSeq = 0;

const SAFE_HEX = /^#[0-9a-f]{6}$/i;
const LIQUID_FALLBACK = "#8A4B1F";
const CAP_FALLBACK = "#1C1A17";

function safeHex(value: string, fallback: string): string {
  return SAFE_HEX.test(value) ? value : fallback;
}

export function bottleGlyphSvgString(
  bottle: BottleGlyphSpec,
  size = 96,
  title?: string,
): string {
  glyphSeq += 1;
  const uid = `g${glyphSeq}`;
  const parts = buildGlyphParts(bottle, false);
  const liquid = safeHex(bottle.liquid, LIQUID_FALLBACK);
  const cap = safeHex(bottle.cap, CAP_FALLBACK);
  const liquidId = `el${uid}`;
  const glassId = `eg${uid}`;
  const clipId = `ec${uid}`;
  const glass = GLASS_FILL[bottle.glass] * 1.6;
  const glassMid = GLASS_FILL[bottle.glass] * 0.5;
  const facets = parts.facets
    .map(
      (d) =>
        `<path d="${d}" fill="none" stroke="#FFFFFF" stroke-opacity="0.16" stroke-width="0.9"/>`,
    )
    .join("");
  const titleEl = title ? `<title>${escapeXml(title)}</title>` : "";

  return [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 140" width="${size}" height="${Math.round((size * 140) / 100)}" role="img" aria-label="${escapeXml(title ?? "Perfume")}">`,
    titleEl,
    `<defs>`,
    `<linearGradient id="${liquidId}" gradientUnits="userSpaceOnUse" x1="0" y1="${parts.liquidTop}" x2="0" y2="${parts.liquidBottom}">`,
    `<stop offset="0" stop-color="${liquid}" stop-opacity="0.85"/>`,
    `<stop offset="1" stop-color="${liquid}" stop-opacity="0.52"/>`,
    `</linearGradient>`,
    `<linearGradient id="${glassId}" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="28" y2="140">`,
    `<stop offset="0" stop-color="#FFFFFF" stop-opacity="${glass}"/>`,
    `<stop offset="0.55" stop-color="#FFFFFF" stop-opacity="${glassMid}"/>`,
    `<stop offset="1" stop-color="#FFFFFF" stop-opacity="0.02"/>`,
    `</linearGradient>`,
    `<clipPath id="${clipId}"><path d="${parts.bodyPath}"/></clipPath>`,
    `</defs>`,
    `<path d="${parts.capPath}" fill="${cap}" stroke="var(--ink-2,#4A453E)" stroke-opacity="0.22" stroke-width="0.9"/>`,
    `<path d="${parts.neckPath}" fill="${cap}" fill-opacity="0.9" stroke="var(--ink-2,#4A453E)" stroke-opacity="0.2" stroke-width="0.8"/>`,
    `<rect x="42" y="${Math.max(0, parts.capBottom)}" width="16" height="4" fill="${bottle.glass === "clear" ? "#FFFFFF" : liquid}" fill-opacity="${bottle.glass === "clear" ? 0.28 : 0.22}"/>`,
    `<path d="${parts.bodyPath}" fill="url(#${glassId})"/>`,
    bottle.glass === "tinted"
      ? `<path d="${parts.bodyPath}" fill="${liquid}" fill-opacity="0.08"/>`
      : "",
    `<g clip-path="url(#${clipId})">`,
    `<rect x="0" y="${parts.liquidTop}" width="100" height="${Math.max(0, 140 - parts.liquidTop)}" fill="url(#${liquidId})"/>`,
    `<line x1="0" y1="${parts.liquidTop}" x2="100" y2="${parts.liquidTop}" stroke="${liquid}" stroke-opacity="0.5" stroke-width="1"/>`,
    facets,
    `<line x1="${parts.highlightX}" y1="${parts.highlightTop}" x2="${parts.highlightX}" y2="${parts.liquidBottom - 14}" stroke="#FFFFFF" stroke-opacity="0.58" stroke-width="1" stroke-linecap="round"/>`,
    `<line x1="${parts.highlightX + 2.5}" y1="${parts.highlightTop + 2}" x2="${parts.highlightX + 2.5}" y2="${parts.liquidBottom - 30}" stroke="#FFFFFF" stroke-opacity="0.22" stroke-width="0.8" stroke-linecap="round"/>`,
    `</g>`,
    `<path d="${parts.bodyPath}" fill="none" stroke="var(--ink-2,#4A453E)" stroke-opacity="0.46" stroke-width="1.25"/>`,
    `</svg>`,
  ].join("");
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
