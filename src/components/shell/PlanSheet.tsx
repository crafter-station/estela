"use client";

import { X } from "lucide-react";
import { useEffect } from "react";
import { PlanPanel } from "./PlanPanel";

interface PlanSheetProps {
  open: boolean;
  onClose: () => void;
}

export function PlanSheet({ open, onClose }: PlanSheetProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="plan-sheet">
      <button
        type="button"
        className="plan-sheet-backdrop"
        onClick={onClose}
        aria-label="Cerrar plan"
      />
      <div
        className="plan-sheet-panel"
        role="dialog"
        aria-modal="true"
        aria-label="Tu plan"
      >
        <div className="plan-sheet-head">
          <h2 className="plan-title">Tu plan</h2>
          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            aria-label="Cerrar"
          >
            <X size={15} aria-hidden="true" />
          </button>
        </div>
        <PlanPanel />
      </div>
    </div>
  );
}
