<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="brand/mark-dark.svg">
  <img alt="estela" src="brand/mark-light.svg" width="56">
</picture>

# estela

Mapa olfativo 2D interactivo, comparador real de precios `50 ml` vs `100 ml` y optimizador exacto de mínimos viajes (Set Cover) para probar perfumes en tiendas físicas.

[![ci](https://github.com/crafter-station/estela/actions/workflows/ci.yml/badge.svg)](https://github.com/crafter-station/estela/actions/workflows/ci.yml)
[![next](https://img.shields.io/badge/next_16-react_19-141413?style=flat-square&labelColor=141413)](package.json)
[![bun](https://img.shields.io/badge/bun-1.3-8A4B1F?style=flat-square&labelColor=141413)](package.json)
[![tests](https://img.shields.io/badge/tests-65_pass_%C2%B7_1852_asserts-1b5e4a?style=flat-square&labelColor=141413)](src/engine/__tests__)
[![solver](https://img.shields.io/badge/set_cover-p95_0.05_ms-6B2E4A?style=flat-square&labelColor=141413)](scripts/bench-solver.ts)
[![catalog](https://img.shields.io/badge/lima_pack-32_perfumes_%C2%B7_13_tiendas_%C2%B7_158_ofertas-8A4B1F?style=flat-square&labelColor=141413)](src/data/cities/lima.ts)
[![skill](https://img.shields.io/badge/agent_skill-estela-1b5e4a?style=flat-square&labelColor=141413)](skills/estela/SKILL.md)
[![license](https://img.shields.io/badge/code-MIT_%C2%B7_data_CC--BY--4.0-141413?style=flat-square&labelColor=141413)](LICENSE)

</div>

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/preview-dark.jpg">
    <img alt="Estela: espectro olfativo 2D, inspector de frasco y planificador de recorrido mínimo" src="docs/preview-light.jpg" width="880">
  </picture>
</p>

## Qué resuelve

Elegir un perfume (para ti o para regalar) normalmente mezcla dos decisiones separadas: **qué aromas encajan con ese perfil** y **en qué tiendas físicas conviene probarlos sin cruzar toda la ciudad**.

`estela` resuelve ambas en un export estático 100% cliente (sin cuentas, sin backend y sin guardar direcciones privadas):

- **Espectro olfativo 2D vivo.** Marca de 3 a 6 favoritos (o prueba 4 perfiles preset). Estela ajusta una elipse de afinidad con covarianza regularizada (shrinkage `λs = 3/(n+3)`, renderizada con 96 puntos exactos sin distorsión de ejes) y rankea el resto por distancia de Mahalanobis, vecinos cercanos y Jaccard ponderado de acordes. Nunca inventa porcentajes estadísticos.
- **Mínimo de viajes (Set Cover exacto).** Elige los perfumes que quieres probar y el solver evalúa en `< 0.1 ms` los subconjuntos de tiendas (`Uint32Array` bitmask DP hasta `n = 20`, heurística con poda y búsqueda de pares arriba de 20) devolviendo la frontera de Pareto (`1 parada`, `2 paradas`, `Auto`), orden exacto de visita y enlace directo a Google Maps y Waze.
- **Mapa MapLibre con 3 niveles de zoom.** OpenFreeMap Positron tintado dinámicamente a Claro y Oscuro: agrupado en clusters por zona al alejar, píldoras Airbnb con frasco + precio exacto `50 ml / 100 ml` a zoom medio, y abanico radial (*spiderfy*) con todos los frascos de la tienda al acercarte.
- **Precios `50 ml` vs `100 ml` sin conversiones engañosas.** Solo una oferta de `50 ml` entra en la columna de `50 ml` y solo `100 ml` en `100 ml`. Otros tamaños (`5 ml`, `60 ml`, `75 ml`, `80 ml`, `90 ml`) se muestran con su tamaño real, fecha de verificación (`checkedAt`) y fuente. Los sustitutos (`alternativa`) nunca se atribuyen como precio del perfume original.
- **Privacidad Zero-PII por diseño.** Todos los orígenes son hitos públicos (*Parque Kennedy*, *Parque El Olivar*, *Jockey Plaza*, etc.). La geolocalización del navegador vive solo en memoria, jamás se escribe a la URL ni a `localStorage` y se omite al abrir Google Maps.

<p align="center">
  <img alt="Estela en modo oscuro: abanico spiderfy de 21 frascos reales sobre Jockey Plaza en Lima" src="docs/map-spiderfy.jpg" width="880">
</p>

## Uso rápido (web y agentes)

```sh
# 1. Correr Estela en local
git clone https://github.com/crafter-station/estela.git
cd estela
bun install
bun dev                                # http://localhost:3033

# 2. Instalar el Agent Skill (Claude Code, Codex, fx)
npx skills add crafter-station/estela
```

### Colecciones personales en local (con fotos de internet)

Si tu agente te recomienda perfumes fuera de los 32 del catálogo base, puede escribirlos en `public/local/collection.json` (archivo en `.gitignore`, cargado automáticamente solo en `localhost` / `127.0.0.1` y bloqueado en CI). En `extraPerfumes` puedes pegar directo cualquier URL `https://` de la foto del frasco (o guardarla en `public/local/bottles/<id>.jpg`): Estela la renderiza con `referrerPolicy="no-referrer"` y hace fallback limpio al glifo paramétrico si falla.

```sh
bun run validate:collection            # valida public/local/collection.json contra Zod
```

## Números verificados (corte 2026-12-26)

| Métrica | Resultado | Verificación |
| --- | --- | --- |
| Catálogo base | 32 perfumes en 4 cuadrantes (femeninos, unisex y masculinos) | `bun run validate` |
| Paquete de ciudad inicial (`lima`) | 13 tiendas reales, 7 hitos públicos, 4 zonas, 158 ofertas | `src/data/cities/lima.ts` |
| Suite de tests | 65 pass, 0 fail (1,852 aserciones, 200 seeds fuerza bruta Set Cover) | `bun test` |
| Latencia solver Set Cover | `n = 13` p95 `0.05 ms` (< 2 ms) · `n = 20` p95 `0.23 ms` (< 30 ms) | `bun run bench:solver` |
| Contraste WCAG Light y Dark | 180 / 180 pares texto/superficie `>= 4.5:1` | `bun run check:contrast` |
| Auditoría Zero-PII y seguridad | 0 coincidencias · guard AST previo a `import()` en city packs | `bun run check:pii` |
| Export estático | `out/` sin runtime de servidor (`/`, `/mapa`, `/precios`, `/metodo`) | `bun run build` |

## Agregar tu ciudad

Cada ciudad vive en un archivo declarativo puro bajo `src/data/cities/<ciudad>.ts` (validado con AST estricto antes de evaluarse + JSON Schema generado con Zod 4). Copia `skills/estela/templates/city-pack.template.ts`, completa hitos públicos, tiendas y precios con fuente + fecha, regístrala en `src/data/cities/index.ts` y corre el pipeline de verificación. Guía completa en [`CONTRIBUTING.md`](CONTRIBUTING.md).

<details>
<summary>Estructura del repositorio y comandos de verificación</summary>

```sh
bun run check              # lint + formato + TypeScript strict
bun run typecheck          # TypeScript strict
bun test                   # 65 tests (elipse, afinidad, Set Cover, precios, rutas, seguridad)
bun run gen:schema         # genera schema/{catalog,city-pack,collection}.schema.json
bun run validate           # guard AST + validación Zod + bounds + fechas
bun run check:pii          # escáner Zero-PII (acepta .pii-denylist local gitignored)
bun run check:contrast     # verifica >= 4.5:1 en Light y Dark
bun run bench:solver       # benchmark p95 de Set Cover (n=13 y n=20)
bun run build              # export estático Next.js 16 en out/
```

- `src/data/`: esquema Zod (`schema.ts`), catálogo (`catalog.ts`), presets (`presets.ts`) y paquetes de ciudad (`cities/lima.ts`).
- `src/engine/`: geometría, elipse regularizada, afinidad, Set Cover exacto, rutas (Held-Karp / 2-opt), precios y saneamiento (`escape.ts`).
- `src/components/`: `bottle/` (réplicas de estudio + `BottleGlyph` fallback), `spectrum/`, `map/` (MapLibre + OpenFreeMap Positron tintado + spiderfy), `prices/` y `shell/`.
- `skills/estela/`: `SKILL.md`, referencias de modelo/coordenadas/investigación/privacidad y templates.
- `public/bottles/`: 32 réplicas fotorrealistas transparentes `.webp` generadas para Estela (ver [`ASSET_LICENSE.md`](ASSET_LICENSE.md)).
- `scripts/`: generación de JSON Schema, validador AST, guard Zero-PII, contraste WCAG y benchmark.

</details>

## Licencias

- **Código fuente y glifos SVG:** [MIT](LICENSE).
- **Catálogo olfativo y paquetes de ciudad (`src/data/`):** [CC-BY-4.0](DATA_LICENSE).
- **Imágenes de frascos (`public/bottles/*.webp`):** réplicas de estudio `own-work` generadas para Estela; ver registro completo en [`ASSET_LICENSE.md`](ASSET_LICENSE.md).

---

<p align="center">
  Construido en Lima por <a href="https://github.com/crafter-station">Crafter Station</a>
</p>
