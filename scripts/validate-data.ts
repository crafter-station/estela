import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import ts from "typescript";
import { z } from "zod";
import { CATALOG } from "../src/data/catalog";
import { DEFAULT_PRESET_ID, PRESETS } from "../src/data/presets";
import {
  AccordSchema,
  CityPackSchema,
  CollectionSchema,
  PerfumeSchema,
  PresetProfileSchema,
} from "../src/data/schema";
import type { CityPack, Collection } from "../src/data/types";

const ROOT = resolve(import.meta.dir, "..");
const CITIES_DIR = join(ROOT, "src", "data", "cities");
const TODAY = new Date().toISOString().slice(0, 10);

// Los acordes viajan parciales (2 a 6 claves), no como record exhaustivo.
const AccordsSchema = z
  .partialRecord(AccordSchema, z.number().gt(0).lte(1))
  .refine(
    (obj) => {
      const values = Object.values(obj).filter(
        (value): value is number => typeof value === "number",
      );
      return (
        values.length >= 2 && values.length <= 6 && Math.max(...values) === 1
      );
    },
    {
      message:
        "accords debe tener entre 2 y 6 claves con valores en (0, 1] y maximo 1",
    },
  );

const CatalogDataSchema = z
  .array(PerfumeSchema.extend({ accords: AccordsSchema }))
  .min(1);

const errors: string[] = [];
const warnings: string[] = [];

function fail(message: string): void {
  errors.push(message);
}

function warn(message: string): void {
  warnings.push(message);
}

function isCalendarDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return (
    !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value
  );
}

function withinBounds(pack: CityPack, lat: number, lon: number): boolean {
  const [[minLon, minLat], [maxLon, maxLat]] = pack.bounds;
  return lat >= minLat && lat <= maxLat && lon >= minLon && lon <= maxLon;
}

