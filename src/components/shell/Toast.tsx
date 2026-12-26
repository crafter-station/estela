"use client";

import { X } from "lucide-react";
import { useEstela } from "@/state/store";

export function Toast() {
  const { toast, clearToast } = useEstela();
  if (!toast) return null;

  return (
    <div className="toast" role="status" aria-live="polite">
      <span className="toast-text">{toast}</span>
      <button
        type="button"
        className="toast-close"
        onClick={clearToast}
        aria-label="Cerrar aviso"
      >
        <X size={14} aria-hidden="true" />
      </button>
    </div>
  );
}
