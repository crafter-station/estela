"use client";

import { cn } from "@/lib/cn";

interface ToggleProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
  hint?: string;
  className?: string;
}

export function Toggle({
  checked,
  onChange,
  label,
  hint,
  className,
}: ToggleProps) {
  return (
    <label className={cn("toggle-row", className)}>
      <input
        type="checkbox"
        className="sr-only"
        checked={checked}
        onChange={(event) => onChange(event.currentTarget.checked)}
      />
      <span
        className={cn("toggle-track", checked && "is-on")}
        aria-hidden="true"
      >
        <span className="toggle-thumb" />
      </span>
      <span className="toggle-copy">
        <span className="toggle-label">{label}</span>
        {hint ? <span className="toggle-hint">{hint}</span> : null}
      </span>
    </label>
  );
}
