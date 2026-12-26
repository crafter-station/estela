import type { Perfume } from "@/data/types";
import { cn } from "@/lib/cn";

interface PyramidProps {
  pyramid: Perfume["pyramid"];
  compact?: boolean;
  className?: string;
}

const ROWS = [
  { key: "top", label: "Salida" },
  { key: "heart", label: "Corazon" },
  { key: "base", label: "Fondo" },
] as const;

export function Pyramid({ pyramid, compact = false, className }: PyramidProps) {
  return (
    <dl className={cn("pyramid", compact && "is-compact", className)}>
      {ROWS.map((row) => {
        const notes = pyramid[row.key];
        return (
          <div className="pyramid-row" key={row.key}>
            <dt>{row.label}</dt>
            <dd>{notes.join(" · ")}</dd>
          </div>
        );
      })}
    </dl>
  );
}
