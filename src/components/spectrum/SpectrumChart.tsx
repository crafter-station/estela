"use client";

import { useMemo } from "react";
import { BottleGlyph } from "@/components/bottle/BottleGlyph";
import { BUCKET_META, COPY } from "@/copy/es";
import type { Perfume, SweetSpotEllipse } from "@/data/types";
import { safeBottleImageSrc } from "@/engine/escape";
import { ellipseSvgPath, spectrumToSvg } from "@/engine/geometry";
import { cn } from "@/lib/cn";
import { useEstela } from "@/state/store";

const VIEW_W = 980;
const VIEW_H = 780;

interface SpectrumChartProps {
  perfumes: Perfume[];
  showLabels: boolean;
}

interface ChartNode {
  perfume: Perfume;
  px: number;
  py: number;
  radius: number;
  dots: number;
  isFavorite: boolean;
  isFocused: boolean;
}

interface PlacedLabel {
  id: string;
  x: number;
  y: number;
  anchor: "middle" | "start";
  text: string;
}

interface ChartFrame {
  left: number;
  right: number;
  top: number;
  bottom: number;
  cx: number;
  cy: number;
  nightIsTop: boolean;
  width: number;
  height: number;
}

interface LabelBox {
  id: string;
  text: string;
  x: number;
  y: number;
  w: number;
  h: number;
}

const LABEL_BOUNDS = { left: 92, right: 910, top: 96, bottom: 668 };
const LABEL_HEIGHT = 19;
const LABEL_CHAR_W = 7.2;
const LABEL_ITERATIONS = 20;

function labelWidth(text: string): number {
  return Math.min(220, Math.max(30, text.length * LABEL_CHAR_W + 4));
}

function clampBox(box: LabelBox): void {
  const halfW = box.w / 2;
  const halfH = box.h / 2;
  box.x = Math.min(
    LABEL_BOUNDS.right - halfW,
    Math.max(LABEL_BOUNDS.left + halfW, box.x),
  );
  box.y = Math.min(
    LABEL_BOUNDS.bottom - halfH,
    Math.max(LABEL_BOUNDS.top + halfH, box.y),
  );
}

function separatePair(a: LabelBox, b: LabelBox): void {
  const overlapX = (a.w + b.w) / 2 - Math.abs(a.x - b.x);
  const overlapY = (a.h + b.h) / 2 - Math.abs(a.y - b.y);
  if (overlapX <= 0 || overlapY <= 0) return;
  if (overlapY <= overlapX) {
    const dir = a.y === b.y ? (a.id < b.id ? -1 : 1) : a.y < b.y ? -1 : 1;
    const step = (overlapY + 3) / 2;
    a.y += dir * step;
    b.y -= dir * step;
    return;
  }
  const dir = a.x === b.x ? (a.id < b.id ? -1 : 1) : a.x < b.x ? -1 : 1;
  const step = (overlapX + 3) / 2;
  a.x += dir * step;
  b.x -= dir * step;
}

function separateFromObstacle(box: LabelBox, obstacle: LabelBox): void {
  const overlapX = (box.w + obstacle.w) / 2 - Math.abs(box.x - obstacle.x);
  const overlapY = (box.h + obstacle.h) / 2 - Math.abs(box.y - obstacle.y);
  if (overlapX <= 0 || overlapY <= 0) return;
  const dir = box.y <= obstacle.y ? -1 : 1;
  box.y += dir * (overlapY + 3);
}

