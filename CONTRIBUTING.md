# Contribuir a Estela

Gracias por querer sumar. Estela es un proyecto abierto de Crafter Station: código bajo MIT y datos bajo CC-BY-4.0. Se aceptan ciudades nuevas, tiendas nuevas, precios actualizados, perfumes mejor ubicados en el espectro y mejoras de código o de mapa.

## Setup

```bash
bun install
bun dev        # http://localhost:3033
```

Requisitos: Bun 1.5+, Node 22+. Usa Bun para scripts, tests, lint y formato (`bun lint`, `bun fmt`, `bun check`, `bun test`). No se aceptan PRs con `package-lock.json`, configuraciones de ESLint, Prettier o Biome, ni dependencias que solo existan para evitar un archivo de datos.

## Reglas que no se negocian

1. **Cero PII.** Nada de direcciones de casa, teléfonos personales, correos privados, nombres de personas privadas ni coordenadas residenciales. Los orígenes son hitos públicos.
2. **Cero precios inventados.** Cada monto necesita `sizeMl`, `amount` entero, `Source` con `kind`, `url` opcional y `checkedAt`.
3. **Cero disponibilidad inventada.** `confirmado` exige evidencia; `consultar` es el valor por defecto; `alternativa` exige sustituto con etiqueta.
4. **HTTPS siempre.** No se aceptan URLs `http://` ni teselas de Esri o `tile.openstreetmap.org`.
5. **Datos solo con licencia.** Ver `DATA_LICENSE` y `ASSET_LICENSE.md`.
6. **Una unidad lógica por PR.** Un cambio de datos y su fuente, no cinco ciudades mezcladas con un refactor.

## Añadir una ciudad

1. Copia `skills/estela/templates/city-pack.template.ts` a `src/data/cities/<ciudad>.ts` y exporta el pack con `defineCityPack`.
2. Rellena `id`, `code`, `name`, `country`, `currency`, `center` y `bounds` (`[lat, lon]`), `defaultZoom`, `detourFactor`, `speedKmh`.
3. Define al menos un `Origin` público como `defaultOriginId`. Un parque, una plaza o una estación, nunca una dirección particular.
4. Agrupa las tiendas en `zones` con `zoomTarget` entre 12 y 14.5 para que el mapa abra en píldoras de tienda y no en pines sueltos.
5. Registra cada tienda con dirección pública, coordenadas del local, horario, contacto de negocio y al menos una oferta.
6. Registra precios por tamaño con su fuente. Si solo hay un tamaño publicado, registra solo ese.
7. Actualiza `verifiedAt` con la fecha de la última verificación real.
8. Verifica:

```bash
bun run validate
bun run check:pii
bun test
bun run typecheck
bun run build
```

Invariantes que la validación exige:

- cada `store.zoneId` existe en `zones`;
- cada `offer.perfumeId` existe en `src/data/catalog.ts` o en `extraPerfumes` del pack;
- `defaultOriginId` existe en `origins`;
- ids únicos dentro de cada arreglo y con formato slug (`minusculas-con-guiones`);
- al menos un precio o una oferta con disponibilidad honesta por tienda.

## Actualizar precios

Sigue `skills/estela/references/research-protocol.md`. En corto:

1. Verifica el monto en una fuente de nivel 1 a 3 (sitio oficial, WhatsApp del negocio, visita a tienda).
2. Un `Price` por tamaño real. Sin promedios, sin extrapolar de 50 a 100 ml, sin decimales.
3. Actualiza `source.url` y `source.checkedAt` con la fecha real de lectura.
4. Ajusta `availability`: `confirmado` solo con evidencia del tamaño exacto, `consultar` en cualquier duda.
5. Si un precio tiene más de 30 días, actualízalo o bájalo a `consultar`.

## Añadir o reubicar un perfume

1. Usa `skills/estela/references/spectrum-placement.md`: dos ejes en `[-1, 1]`, deltas por acorde, cinco anclas de calibración.
2. `accords` lleva entre 2 y 6 claves con valores en `(0, 1]` y máximo exactamente `1`.
3. `bottle` es un `BottleGlyphSpec` paramétrico: silueta, tapa, líquido, tapa y vidrio. Nada de imágenes de marca.
4. Si de verdad hace falta una foto, debe ir en `public/bottles/` con licencia permitida y estar listada en `ASSET_LICENSE.md`. Sin EXIF: `exiftool -all= -overwrite_original <archivo>`.

## Estilo

- `bun lint` y `bun fmt` mandan: `bun run check` deja todo limpio.
- TypeScript estricto, sin `any` nuevos.
- Componentes de cliente solo donde haga falta (`"use client"`), Server Components por defecto.
- HTML de marcadores del mapa solo se construye en `src/components/map/markers/html.ts` y toda cadena pasa por `escapeHtml`.
- Enlaces externos solo por `safeHttpsUrl`, `waLink`, `buildGoogleMapsDirectionsUrl` o `buildWazeUrl`.
- Nada de acceso directo a `localStorage` fuera de `src/lib/theme.ts` y del estado de la colección.

## Mapa

- Estilo base: OpenFreeMap Positron (`https://tiles.openfreemap.org/styles/positron`), tintado en `src/components/map/basemap.ts`. Si `NEXT_PUBLIC_MAP_STYLE_LIGHT` está definido, se usa ese.
- Si el estilo remoto falla, el mapa cae a un estilo de fondo plano con el color del tema. Nunca debe romperse por red.
- Tres niveles de detalle: `Zonas` (menos de 11.45 de zoom), `Tiendas` (11.45 a 13.55, o con un perfume filtrado) y `Frascos` (13.55 o más, con esparcido radial por tienda).
- Sin claves ni tokens de mapas en el cliente. Sin teselas propietarias.

## Tests y checks

| Comando | Qué cubre |
|---|---|
| `bun run validate` | Esquema y reglas cruzadas de catálogo, presets y city packs |
| `bun run check:pii` | Datos personales, URLs no HTTPS y marcadores privados |
| `bun run check:contrast` | Pares de color usados en pines, píldoras y etiquetas |
| `bun test` | Anclas del espectro, optimalidad del solver, geometría de spiderfy |
| `bun run typecheck` | Tipos estrictos en todo el repo |
| `bun run build` | Build de producción |

CI corre esa misma lista en cada PR. Un check rojo bloquea el merge.

## Pull requests

- Rama desde `main`, con nombre descriptivo: `data/lima-surco`, `feat/mapa-frascos`, `fix/solver-empate`.
- Base `main`, sin ramas apiladas.
- Descripción con: qué cambia, por qué, fuentes usadas cuando hay datos, y captura o video cuando cambia la interfaz.
- Un PR por unidad lógica. Si tocas tres ciudades, son tres PRs salvo que compartan la misma fuente y la misma verificación.
- No commitees `public/local/*`, `.env`, capturas con datos personales ni `node_modules`.

## Revisión

Una persona mantenedora revisa datos y código. Bloquean el merge: fallos de CI, violaciones de privacidad, precios sin fuente, `http://`, teselas no permitidas, imágenes sin licencia registrada y cambios de datos sin `checkedAt` coherente.

## Licencia de las contribuciones

Al enviar un PR aceptas publicar el código bajo MIT y los datos bajo CC-BY-4.0, con atribución a Crafter Station y a las personas que contribuyeron a Estela.
