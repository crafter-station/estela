"use client";

import { useState } from "react";
import type { Perfume } from "@/data/types";
import { safeBottleImageSrc } from "@/engine/escape";
import { cn } from "@/lib/cn";
import { BottleGlyph } from "./BottleGlyph";

interface BottleArtProps {
  perfume: Perfume;
  size?: number;
  className?: string;
  showLabel?: boolean;
}

export function BottleArt({
  perfume,
  size = 168,
  className,
  showLabel = true,
}: BottleArtProps) {
  const label = `${perfume.brand} ${perfume.name}`;
  const safeSrc = safeBottleImageSrc(perfume.image?.src);
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  const showImg = Boolean(safeSrc && failedSrc !== safeSrc);

  return (
    <div className={cn("bottle-art plinth-stage", className)}>
      <div className="bottle-art-body">
        {showImg && safeSrc ? (
          <img
            className="bottle-art-photo"
            src={safeSrc}
            alt={label}
            width={size}
            height={size}
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
            onError={() => setFailedSrc(safeSrc)}
          />
        ) : (
          <BottleGlyph
            bottle={perfume.bottle}
            size={size}
            title={label}
            showLabel={showLabel}
          />
        )}
        <span className="bottle-art-shadow" aria-hidden="true" />
      </div>
    </div>
  );
}
