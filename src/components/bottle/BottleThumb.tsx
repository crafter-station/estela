"use client";

import { useState } from "react";
import type { Perfume } from "@/data/types";
import { safeBottleImageSrc } from "@/engine/escape";
import { BottleGlyph } from "./BottleGlyph";

interface BottleThumbProps {
  perfume: Perfume;
  size?: number;
  className?: string;
}

export function BottleThumb({
  perfume,
  size = 28,
  className,
}: BottleThumbProps) {
  const safeSrc = safeBottleImageSrc(perfume.image?.src);
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  if (safeSrc && failedSrc !== safeSrc) {
    return (
      <img
        src={safeSrc}
        alt={`${perfume.brand} ${perfume.name}`}
        width={size}
        height={size}
        loading="lazy"
        decoding="async"
        referrerPolicy="no-referrer"
        onError={() => setFailedSrc(safeSrc)}
        className={className}
        style={{
          width: size,
          height: size,
          objectFit: "contain",
          flexShrink: 0,
          display: "block",
        }}
      />
    );
  }
  return (
    <BottleGlyph bottle={perfume.bottle} size={size} className={className} />
  );
}
