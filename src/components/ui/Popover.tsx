"use client";

import { type ReactNode, useEffect, useId, useRef, useState } from "react";
import { cn } from "@/lib/cn";

interface PopoverProps {
  label: string;
  align?: "start" | "end";
  trigger: (state: {
    open: boolean;
    id: string;
    toggle: () => void;
  }) => ReactNode;
  children: (close: () => void) => ReactNode;
  className?: string;
  panelClassName?: string;
}

export function Popover({
  label,
  align = "end",
  trigger,
  children,
  className,
  panelClassName,
}: PopoverProps) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: MouseEvent | TouchEvent) => {
      const node = wrapRef.current;
      if (node && event.target instanceof Node && !node.contains(event.target))
        setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("touchstart", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("touchstart", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <div className={cn("popover-wrap", className)} ref={wrapRef}>
      {trigger({ open, id, toggle: () => setOpen((value) => !value) })}
      {open ? (
        <div
          className={cn(
            "popover-panel",
            align === "start" ? "align-start" : "align-end",
            panelClassName,
          )}
          role="dialog"
          aria-label={label}
          id={id}
        >
          {children(() => setOpen(false))}
        </div>
      ) : null}
    </div>
  );
}
