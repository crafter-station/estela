"use client";

import { ClipboardList, Map as MapIcon, Receipt, Sparkles } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/cn";

interface MobileTabBarProps {
  sheetOpen: boolean;
  onOpenSheet: () => void;
}

const TABS = [
  { href: "/", label: "Espectro", Icon: Sparkles },
  { href: "/mapa/", label: "Mapa", Icon: MapIcon },
  { href: "/precios/", label: "Precios", Icon: Receipt },
] as const;

function normalize(pathname: string): string {
  if (pathname === "/") return "/";
  return pathname.replace(/\/+$/, "");
}

export function MobileTabBar({ sheetOpen, onOpenSheet }: MobileTabBarProps) {
  const pathname = normalize(usePathname() ?? "/");

  return (
    <nav className="tab-bar" aria-label="Navegación principal">
      {TABS.map(({ href, label, Icon }) => {
        const active = pathname === normalize(href);
        return (
          <Link
            key={href}
            href={href}
            className={cn("tab-bar-item", active && !sheetOpen && "is-active")}
            aria-current={active && !sheetOpen ? "page" : undefined}
          >
            <Icon size={17} aria-hidden="true" />
            <span>{label}</span>
          </Link>
        );
      })}
      <button
        type="button"
        className={cn("tab-bar-item", sheetOpen && "is-active")}
        onClick={onOpenSheet}
        aria-expanded={sheetOpen}
      >
        <ClipboardList size={17} aria-hidden="true" />
        <span>Plan</span>
      </button>
    </nav>
  );
}