function layoutLabels(
  nodes: ChartNode[],
  headers: Array<{ x: number; y: number; text: string }>,
): PlacedLabel[] {
  const priority = [...nodes].sort((a, b) => {
    if (a.isFavorite !== b.isFavorite) return a.isFavorite ? -1 : 1;
    if (a.isFocused !== b.isFocused) return a.isFocused ? -1 : 1;
    if (a.dots !== b.dots) return b.dots - a.dots;
    return a.py - b.py;
  });

  const boxes: LabelBox[] = priority.map((node) => {
    const w = labelWidth(node.perfume.shortName);
    const h = LABEL_HEIGHT;
    const halfW = w / 2;
    const halfH = h / 2;
    const x = Math.min(
      LABEL_BOUNDS.right - halfW,
      Math.max(LABEL_BOUNDS.left + halfW, node.px),
    );
    const below = node.py + node.radius + 8 + halfH;
    const above = node.py - node.radius - 8 - halfH;
    const y = Math.min(
      LABEL_BOUNDS.bottom - halfH,
      Math.max(
        LABEL_BOUNDS.top + halfH,
        below <= LABEL_BOUNDS.bottom - halfH ? below : above,
      ),
    );
    return { id: node.perfume.id, text: node.perfume.shortName, x, y, w, h };
  });

  const obstacles: LabelBox[] = headers.map((row) => ({
    id: `header-${row.text}`,
    text: row.text,
    x: row.x,
    y: row.y,
    w: labelWidth(row.text) + 10,
    h: 14,
  }));

  const nodeBoxes: LabelBox[] = nodes.map((node) => ({
    id: `node-${node.perfume.id}`,
    text: "",
    x: node.px,
    y: node.py,
    w: node.radius * 2,
    h: node.radius * 2,
  }));

  for (let iteration = 0; iteration < LABEL_ITERATIONS; iteration += 1) {
    for (const box of boxes) {
      for (const obstacle of obstacles) separateFromObstacle(box, obstacle);
      for (const obstacle of nodeBoxes) separateFromObstacle(box, obstacle);
    }
    for (let i = 0; i < boxes.length; i += 1) {
      for (let j = i + 1; j < boxes.length; j += 1) {
        separatePair(boxes[i], boxes[j]);
      }
    }
    for (const box of boxes) clampBox(box);
  }

  for (let pass = 0; pass < 4; pass += 1) {
    for (let i = 0; i < boxes.length; i += 1) {
      for (let j = i + 1; j < boxes.length; j += 1) {
        separatePair(boxes[i], boxes[j]);
      }
    }
    for (const box of boxes) clampBox(box);
  }

  return boxes.map((box) => ({
    id: box.id,
    x: box.x,
    y: box.y + box.h / 2 - 3,
    anchor: "middle" as const,
    text: box.text,
  }));
}

function quadrantRows(
  frame: ChartFrame,
): Array<{ x: number; y: number; text: string }> {
  const topNight = frame.nightIsTop;
  const insetX = Math.min(96, frame.width * 0.12);
  const insetY = 26;
  return [
    {
      x: frame.left + insetX,
      y: frame.top + insetY,
      text: topNight ? "cremoso · noche" : "cremoso · día",
    },
    {
      x: frame.right - insetX,
      y: frame.top + insetY,
      text: topNight ? "frutal · noche" : "frutal · día",
    },
    {
      x: frame.left + insetX,
      y: frame.bottom - insetY + 8,
      text: topNight ? "cremoso · día" : "cremoso · noche",
    },
    {
      x: frame.right - insetX,
      y: frame.bottom - insetY + 8,
      text: topNight ? "frutal · día" : "frutal · noche",
    },
  ];
}

