"use client";

import { BottleThumb } from "@/components/bottle/BottleThumb";
import type { Perfume } from "@/data/types";
import { cn } from "@/lib/cn";

export interface PerfumeFilterBarProps {
  perfumes: Perfume[];
  activeId: string | null;
  onSelect: (perfumeId: string | null) => void;
}

export function PerfumeFilterBar({
  perfumes,
  activeId,
  onSelect,
}: PerfumeFilterBarProps) {
  return (
    <div
      style={{ boxShadow: "var(--shadow-1)" }}
      className="flex max-w-full items-center gap-1.5 overflow-x-auto rounded-full border border-line bg-surface/95 px-1.5 py-1.5 backdrop-blur"
    >
      <button
        type="button"
        onClick={() => onSelect(null)}
        aria-pressed={activeId === null}
        className={cn(
          "shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold tracking-wide transition-colors",
          activeId === null
            ? "bg-ink text-bg"
            : "text-ink-2 hover:bg-surface-2 hover:text-ink",
        )}
      >
        Todos
      </button>
      {perfumes.map((perfume) => {
        const active = perfume.id === activeId;
        return (
          <button
            key={perfume.id}
            type="button"
            onClick={() => onSelect(active ? null : perfume.id)}
            aria-pressed={active}
            title={`${perfume.brand} · ${perfume.name}`}
            className={cn(
              "flex shrink-0 items-center gap-1.5 rounded-full border py-1 pl-1 pr-2.5 text-[11px] transition-colors",
              active
                ? "border-accent bg-ink text-bg"
                : "border-transparent bg-surface-2/70 text-ink-2 hover:border-line-strong hover:text-ink",
            )}
          >
            <span className="flex h-[22px] w-[18px] items-center justify-center">
              <BottleThumb perfume={perfume} size={24} />
            </span>
            <span className="max-w-[104px] truncate font-medium">
              {perfume.shortName}
            </span>
          </button>
        );
      })}
    </div>
  );
}