function checkGuardedSyntax(file: string): void {
  const rel = `src/data/cities/${file}`;
  const source = ts.createSourceFile(
    rel,
    readFileSync(join(CITIES_DIR, file), "utf8"),
    ts.ScriptTarget.ES2022,
    true,
  );

  const parseDiagnostics =
    (source as unknown as { parseDiagnostics?: readonly ts.Diagnostic[] })
      .parseDiagnostics ?? [];
  if (parseDiagnostics.length > 0) {
    const lines = new Set<number>();
    for (const diagnostic of parseDiagnostics) {
      const position = source.getLineAndCharacterOfPosition(
        diagnostic.start ?? 0,
      );
      lines.add(position.line + 1);
    }
    for (const line of lines)
      fail(`${rel}: error de sintaxis en la linea ${line}`);
    return;
  }

  const statements = source.statements;
  const imports = statements.filter(ts.isImportDeclaration);
  const exportsDefault = statements.filter(
    (statement) =>
      ts.isExportAssignment(statement) && !statement.isExportEquals,
  );
  const others = statements.filter(
    (statement) =>
      !ts.isImportDeclaration(statement) && !ts.isExportAssignment(statement),
  );

  if (others.length > 0)
    fail(`${rel}: solo se permite un import y un export default`);
  if (imports.length !== 1) fail(`${rel}: debe existir exactamente un import`);
  if (exportsDefault.length !== 1)
    fail(`${rel}: debe existir exactamente un export default`);

  const declaration = imports[0];
  if (!declaration) return;
  if (
    declaration.moduleSpecifier.getText(source).replace(/["']/g, "") !==
    "../schema"
  ) {
    fail(`${rel}: el import debe apuntar a "../schema"`);
  }
  const clause = declaration.importClause;
  if (!clause || clause.isTypeOnly || clause.name)
    fail(`${rel}: el import debe ser con llaves y sin alias`);
  const bindings = clause?.namedBindings;
  if (!bindings || !ts.isNamedImports(bindings)) {
    fail(`${rel}: el import debe usar llaves`);
  } else {
    const elements = bindings.elements;
    if (elements.length !== 1)
      fail(`${rel}: debe importar solo defineCityPack`);
    const first = elements[0];
    if (first && (first.name.text !== "defineCityPack" || first.propertyName)) {
      fail(`${rel}: debe importar defineCityPack sin alias`);
    }
  }

  const assignment = exportsDefault[0];
  if (!assignment || !ts.isExportAssignment(assignment)) return;
  const call = assignment.expression;
  if (
    !ts.isCallExpression(call) ||
    !ts.isIdentifier(call.expression) ||
    call.expression.text !== "defineCityPack"
  ) {
    fail(`${rel}: el export default debe ser defineCityPack({...})`);
    return;
  }
  if (call.arguments.length !== 1)
    fail(`${rel}: defineCityPack debe recibir un solo argumento`);
  const argument = call.arguments[0];
  if (!argument || !ts.isObjectLiteralExpression(argument)) {
    fail(`${rel}: el argumento debe ser un object literal puro`);
    return;
  }

  const walk = (node: ts.Node): void => {
    if (ts.isSpreadAssignment(node) || ts.isSpreadElement(node)) {
      fail(`${rel}: no se permiten spreads`);
    }
    if (
      ts.isArrowFunction(node) ||
      ts.isFunctionExpression(node) ||
      ts.isFunctionDeclaration(node) ||
      ts.isMethodDeclaration(node) ||
      ts.isClassDeclaration(node)
    ) {
      fail(`${rel}: no se permiten funciones dentro del pack`);
    }
    if (ts.isCallExpression(node) && node !== call) {
      fail(`${rel}: no se permiten llamadas dentro del pack`);
    }
    if (
      ts.isPropertyAccessExpression(node) ||
      ts.isElementAccessExpression(node)
    ) {
      fail(
        `${rel}: no se permiten accesos a propiedades externas dentro del pack`,
      );
    }
    ts.forEachChild(node, walk);
  };
  walk(argument);
}

function loadCatalog(): Map<string, { sizesMl: number[] }> {
  const parsed = CatalogDataSchema.safeParse(CATALOG);
  if (!parsed.success) {
    for (const issue of parsed.error.issues) {
      fail(`catalog: ${issue.path.join(".")} ${issue.message}`);
    }
  }
  const byId = new Map<string, { sizesMl: number[] }>();
  for (const perfume of CATALOG) {
    if (byId.has(perfume.id)) fail(`catalog: id duplicado ${perfume.id}`);
    byId.set(perfume.id, { sizesMl: perfume.sizesMl });
  }
  if (CATALOG.length === 0) fail("catalog: esta vacio");
  return byId;
}

function checkPresets(catalogIds: Map<string, { sizesMl: number[] }>): void {
  const parsed = PresetProfileSchema.array().safeParse(PRESETS);
  if (!parsed.success) {
    for (const issue of parsed.error.issues)
      fail(`presets: ${issue.path.join(".")} ${issue.message}`);
  }
  const seen = new Set<string>();
  for (const preset of PRESETS) {
    if (seen.has(preset.id)) fail(`presets: id duplicado ${preset.id}`);
    seen.add(preset.id);
    for (const favorite of preset.favoriteIds) {
      if (!catalogIds.has(favorite))
        fail(
          `presets: ${preset.id} referencia un perfume inexistente (${favorite})`,
        );
    }
  }
  if (!seen.has(DEFAULT_PRESET_ID))
    fail(`presets: DEFAULT_PRESET_ID ${DEFAULT_PRESET_ID} no existe`);
}

function checkCityPack(
  file: string,
  pack: CityPack,
  catalogIds: Map<string, { sizesMl: number[] }>,
): void {
  const rel = `src/data/cities/${file}`;
  const parsed = CityPackSchema.safeParse(pack);
  if (!parsed.success) {
    for (const issue of parsed.error.issues)
      fail(`${rel}: ${issue.path.join(".")} ${issue.message}`);
  }

  if (!isCalendarDate(pack.verifiedAt))
    fail(`${rel}: verifiedAt invalido (${pack.verifiedAt})`);
  else if (pack.verifiedAt > TODAY)
    warn(`${rel}: verifiedAt esta en el futuro (${pack.verifiedAt})`);

  const known = new Map(catalogIds);
  for (const extra of pack.extraPerfumes ?? []) {
    if (known.has(extra.id))
      fail(`${rel}: extraPerfume duplica un id del catalogo (${extra.id})`);
    known.set(extra.id, { sizesMl: extra.sizesMl });
  }

  const originIds = new Set<string>();
  for (const origin of pack.origins) {
    if (originIds.has(origin.id)) fail(`${rel}: origen duplicado ${origin.id}`);
    originIds.add(origin.id);
    if (!withinBounds(pack, origin.lat, origin.lon))
      fail(`${rel}: origen fuera de bounds ${origin.id}`);
  }
  if (!originIds.has(pack.defaultOriginId)) {
    fail(`${rel}: defaultOriginId inexistente (${pack.defaultOriginId})`);
  }

  const zoneIds = new Set<string>();
  for (const zone of pack.zones) {
    if (zoneIds.has(zone.id)) fail(`${rel}: zona duplicada ${zone.id}`);
    zoneIds.add(zone.id);
    if (!withinBounds(pack, zone.lat, zone.lon))
      fail(`${rel}: zona fuera de bounds ${zone.id}`);
    if (zone.heroPerfumeId && !known.has(zone.heroPerfumeId)) {
      fail(
        `${rel}: heroPerfumeId inexistente en ${zone.id} (${zone.heroPerfumeId})`,
      );
    }
  }

  const storeIds = new Set<string>();
  for (const store of pack.stores) {
    if (storeIds.has(store.id)) fail(`${rel}: tienda duplicada ${store.id}`);
    storeIds.add(store.id);
    if (!zoneIds.has(store.zoneId))
      fail(`${rel}: zoneId inexistente en ${store.id} (${store.zoneId})`);
    if (!withinBounds(pack, store.lat, store.lon))
      fail(`${rel}: tienda fuera de bounds ${store.id}`);
    const perfumeSeen = new Set<string>();
    for (const offer of store.offers) {
      if (perfumeSeen.has(offer.perfumeId))
        fail(`${rel}: oferta duplicada ${store.id} / ${offer.perfumeId}`);
      perfumeSeen.add(offer.perfumeId);
      const perfume = known.get(offer.perfumeId);
      if (!perfume) {
        fail(
          `${rel}: oferta con perfume inexistente ${store.id} / ${offer.perfumeId}`,
        );
        continue;
      }
      if (
        offer.substitute?.perfumeId &&
        !known.has(offer.substitute.perfumeId)
      ) {
        fail(
          `${rel}: sustituto inexistente en ${store.id} (${offer.substitute.perfumeId})`,
        );
      }
      for (const price of offer.prices) {
        if (!perfume.sizesMl.includes(price.sizeMl)) {
          fail(
            `${rel}: tamano ${price.sizeMl} ml no declarado en sizesMl de ${offer.perfumeId}`,
          );
        }
        if (!isCalendarDate(price.source.checkedAt)) {
          fail(
            `${rel}: checkedAt invalido en ${store.id} / ${offer.perfumeId} (${price.source.checkedAt})`,
          );
        }
      }
    }
  }
}

async function loadCityPacks(): Promise<
  Array<{ file: string; pack: CityPack }>
> {
  const files = readdirSync(CITIES_DIR).filter(
    (file) => file.endsWith(".ts") && file !== "index.ts",
  );
  if (files.length === 0) fail("cities: no hay city packs");

  for (const file of files) checkGuardedSyntax(file);
  if (errors.length > 0) {
    // Sin AST valido no se importa nada: un pack roto no debe ejecutarse.
    for (const message of errors) console.error(`error: ${message}`);
    console.error(`\n${errors.length} problema(s) de datos`);
    process.exit(1);
  }

  const packs: Array<{ file: string; pack: CityPack }> = [];
  for (const file of files) {
    const module = (await import(
      pathToFileURL(join(CITIES_DIR, file)).href
    )) as { default?: CityPack };
    if (!module.default) {
      fail(`src/data/cities/${file}: falta el export default`);
      continue;
    }
    packs.push({ file, pack: module.default });
  }
  const ids = new Set<string>();
  for (const { file, pack } of packs) {
    if (ids.has(pack.id)) fail(`cities: id duplicado ${pack.id}`);
    ids.add(pack.id);
    if (file !== `${pack.id}.ts`)
      warn(
        `src/data/cities/${file}: el archivo no coincide con el id ${pack.id}`,
      );
  }
  return packs;
}

async function checkCollection(
  packs: Array<{ file: string; pack: CityPack }>,
): Promise<void> {
  if (!process.argv.includes("--collection")) return;
  const path = join(ROOT, "public", "local", "collection.json");
  if (!existsSync(path)) {
    console.log("collection: sin public/local/collection.json, se omite");
    return;
  }
  let raw: unknown;
  try {
    raw = JSON.parse(readFileSync(path, "utf8"));
  } catch {
    fail("collection: JSON invalido");
    return;
  }
  const parsed = CollectionSchema.safeParse(raw);
  if (!parsed.success) {
    for (const issue of parsed.error.issues)
      fail(`collection: ${issue.path.join(".")} ${issue.message}`);
    return;
  }
  const collection: Collection = parsed.data;
  const defaultPack = packs[0]?.pack;
  const known = new Set<string>(CATALOG.map((perfume) => perfume.id));
  for (const extra of collection.extraPerfumes ?? []) known.add(extra.id);
  for (const id of [...collection.favorites, ...collection.want]) {
    if (!known.has(id)) fail(`collection: perfume inexistente (${id})`);
  }
  if (collection.originId && defaultPack) {
    if (
      !defaultPack.origins.some((origin) => origin.id === collection.originId)
    ) {
      fail(`collection: originId inexistente (${collection.originId})`);
    }
  }
}

async function main(): Promise<void> {
  const catalogIds = loadCatalog();
  if (CATALOG.length < 20) warn(`catalog: solo ${CATALOG.length} perfumes`);
  checkPresets(catalogIds);
  const packs = await loadCityPacks();
  for (const { file, pack } of packs) checkCityPack(file, pack, catalogIds);
  await checkCollection(packs);

  const storeCount = packs.reduce(
    (total, entry) => total + entry.pack.stores.length,
    0,
  );
  const offerCount = packs.reduce(
    (total, entry) =>
      total +
      entry.pack.stores.reduce((sum, store) => sum + store.offers.length, 0),
    0,
  );

  for (const message of warnings) console.warn(`aviso: ${message}`);

  if (errors.length > 0) {
    for (const message of errors) console.error(`error: ${message}`);
    console.error(`\n${errors.length} problema(s) de datos`);
    process.exit(1);
  }

  console.log(
    `datos ok: ${CATALOG.length} perfumes, ${PRESETS.length} presets, ${packs.length} city pack(s), ${storeCount} tiendas, ${offerCount} ofertas`,
  );
}

await main();
