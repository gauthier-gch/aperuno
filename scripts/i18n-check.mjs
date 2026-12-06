#!/usr/bin/env node
/* =========================================================================
   Vérification des traductions.
   Extrait de src/ toutes les clés (texte FR) passées à t(), tn(), msg(),
   msgn(), err() et N_(), puis compare avec src/i18n/en.js et es.js.

     node scripts/i18n-check.mjs            → rapport (clés manquantes / inutiles)
     node scripts/i18n-check.mjs --keys     → JSON de toutes les clés
     node scripts/i18n-check.mjs --missing en → JSON des clés sans traduction EN

   Règle : le 1er argument (2e et 3e pour tn / msgn) doit être une chaîne
   littérale ("…", '…' ou `…` sans ${}). Les valeurs variables passent en
   paramètres : t("{name} gagne", { name }).
   Code de sortie 1 si une clé est manquante ou si un appel est invalide.
   ========================================================================= */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SRC = path.join(ROOT, "src");
const FNS = { t: [0], tn: [1, 2], msg: [0], msgn: [1, 2], err: [0], N_: [0] };

function files(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((d) => {
    const p = path.join(dir, d.name);
    if (d.isDirectory()) return files(p);
    return /\.(jsx?|mjs)$/.test(d.name) && !/^(i18n|en|es)\.js$/.test(d.name) ? [p] : [];
  });
}

/* Lit une chaîne littérale à partir de src[i] (guillemet ouvrant). */
function readString(src, i) {
  const q = src[i];
  let out = "";
  let j = i + 1;
  while (j < src.length && src[j] !== q) {
    if (src[j] === "\\") {
      const c = src[j + 1];
      const map = { n: "\n", t: "\t", "\\": "\\", '"': '"', "'": "'", "`": "`" };
      if (c === "u") { out += String.fromCharCode(parseInt(src.slice(j + 2, j + 6), 16)); j += 6; continue; }
      out += map[c] != null ? map[c] : c;
      j += 2;
      continue;
    }
    if (q === "`" && src[j] === "$" && src[j + 1] === "{") return { bad: true, end: j };
    out += src[j++];
  }
  return { value: out, end: j + 1 };
}

/* Sépare les arguments d'un appel (niveau 0) : renvoie leurs positions. */
function args(src, i) {
  const res = [];
  let depth = 0, start = i;
  for (let j = i; j < src.length; j++) {
    const c = src[j];
    if (c === '"' || c === "'" || c === "`") { const r = readString(src, j); j = (r.end || j + 1) - 1; if (r.bad) { // saute le template
        let d = 0; for (j = r.end; j < src.length; j++) { if (src[j] === "{") d++; else if (src[j] === "}") { if (d === 0) break; d--; } }
        while (j < src.length && src[j] !== "`") j++;
      } continue; }
    if (c === "(" || c === "[" || c === "{") depth++;
    else if (c === ")" || c === "]" || c === "}") {
      if (depth === 0) { res.push([start, j]); return res; }
      depth--;
    } else if (c === "," && depth === 0) { res.push([start, j]); start = j + 1; }
  }
  return res;
}

/* Remplace les commentaires par des espaces (lignes conservées). */
function stripComments(src) {
  let out = "";
  for (let i = 0; i < src.length; i++) {
    const c = src[i];
    if (c === '"' || c === "'" || c === "`") {
      let j = i + 1;
      while (j < src.length && src[j] !== c) { if (src[j] === "\\") j++; else if (c !== "`" && src[j] === "\n") break; j++; }
      out += src.slice(i, j + 1); i = j; continue;
    }
    if (c === "/" && src[i + 1] === "*") {
      const j = src.indexOf("*/", i + 2); const e = j < 0 ? src.length : j + 2;
      out += src.slice(i, e).replace(/[^\n]/g, " "); i = e - 1; continue;
    }
    if (c === "/" && src[i + 1] === "/" && !/[:\w]$/.test(src.slice(Math.max(0, i - 1), i))) {
      let j = src.indexOf("\n", i); if (j < 0) j = src.length;
      out += " ".repeat(j - i); i = j - 1; continue;
    }
    out += c;
  }
  return out;
}

export function extract() {
  const keys = new Map(); // clé → [fichier:ligne]
  const problems = [];
  const re = /(?<![\w.$])(t|tn|msg|msgn|err|N_)\(/g;
  for (const f of files(SRC)) {
    const src = stripComments(fs.readFileSync(f, "utf8"));
    const rel = path.relative(ROOT, f);
    let m;
    while ((m = re.exec(src))) {
      const fn = m[1];
      // ignore les définitions : function t(  / export function msg(
      const before = src.slice(Math.max(0, m.index - 9), m.index);
      if (/function\s*$/.test(before)) continue;
      const line = src.slice(0, m.index).split("\n").length;
      const list = args(src, m.index + m[0].length);
      for (const k of FNS[fn]) {
        const a = list[k];
        if (!a) { problems.push(`${rel}:${line} ${fn}() : argument ${k + 1} manquant`); continue; }
        const raw = src.slice(a[0], a[1]).trim();
        const q = raw[0];
        // Argument variable (ex. t(g.name), clé déclarée ailleurs via N_()) : accepté.
        if (!(q === '"' || q === "'" || q === "`")) continue;
        const r = readString(raw, 0);
        if (r.bad || r.end !== raw.length) { problems.push(`${rel}:${line} ${fn}() : texte non littéral → ${raw.slice(0, 60)}`); continue; }
        if (!keys.has(r.value)) keys.set(r.value, []);
        keys.get(r.value).push(`${rel}:${line}`);
      }
    }
  }
  return { keys, problems };
}

async function dict(lang) {
  const p = path.join(SRC, "i18n", `${lang}.js`);
  return (await import(pathToFileURL(p).href + "?" + Date.now())).default || {};
}

/* {placeholders} d'un texte, triés. */
const ph = (s) => (s.match(/\{\w+\}/g) || []).sort().join(",");

const argv = process.argv.slice(2);
const { keys, problems } = extract();
if (argv[0] === "--keys") {
  console.log(JSON.stringify([...keys.keys()], null, 1));
} else if (argv[0] === "--missing") {
  const d = await dict(argv[1]);
  console.log(JSON.stringify([...keys.keys()].filter((k) => !(k in d)), null, 1));
} else {
  let bad = problems.length;
  problems.forEach((p) => console.log("⚠️ ", p));
  for (const lang of ["en", "es"]) {
    const d = await dict(lang);
    const missing = [...keys.keys()].filter((k) => !(k in d));
    const unused = Object.keys(d).filter((k) => !keys.has(k));
    const phBad = [...keys.keys()].filter((k) => k in d && ph(k) !== ph(d[k]));
    console.log(`${lang}: ${keys.size - missing.length}/${keys.size} traduites, ${missing.length} manquantes, ${unused.length} inutiles, ${phBad.length} {paramètres} incohérents`);
    missing.slice(0, 15).forEach((k) => console.log("   manquante :", JSON.stringify(k).slice(0, 110), "←", keys.get(k)[0]));
    phBad.slice(0, 15).forEach((k) => console.log("   {param} :", JSON.stringify(k).slice(0, 80), "→", JSON.stringify(d[k]).slice(0, 80)));
    bad += missing.length + phBad.length;
  }
  process.exit(bad ? 1 : 0);
}
