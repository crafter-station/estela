import { mkdirSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { z } from "zod";
import {
  CatalogSchema,
  CityPackSchema,
  CollectionSchema,
} from "../src/data/schema";

const OUT_DIR = join(resolve(import.meta.dir, ".."), "schema");
const LINE_WIDTH = 80;

const TARGETS = [
  { name: "catalog", schema: CatalogSchema },
  { name: "city-pack", schema: CityPackSchema },
  { name: "collection", schema: CollectionSchema },
];

function isPrimitive(
  value: unknown,
): value is string | number | boolean | null {
  return (
    value === null || ["string", "number", "boolean"].includes(typeof value)
  );
}

function inlineArray(value: unknown[]): string {
  return `[${value.map((item) => JSON.stringify(item)).join(", ")}]`;
}

function printArray(value: unknown[], indent: string, suffix: string): string {
  if (value.length === 0) return `${indent}[]${suffix}`;
  const inner = `${indent}  `;
  const items = value.map((item, index) =>
    printValue(item, inner, index === value.length - 1 ? "" : ","),
  );
  return `${indent}[\n${items.join("\n")}\n${indent}]${suffix}`;
}

function printValue(value: unknown, indent: string, suffix: string): string {
  if (isPrimitive(value)) return `${indent}${JSON.stringify(value)}${suffix}`;
  if (Array.isArray(value)) return printArray(value, indent, suffix);
  if (typeof value === "object" && value !== null)
    return printObject(value as Record<string, unknown>, indent, suffix);
  return `${indent}${JSON.stringify(value)}${suffix}`;
}

function printObject(
  value: Record<string, unknown>,
  indent: string,
  suffix: string,
): string {
  const entries = Object.entries(value);
  if (entries.length === 0) return `${indent}{}${suffix}`;
  const inner = `${indent}  `;
  const lines = entries.map(([key, entryValue], index) => {
    const separator = index === entries.length - 1 ? "" : ",";
    const prefix = `${inner}${JSON.stringify(key)}: `;
    if (Array.isArray(entryValue) && entryValue.every(isPrimitive)) {
      const inline = inlineArray(entryValue);
      if (prefix.length + inline.length + separator.length <= LINE_WIDTH) {
        return `${prefix}${inline}${separator}`;
      }
    }
    return `${prefix}${printValue(entryValue, inner, separator).slice(inner.length)}`;
  });
  return `${indent}{\n${lines.join("\n")}\n${indent}}${suffix}`;
}

mkdirSync(OUT_DIR, { recursive: true });

for (const target of TARGETS) {
  const jsonSchema = z.toJSONSchema(target.schema, {
    target: "draft-2020-12",
    io: "input",
  }) as Record<string, unknown>;
  const path = join(OUT_DIR, `${target.name}.schema.json`);
  writeFileSync(path, `${printObject(jsonSchema, "", "")}\n`, "utf8");
  console.log(`schema/${target.name}.schema.json`);
}
