#!/usr/bin/env node
/* Fusionne src/i18n/parts/*.<lang>.json dans src/i18n/<lang>.js (EN, ES).
   Ne garde que les clés réellement utilisées dans src/ (voir i18n-check). */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const PARTS = path.join(ROOT, "src/i18n/parts");
const used = new Set(JSON.parse(execFileSync("node", [path.join(ROOT, "scripts/i18n-check.mjs"), "--keys"], { encoding: "utf8", maxBuffer: 64 << 20 })));

for (const lang of ["en", "es"]) {
  const out = {};
  const conflicts = [];
  for (const f of fs.readdirSync(PARTS).filter((f) => f.endsWith(`.${lang}.json`)).sort()) {
    const d = JSON.parse(fs.readFileSync(path.join(PARTS, f), "utf8"));
    for (const [k, v] of Object.entries(d)) {
      if (!used.has(k)) continue;
      if (k in out && out[k] !== v) conflicts.push(`${f}: ${JSON.stringify(k).slice(0, 70)}`);
      if (!(k in out)) out[k] = v;
    }
  }
  const keys = Object.keys(out).sort((a, b) => a.localeCompare(b, "fr"));
  const body = keys.map((k) => `  ${JSON.stringify(k)}: ${JSON.stringify(out[k])},`).join("\n");
  fs.writeFileSync(path.join(ROOT, `src/i18n/${lang}.js`),
    `/* Traductions ${lang.toUpperCase()} — clé = texte français. Fichier généré par\n   scripts/i18n-merge.mjs à partir de src/i18n/parts/*.${lang}.json : modifier les parts. */\nexport default {\n${body}\n};\n`);
  console.log(`${lang}: ${keys.length} clés${conflicts.length ? `, ${conflicts.length} doublons divergents (1re version gardée)` : ""}`);
  conflicts.slice(0, 10).forEach((c) => console.log("   ", c));
}