export function SpectrumChart({ perfumes, showLabels }: SpectrumChartProps) {
  const { favorites, favoriteSet, affinity, focusId, setFocusId, catalogById } =
    useEstela();

  const frame = useMemo<ChartFrame>(() => {
    const bl = spectrumToSvg(-1, -1);
    const tr = spectrumToSvg(1, 1);
    const left = Math.min(bl.px, tr.px);
    const right = Math.max(bl.px, tr.px);
    const top = Math.min(bl.py, tr.py);
    const bottom = Math.max(bl.py, tr.py);
    const nightPy = spectrumToSvg(0, 1).py;
    const dayPy = spectrumToSvg(0, -1).py;
    return {
      left,
      right,
      top,
      bottom,
      cx: (left + right) / 2,
      cy: (top + bottom) / 2,
      nightIsTop: nightPy <= dayPy,
      width: right - left,
      height: bottom - top,
    };
  }, []);

  const nodes = useMemo<ChartNode[]>(() => {
    return perfumes
      .map((perfume) => {
        const point = spectrumToSvg(
          perfume.spectrum.character,
          perfume.spectrum.intensity,
        );
        const result = affinity.ranked.find(
          (item) => item.perfume.id === perfume.id,
        );
        const meta = result ? BUCKET_META[result.bucket] : null;
        return {
          perfume,
          px: point.px,
          py: point.py,
          radius: meta?.radius ?? 15,
          dots: meta?.dots ?? 1,
          isFavorite: favoriteSet.has(perfume.id),
          isFocused: focusId === perfume.id,
        };
      })
      .sort((a, b) => {
        if (a.isFavorite !== b.isFavorite) return a.isFavorite ? 1 : -1;
        if (a.isFocused !== b.isFocused) return a.isFocused ? 1 : -1;
        return a.py - b.py;
      });
  }, [perfumes, affinity.ranked, favoriteSet, focusId]);

  const ellipsePath = useMemo(() => {
    if (!affinity.profile) return null;
    try {
      return ellipseSvgPath(affinity.profile.ellipse);
    } catch {
      return null;
    }
  }, [affinity.profile]);

  const ghostPath = useMemo(() => {
    if (affinity.profile) return null;
    const points = favorites
      .map((id) => catalogById[id]?.spectrum)
      .filter((point): point is { character: number; intensity: number } =>
        Boolean(point),
      );
    const cx = points.length
      ? points.reduce((sum, point) => sum + point.character, 0) / points.length
      : 0;
    const cy = points.length
      ? points.reduce((sum, point) => sum + point.intensity, 0) / points.length
      : 0;
    let rx = 0.34;
    let ry = 0.3;
    if (points.length === 2) {
      rx = Math.max(
        0.34,
        Math.abs(points[0].character - points[1].character) / 2 + 0.22,
      );
      ry = Math.max(
        0.3,
        Math.abs(points[0].intensity - points[1].intensity) / 2 + 0.22,
      );
    }
    const sketch: SweetSpotEllipse = {
      cx,
      cy,
      rx,
      ry,
      theta: 0,
      k: 1,
      Sigma: [
        [1, 0],
        [0, 1],
      ],
      SigmaInv: [
        [1, 0],
        [0, 1],
      ],
    };
    try {
      return ellipseSvgPath(sketch);
    } catch {
      return null;
    }
  }, [affinity.profile, favorites, catalogById]);

  const centroid = useMemo(() => {
    if (!affinity.profile) return null;
    const { cx, cy } = affinity.profile.ellipse;
    return spectrumToSvg(cx, cy);
  }, [affinity.profile]);

  const quadrantLabels = useMemo(() => quadrantRows(frame), [frame]);

  const labels = useMemo(
    () => (showLabels ? layoutLabels(nodes, quadrantLabels) : []),
    [showLabels, nodes, quadrantLabels],
  );

  const quadFills = useMemo(() => {
    const topIntensity = frame.nightIsTop ? "n" : "d";
    const bottomIntensity = frame.nightIsTop ? "d" : "n";
    return [
      {
        x: frame.left,
        y: frame.top,
        w: frame.cx - frame.left,
        h: frame.cy - frame.top,
        fill: `var(--q-c${topIntensity})`,
      },
      {
        x: frame.cx,
        y: frame.top,
        w: frame.right - frame.cx,
        h: frame.cy - frame.top,
        fill: `var(--q-f${topIntensity})`,
      },
      {
        x: frame.left,
        y: frame.cy,
        w: frame.cx - frame.left,
        h: frame.bottom - frame.cy,
        fill: `var(--q-c${bottomIntensity})`,
      },
      {
        x: frame.cx,
        y: frame.cy,
        w: frame.right - frame.cx,
        h: frame.bottom - frame.cy,
        fill: `var(--q-f${bottomIntensity})`,
      },
    ];
  }, [frame]);

  const ghost = favorites.length < 3;

  return (
    <figure className="chart-figure">
      <div className="chart-wrap">
        <div className="chart-inner">
          <svg
            className="spectrum-chart"
            viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
            aria-hidden="true"
            focusable="false"
            preserveAspectRatio="xMidYMid meet"
          >
            <rect
              x="0"
              y="0"
              width={VIEW_W}
              height={VIEW_H}
              fill="var(--surface)"
            />

            {quadFills.map((quad) => (
              <rect
                key={`${quad.x}-${quad.y}`}
                x={quad.x}
                y={quad.y}
                width={quad.w}
                height={quad.h}
                fill={quad.fill}
              />
            ))}

            <g>
              {quadrantLabels.map((row) => (
                <text
                  key={row.text}
                  x={row.x}
                  y={row.y}
                  textAnchor="middle"
                  className="chart-quadrant-label"
                >
                  {row.text}
                </text>
              ))}
            </g>

            <g>
              <line
                x1={frame.left}
                y1={frame.cy}
                x2={frame.right}
                y2={frame.cy}
                stroke="var(--line-strong)"
                strokeWidth="1"
                strokeDasharray="2 6"
              />
              <line
                x1={frame.cx}
                y1={frame.top}
                x2={frame.cx}
                y2={frame.bottom}
                stroke="var(--line-strong)"
                strokeWidth="1"
                strokeDasharray="2 6"
              />
              <rect
                x={frame.left}
                y={frame.top}
                width={frame.width}
                height={frame.height}
                fill="none"
                stroke="var(--line)"
                strokeWidth="1"
              />
            </g>

            <g>
              <text
                x={frame.left}
                y={frame.bottom + 34}
                textAnchor="start"
                className="chart-axis-label"
              >
                ← Cremoso · Vainilla
              </text>
              <text
                x={frame.right}
                y={frame.bottom + 34}
                textAnchor="end"
                className="chart-axis-label"
              >
                Frutal · Vibrante →
              </text>
              <text
                x={frame.left - 26}
                y={frame.top + 4}
                textAnchor="end"
                transform={`rotate(-90 ${frame.left - 26} ${frame.top + 4})`}
                className="chart-axis-label"
              >
                Noche · Profundo
              </text>
              <text
                x={frame.left - 26}
                y={frame.bottom - 4}
                textAnchor="start"
                transform={`rotate(-90 ${frame.left - 26} ${frame.bottom - 4})`}
                className="chart-axis-label"
              >
                Día · Luminoso
              </text>
            </g>

            {(ellipsePath ?? ghostPath) ? (
              <path
                key={`affinity-${favorites.join("-")}-${ghost ? "ghost" : "solid"}`}
                className={cn("affinity-ellipse", ghost && "is-ghost")}
                d={ellipsePath ?? ghostPath ?? ""}
                fill={ghost ? "none" : "var(--plum-soft)"}
                fillOpacity={ghost ? 0 : 0.5}
                stroke={ghost ? "var(--line-strong)" : "var(--plum)"}
                strokeWidth={ghost ? 1.2 : 1.5}
                strokeDasharray={ghost ? "4 6" : "7 5"}
                pathLength={1000}
              />
            ) : null}

            {centroid ? (
              <g className="chart-centroid">
                <circle
                  cx={centroid.px}
                  cy={centroid.py}
                  r="9"
                  fill="var(--plum)"
                  fillOpacity="0.1"
                />
                <line
                  x1={centroid.px - 8}
                  y1={centroid.py}
                  x2={centroid.px + 8}
                  y2={centroid.py}
                  stroke="var(--plum)"
                  strokeWidth="1.2"
                />
                <line
                  x1={centroid.px}
                  y1={centroid.py - 8}
                  x2={centroid.px}
                  y2={centroid.py + 8}
                  stroke="var(--plum)"
                  strokeWidth="1.2"
                />
                <text
                  x={centroid.px + 12}
                  y={centroid.py - 8}
                  className="chart-centroid-label"
                >
                  μ
                </text>
              </g>
            ) : null}

            {nodes.map((node) => (
              <g
                key={node.perfume.id}
                className={cn(
                  "chart-node",
                  node.isFavorite && "is-favorite",
                  node.isFocused && "is-focused",
                )}
                transform={`translate(${node.px} ${node.py})`}
              >
                {node.isFocused ? (
                  <>
                    <circle
                      r={node.radius + 3}
                      fill="none"
                      stroke="var(--accent)"
                      strokeWidth="1.6"
                    />
                    <circle
                      className="node-pulse"
                      r={node.radius + 4}
                      fill="none"
                      stroke="var(--accent)"
                      strokeWidth="1.5"
                    />
                  </>
                ) : null}
                <circle
                  r={node.radius}
                  fill="var(--surface)"
                  stroke={node.isFavorite ? "var(--ink)" : "var(--ink-3)"}
                  strokeWidth={node.isFavorite ? 1.8 : 1}
                />
                <circle r={node.radius - 2.4} fill="var(--surface-2)" />
                {safeBottleImageSrc(node.perfume.image?.src) ? (
                  <image
                    href={safeBottleImageSrc(node.perfume.image?.src) ?? ""}
                    x={-node.radius * 0.8}
                    y={-node.radius * 0.8}
                    width={node.radius * 1.6}
                    height={node.radius * 1.6}
                    preserveAspectRatio="xMidYMid meet"
                  />
                ) : (
                  <svg
                    x={-node.radius * 0.58}
                    y={-node.radius * 0.8}
                    width={node.radius * 1.16}
                    height={node.radius * 1.62}
                    viewBox="0 0 100 140"
                    aria-hidden="true"
                    overflow="hidden"
                  >
                    <BottleGlyph bottle={node.perfume.bottle} size={100} />
                  </svg>
                )}
                {node.isFavorite ? (
                  <path
                    d="M0 -3.1 L1.02 -0.9 L3.4 -0.9 L1.45 0.55 L2.25 2.85 L0 1.4 L-2.25 2.85 L-1.45 0.55 L-3.4 -0.9 L-1.02 -0.9 Z"
                    transform={`translate(${node.radius - 5} ${-node.radius + 5}) scale(1.55)`}
                    fill="var(--plum)"
                    stroke="var(--surface)"
                    strokeWidth="0.6"
                  />
                ) : null}
              </g>
            ))}

            {labels.map((label) => (
              <text
                key={label.id}
                x={label.x}
                y={label.y}
                textAnchor={label.anchor}
                className="chart-node-label"
              >
                {label.text}
              </text>
            ))}
          </svg>
          <div className="chart-hit-layer">
            {nodes.map((node) => (
              <button
                key={`hit-${node.perfume.id}`}
                type="button"
                className={cn("chart-hit", node.isFocused && "is-focused")}
                aria-pressed={node.isFocused}
                aria-label={`${node.perfume.shortName}, ${node.perfume.brand}`}
                title={node.perfume.shortName}
                style={{
                  left: `${(node.px / VIEW_W) * 100}%`,
                  top: `${(node.py / VIEW_H) * 100}%`,
                  width: `${((node.radius * 2) / VIEW_W) * 100}%`,
                }}
                onClick={() => setFocusId(node.perfume.id)}
              />
            ))}
          </div>
        </div>
      </div>
      {ghost ? (
        <figcaption className="chart-caption">
          {COPY.needMoreFavorites}
        </figcaption>
      ) : null}
      <span className="chart-scroll-hint">
        Desliza el espectro para verlo completo
      </span>
    </figure>
  );
}
