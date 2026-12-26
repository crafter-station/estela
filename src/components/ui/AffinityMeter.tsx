import { BUCKET_META } from "@/copy/es";
import type { AffinityBucket } from "@/data/types";
import { cn } from "@/lib/cn";

interface AffinityMeterProps {
  bucket: AffinityBucket;
  showLabel?: boolean;
  className?: string;
}

export function AffinityMeter({
  bucket,
  showLabel = false,
  className,
}: AffinityMeterProps) {
  const meta = BUCKET_META[bucket];
  return (
    <span className={cn("affinity-meter", className)} title={meta.label}>
      <span
        className="affinity-dots"
        role="img"
        aria-label={`${meta.label}: ${meta.dots} de 4`}
      >
        {[0, 1, 2, 3].map((index) => (
          <span
            key={index}
            className={index < meta.dots ? "is-on" : undefined}
            aria-hidden="true"
          >
            ●
          </span>
        ))}
      </span>
      {showLabel ? <span className="affinity-text">{meta.short}</span> : null}
    </span>
  );
}
