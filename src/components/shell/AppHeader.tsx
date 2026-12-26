"use client";

import {
  Check,
  ChevronDown,
  Monitor,
  Moon,
  Navigation,
  Sun,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Popover } from "@/components/ui/Popover";
import type { ThemePref } from "@/data/types";
import { cn } from "@/lib/cn";
import { useEstela } from "@/state/store";

const SECTIONS = [
  { href: "/", label: "Espectro" },
  { href: "/mapa/", label: "Mapa" },
  { href: "/precios/", label: "Precios" },
] as const;

const THEME_OPTIONS: Array<{
  value: ThemePref;
  label: string;
  Icon: typeof Sun;
}> = [
  { value: "system", label: "Sistema", Icon: Monitor },
  { value: "light", label: "Claro", Icon: Sun },
  { value: "dark", label: "Oscuro", Icon: Moon },
];

const SIZE_OPTIONS = [
  { value: 50 as const, label: "50" },
  { value: 100 as const, label: "100" },
  { value: "both" as const, label: "Ambos" },
];

function normalize(pathname: string): string {
  if (pathname === "/") return "/";
  return pathname.replace(/\/+$/, "");
}

export function AppHeader() {
  const pathname = normalize(usePathname() ?? "/");
  const {
    cityPack,
    size,
    setSize,
    origin,
    resolvedOrigin,
    setOriginPreset,
    requestGeoOrigin,
    theme,
    setTheme,
  } = useEstela();

  const ThemeIcon = theme === "dark" ? Moon : theme === "light" ? Sun : Monitor;

  return (
    <header className="header">
      <div className="header-inner">
        <Link href="/" className="wordmark" aria-label="Estela, ir al espectro">
          <span className="wordmark-text">Estela</span>
          <svg
            className="wordmark-trail"
            viewBox="0 0 72 18"
            aria-hidden="true"
            focusable="false"
          >
            <path
              d="M1 14C13 14 20 4 32 4s16 8 38 5"
              fill="none"
              stroke="var(--accent)"
              strokeWidth="1.3"
              strokeLinecap="round"
            />
          </svg>
          <span className="wordmark-badge">{cityPack.code}</span>
        </Link>

        <nav className="nav-seg" aria-label="Secciones del producto">
          <div className="nav-seg-group">
            {SECTIONS.map((section) => {
              const active = pathname === normalize(section.href);
              return (
                <Link
                  key={section.href}
                  href={section.href}
                  className={cn("nav-seg-item", active && "is-active")}
                  aria-current={active ? "page" : undefined}
                >
                  {section.label}
                </Link>
              );
            })}
          </div>
          <Link
            href="/metodo/"
            className={cn("nav-method", pathname === "/metodo" && "is-active")}
            aria-current={pathname === "/metodo" ? "page" : undefined}
          >
            Método
          </Link>
        </nav>

        <div className="header-tools">
          <fieldset
            className="size-toggle"
            aria-label="Tamaño de precio de referencia"
          >
            {SIZE_OPTIONS.map((option) => (
              <button
                key={String(option.value)}
                type="button"
                className={cn(
                  "size-toggle-item",
                  size === option.value && "is-active",
                )}
                aria-pressed={size === option.value}
                onClick={() => setSize(option.value)}
              >
                {option.label}
              </button>
            ))}
          </fieldset>

          <Popover
            label="Punto de partida"
            panelClassName="origin-panel"
            trigger={({ open, id, toggle }) => (
              <button
                type="button"
                className={cn("origin-btn", open && "is-open")}
                onClick={toggle}
                aria-expanded={open}
                aria-controls={open ? id : undefined}
              >
                <span className="origin-btn-kicker">Desde</span>
                <span className="origin-btn-label">{resolvedOrigin.label}</span>
                <ChevronDown size={13} aria-hidden="true" />
              </button>
            )}
          >
            {(close) => (
              <div className="menu">
                <p className="menu-kicker">Hitos de referencia</p>
                {cityPack.origins.map((item) => {
                  const active =
                    origin.kind === "preset" && origin.id === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      className={cn("menu-row", active && "is-active")}
                      onClick={() => {
                        setOriginPreset(item.id);
                        close();
                      }}
                    >
                      <span className="menu-row-main">{item.label}</span>
                      <span className="menu-row-meta">{item.district}</span>
                      {active ? <Check size={13} aria-hidden="true" /> : null}
                    </button>
                  );
                })}
                <div className="menu-sep" />
                <button
                  type="button"
                  className={cn(
                    "menu-row",
                    origin.kind === "geo" && "is-active",
                  )}
                  onClick={() => {
                    close();
                    void requestGeoOrigin();
                  }}
                >
                  <Navigation size={13} aria-hidden="true" />
                  <span className="menu-row-main">Usar mi ubicación</span>
                  <span className="menu-row-meta">solo aquí</span>
                </button>
              </div>
            )}
          </Popover>

          <Popover
            label="Tema de la interfaz"
            panelClassName="theme-panel"
            trigger={({ open, id, toggle }) => (
              <button
                type="button"
                className={cn("icon-btn", open && "is-open")}
                onClick={toggle}
                aria-expanded={open}
                aria-controls={open ? id : undefined}
                aria-label={`Tema: ${THEME_OPTIONS.find((option) => option.value === theme)?.label ?? "Sistema"}`}
              >
                <ThemeIcon size={15} aria-hidden="true" />
              </button>
            )}
          >
            {(close) => (
              <div className="menu">
                <p className="menu-kicker">Tema</p>
                {THEME_OPTIONS.map(({ value, label, Icon }) => (
                  <button
                    key={value}
                    type="button"
                    className={cn("menu-row", theme === value && "is-active")}
                    onClick={() => {
                      setTheme(value);
                      close();
                    }}
                  >
                    <Icon size={13} aria-hidden="true" />
                    <span className="menu-row-main">{label}</span>
                    {theme === value ? (
                      <Check size={13} aria-hidden="true" />
                    ) : null}
                  </button>
                ))}
              </div>
            )}
          </Popover>
        </div>
      </div>
    </header>
  );
}
