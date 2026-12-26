"use client";

import { type ReactNode, useState } from "react";
import { AppHeader } from "./AppHeader";
import { MobileTabBar } from "./MobileTabBar";
import { PlanRail } from "./PlanRail";
import { PlanSheet } from "./PlanSheet";
import { Toast } from "./Toast";

export function AppShell({ children }: { children: ReactNode }) {
  const [sheetOpen, setSheetOpen] = useState(false);

  return (
    <div className="app-shell">
      <a className="skip-link" href="#contenido">
        Saltar al contenido
      </a>
      <AppHeader />
      <div className="app-body">
        <main id="contenido" className="app-main">
          {children}
        </main>
        <PlanRail />
      </div>
      <MobileTabBar
        sheetOpen={sheetOpen}
        onOpenSheet={() => setSheetOpen(true)}
      />
      <PlanSheet open={sheetOpen} onClose={() => setSheetOpen(false)} />
      <Toast />
    </div>
  );
}
