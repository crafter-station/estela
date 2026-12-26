import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import ts from "typescript";

const ROOT = resolve(import.meta.dir, "..");
const SCAN_ROOTS = ["src", "skills", "public"];
const LOCAL_DIR = join(ROOT, "public", "local");
const DENYLIST_FILE = join(ROOT, ".pii-denylist");
const TEXT_EXTENSIONS = new Set([
  ".ts",
  ".tsx",
  ".js",
  ".jsx",
  ".mjs",
  ".cjs",
  ".json",
  ".css",
  ".md",
  ".mdx",
  ".html",
  ".svg",
  ".txt",
  ".yml",
  ".yaml",
]);

function escapeRegex(raw: string): string {
  return raw.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function unicodeWord(pattern: string): RegExp {
  return new RegExp(
    `(^|[^\\p{L}\\p{N}_])(?:${pattern})(?=$|[^\\p{L}\\p{N}_])`,
    "iu",
  );
}

const TEXT_RULES: Array<{ label: string; pattern: RegExp }> = [
  { label: "personal-kinship", pattern: unicodeWord("mam[aá]") },
  { label: "local-abs-path", pattern: /\/Users\/[A-Za-z0-9._-]+\//u },
  {
    label: "private-email",
    pattern:
      /[A-Za-z0-9._%+-]+@(?:gmail|hotmail|outlook|yahoo|icloud)\.[a-z]{2,}/iu,
  },
  {
    label: "secret-key",
    pattern:
      /\b(?:sk_[A-Za-z0-9]{16,}|ghp_[A-Za-z0-9]{20,}|AIza[0-9A-Za-z_-]{30,})\b/u,
  },
  { label: "private-key", pattern: /BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY/u },
  { label: "banned-tiles-esri", pattern: /arcgisonline\.com/iu },
  { label: "banned-tiles-osm", pattern: /tile\.openstreetmap\.org/iu },
];

if (existsSync(DENYLIST_FILE)) {
  const customTerms = readFileSync(DENYLIST_FILE, "utf8")
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line.length >= 3 && !line.startsWith("#"));
  for (let i = 0; i < customTerms.length; i += 1) {
    TEXT_RULES.push({
      label: `custom-denylist-${i + 1}`,
      pattern: unicodeWord(escapeRegex(customTerms[i])),
    });
  }
}

const STREET_PATTERN = /(Jr|Av|Calle|Psje)\.?\s.*\d{2,}/i;

interface Finding {
  file: string;
  line: number;
  label: string;
}

const findings: Finding[] = [];

function pushFinding(file: string, line: number, label: string): void {
  findings.push({ file, line, label });
}

function walkFiles(dir: string, acc: string[]): void {
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    const rel = relative(ROOT, full);
    if (rel === "public/local" || rel.startsWith("public/local/")) continue;
    if (
      entry === "node_modules" ||
      entry === ".next" ||
      entry === "out" ||
      entry === ".git"
    )
      continue;
    const stats = statSync(full);
    if (stats.isDirectory()) {
      walkFiles(full, acc);
      continue;
    }
    const dot = entry.lastIndexOf(".");
    const extension = dot >= 0 ? entry.slice(dot) : "";
    if (TEXT_EXTENSIONS.has(extension)) acc.push(full);
  }
}

function checkOrigins(file: string, source: string): void {
  const sourceFile = ts.createSourceFile(
    file,
    source,
    ts.ScriptTarget.ES2022,
    true,
  );
  const visit = (node: ts.Node): void => {
    if (
      ts.isPropertyAssignment(node) &&
      node.name.getText(sourceFile) === "origins"
    ) {
      const value = node.initializer;
      if (ts.isArrayLiteralExpression(value)) {
        for (const element of value.elements) {
          if (!ts.isObjectLiteralExpression(element)) continue;
          for (const property of element.properties) {
            if (!ts.isPropertyAssignment(property)) continue;
            const key = property.name.getText(sourceFile);
            if (key !== "label" && key !== "id" && key !== "address") continue;
            if (!ts.isStringLiteralLike(property.initializer)) continue;
            const text = property.initializer.text;
            if (STREET_PATTERN.test(text)) {
              const { line } = sourceFile.getLineAndCharacterOfPosition(
                property.getStart(sourceFile),
              );
              pushFinding(file, line + 1, `origen con calle numerada (${key})`);
            }
          }
        }
      }
    }
    ts.forEachChild(node, visit);
  };
  visit(sourceFile);
}

const files: string[] = [];
for (const root of SCAN_ROOTS) {
  const dir = join(ROOT, root);
  try {
    if (!statSync(dir).isDirectory()) continue;
  } catch {
    continue;
  }
  walkFiles(dir, files);
}

function collectLocalJson(dir: string, acc: string[]): void {
  let entries: string[];
  try {
    entries = readdirSync(dir);
  } catch {
    return;
  }
  for (const entry of entries) {
    const full = join(dir, entry);
    const stats = statSync(full);
    if (stats.isDirectory()) {
      collectLocalJson(full, acc);
      continue;
    }
    if (entry.endsWith(".json")) acc.push(full);
  }
}

if (process.env.CI) {
  const localFiles: string[] = [];
  collectLocalJson(LOCAL_DIR, localFiles);
  for (const file of localFiles)
    pushFinding(relative(ROOT, file), 1, "datos-locales-ci");
}

for (const file of files) {
  const rel = relative(ROOT, file);
  const source = readFileSync(file, "utf8");
  const lines = source.split("\n");
  for (const rule of TEXT_RULES) {
    for (let index = 0; index < lines.length; index += 1) {
      if (rule.pattern.test(lines[index])) {
        pushFinding(rel, index + 1, rule.label);
      }
    }
  }
  if (rel.startsWith("src/data/cities/")) checkOrigins(rel, source);
}

if (findings.length > 0) {
  for (const finding of findings) {
    console.error(`${finding.file}:${finding.line} [${finding.label}]`);
  }
  console.error(
    `\n${findings.length} hallazgo(s) de PII o proveedor no permitido`,
  );
  process.exit(1);
}

console.log(`pii ok: ${files.length} archivos revisados, sin coincidencias`);
