"use client";

import { cn } from "@/lib/cn";
import { type MapZoomMode, ZOOM_MODE_META } from "./zoom";

export interface ZoomModeBarProps {
  mode: MapZoomMode;
  onSelect: (mode: MapZoomMode) => void;
}

export function ZoomModeBar({ mode, onSelect }: ZoomModeBarProps) {
  return (
    <div
      style={{ boxShadow: "var(--shadow-1)" }}
      className="flex items-center gap-0.5 rounded-full border border-line bg-surface/95 p-1 backdrop-blur"
    >
      {ZOOM_MODE_META.map((item) => {
        const active = item.mode === mode;
        return (
          <button
            key={item.mode}
            type="button"
            title={item.hint}
            aria-pressed={active}
            onClick={() => onSelect(item.mode)}
            className={cn(
              "rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors",
              active ? "bg-ink text-bg" : "text-ink-3 hover:text-ink",
            )}
          >
            {item.label}
          </button>
        );
      })}
    </div>
  );
}
