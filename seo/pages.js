/* =========================================================================
   Pages SEO statiques, générées au BUILD (npm run build) à partir des données
   du jeu (src/game/constants.js) :
     /regles/                 règles complètes + modes
     /mini-jeux/              liste des mini-jeux
     /mini-jeux/<slug>/       une page par mini-jeu (ou page pilier, voir seo/pillars/)
     /mini-jeux/<slug>/<art>/ articles satellites d'un mini-jeu (seo/articles/)
     /guides/                 index de tous les guides (piliers + articles)
     /llms.txt                plan du site lisible par les IA
     /sitemap.xml             toutes les URL ci-dessus + l'accueil

   PUBLICATION ÉCHELONNÉE : chaque pilier / article a une date `published`.
   Le build n'émet que les contenus dont la date est atteinte (heure de Paris) ;
   un pilier pas encore publié laisse la page mini-jeu générique en place. Le
   workflow de déploiement reconstruit le site chaque matin, donc les contenus
   sortent tout seuls à leur date. Pour prévisualiser tout le contenu futur :
     SEO_DATE=2099-01-01 npm run build

   Ce sont de simples pages HTML (sans React ni Firebase) : rapides et lisibles
   par Google / Bing / les IA. Elles renvoient vers l'accueil pour jouer. Elles
   ne touchent ni à l'appli ni au déroulé d'une partie.
   ========================================================================= */

import { GAMES, MODE_INFO } from "../src/game/constants.js";
import { INTROS } from "./intros.js";
import { readdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const SEO_DIR = path.dirname(fileURLToPath(import.meta.url));

/* Date du jour à Paris (AAAA-MM-JJ), ou SEO_DATE pour prévisualiser. */
const TODAY = process.env.SEO_DATE ||
  new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Paris" }).format(new Date());
const isDate = (d) => /^\d{4}-\d{2}-\d{2}$/.test(d || "");

/* Contenus chargés au build (voir loadContent) — uniquement ceux publiés. */
let PILLARS = {};   // id du mini-jeu -> pilier
let ARTICLES = [];  // articles satellites publiés

const SITE = "https://aperuno.fr";
const OG_IMAGE = `${SITE}/og-image.jpg`;

// Mêmes catégories que l'onglet Règles de l'appli (src/components/Home.jsx).
const HORS_APP_KINDS = ["offapp", "facilitator", "regard", "inapp_connexion"];

/* « Défi de dé » → « defi-de-de », « C'est un 10 mais » → « c-est-un-10-mais ». */
export function slugify(name) {
  return name.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase()
    .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
}

const esc = (s) => String(s)
  .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/* Même mini-balisage que RichText (src/components/common.jsx) :
   **gras**, __souligné__, *italique*, lignes « - » = liste, ligne vide = paragraphe. */
function inline(s) {
  return s.split(/(\*\*[^*]+\*\*|__[^_]+__|\*[^*]+\*)/g).map((t) => {
    if (t.startsWith("**") && t.endsWith("**") && t.length > 4) return `<strong>${esc(t.slice(2, -2))}</strong>`;
    if (t.startsWith("__") && t.endsWith("__") && t.length > 4) return `<u>${esc(t.slice(2, -2))}</u>`;
    if (t.startsWith("*") && t.endsWith("*") && t.length > 2) return `<em>${esc(t.slice(1, -1))}</em>`;
    return esc(t);
  }).join("");
}
function richText(text) {
  const blocks = [];
  String(text || "").split("\n").forEach((line) => {
    const last = blocks[blocks.length - 1];
    if (/^\s*[-•]\s+/.test(line)) {
      const item = line.replace(/^\s*[-•]\s+/, "");
      if (last && last.type === "ul") last.items.push(item);
      else blocks.push({ type: "ul", items: [item] });
    } else if (!line.trim()) {
      blocks.push({ type: "gap" });
    } else if (last && last.type === "p") {
      last.lines.push(line);
    } else {
      blocks.push({ type: "p", lines: [line] });
    }
  });
  return blocks.map((b) => {
    if (b.type === "ul") return `<ul>${b.items.map((it) => `<li>${inline(it)}</li>`).join("")}</ul>`;
    if (b.type === "p") return `<p>${b.lines.map(inline).join("<br>")}</p>`;
    return "";
  }).join("\n");
}
/* Texte brut (meta description). */
const plain = (s) => String(s).replace(/\*\*|__|\*/g, "").replace(/\s*\n\s*-?\s*/g, " ").replace(/\s+/g, " ").trim();
const clip = (s, n = 155) => (s.length <= n ? s : s.slice(0, s.lastIndexOf(" ", n - 1)) + "…");

// Mini-jeux éphémères exclus : pages permanentes = jeux toujours présents.
const games = GAMES.filter((g) => !g.seasonal)
  .sort((a, b) => a.name.localeCompare(b.name, "fr"))
  .map((g) => ({ ...g, slug: slugify(g.name), horsApp: HORS_APP_KINDS.includes(g.kind) }));

const gameById = Object.fromEntries(games.map((g) => [g.id, g]));

async function loadDir(dir) {
  const abs = path.join(SEO_DIR, dir);
  const files = readdirSync(abs).filter((f) => f.endsWith(".js")).sort();
  const out = [];
  for (const f of files) {
    const mod = await import(pathToFileURL(path.join(abs, f)).href + `?t=${Date.now()}`);
    out.push({ file: `seo/${dir}/${f}`, ...(mod.default || Object.values(mod)[0]) });
  }
  return out;
}

/* Charge et valide piliers + articles ; ne garde que ceux publiés à TODAY. */
async function loadContent(fail) {
  const need = (o, keys) => keys.forEach((k) => { if (!o[k]) fail(`${o.file} : champ « ${k} » manquant.`); });
  const pillars = await loadDir("pillars");
  const articles = await loadDir("articles");
  const seen = new Set();
  pillars.forEach((p) => {
    need(p, ["id", "published", "title", "description", "h1", "lead", "body", "faq"]);
    if (!gameById[p.id]) fail(`${p.file} : mini-jeu « ${p.id} » inconnu.`);
    if (seen.has(p.id)) fail(`${p.file} : deux piliers pour « ${p.id} ».`);
    seen.add(p.id);
  });
  const slugs = new Set();
  articles.forEach((a) => {
    need(a, ["game", "slug", "published", "title", "description", "h1", "lead", "body"]);
    if (!gameById[a.game]) fail(`${a.file} : mini-jeu « ${a.game} » inconnu.`);
    if (!/^[a-z0-9-]+$/.test(a.slug)) fail(`${a.file} : slug invalide.`);
    const key = `${a.game}/${a.slug}`;
    if (slugs.has(key)) fail(`${a.file} : slug déjà utilisé.`);
    slugs.add(key);
  });
  [...pillars, ...articles].forEach((o) => {
    if (!isDate(o.published) || (o.updated && !isDate(o.updated))) fail(`${o.file} : date invalide (AAAA-MM-JJ).`);
  });
  const live = (o) => o.published <= TODAY;
  PILLARS = Object.fromEntries(pillars.filter(live).map((p) => [p.id, p]));
  ARTICLES = articles.filter(live).map((a) => ({
    ...a, g: gameById[a.game], path: `/mini-jeux/${gameById[a.game].slug}/${a.slug}/`,
  })).sort((x, y) => x.published.localeCompare(y.published) || x.slug.localeCompare(y.slug));
  return { total: pillars.length + articles.length, live: Object.keys(PILLARS).length + ARTICLES.length };
}

const modified = (o) => (o.updated && o.updated > o.published ? o.updated : o.published);
const frDate = (d) => new Date(d).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
const articlesOf = (gameId) => ARTICLES.filter((a) => a.game === gameId);
const pillarGames = () => games.filter((g) => PILLARS[g.id])
  .sort((x, y) => PILLARS[x.id].published.localeCompare(PILLARS[y.id].published));

function faqHtml(faq) {
  if (!faq || !faq.length) return "";
  return `<h2>❓ Questions fréquentes</h2>
<div class="faq">
${faq.map((f) => `<h3>${esc(f.q)}</h3>\n<p>${esc(f.a)}</p>`).join("\n")}
</div>`;
}
function faqLd(faq) {
  if (!faq || !faq.length) return [];
  return [{
    "@context": "https://schema.org", "@type": "FAQPage",
    mainEntity: faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  }];
}
/* Cartes de guides (articles et/ou piliers). */
function guideGrid(items) {
  return `<ul class="grid">${items.map((it) => `<li><a href="${it.path}"><b>${esc(it.label)}</b><span>${esc(clip(it.sub, 90))}</span></a></li>`).join("")}</ul>`;
}
const articleCard = (a) => ({ path: a.path, label: a.h1, sub: a.description });
const pillarCard = (g) => ({ path: `/mini-jeux/${g.slug}/`, label: PILLARS[g.id].h1, sub: PILLARS[g.id].description });

const CSS = `
*{box-sizing:border-box}
html{-webkit-text-size-adjust:100%}
body{margin:0;font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;color:#f3ecff;line-height:1.6;
  background:radial-gradient(900px 500px at 15% -5%,rgba(177,91,255,.35),transparent 60%),
  radial-gradient(800px 500px at 95% 8%,rgba(255,59,92,.28),transparent 55%),#0a0718;background-attachment:fixed;min-height:100vh}
main,header,footer{max-width:720px;margin:0 auto;padding:0 18px}
header{display:flex;align-items:center;justify-content:space-between;gap:12px;padding-top:18px;padding-bottom:6px}
.brand{display:flex;align-items:center;gap:10px;color:#f4c95d;text-decoration:none;font-weight:700;font-size:20px}
.brand img{border-radius:12px}
nav a{color:#c9b8ff;text-decoration:none;margin-left:14px;font-size:15px}
nav a:hover{color:#fff}
.crumbs{font-size:13px;opacity:.7;margin:14px 0 4px}
.crumbs a{color:#c9b8ff}
h1{font-size:30px;line-height:1.2;margin:8px 0 12px}
h2{font-size:21px;margin:30px 0 10px}
a{color:#f4c95d}
.lead{font-size:17px;opacity:.95}
.panel{background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.1);border-radius:16px;padding:16px 18px;margin:14px 0}
.panel p{margin:0}.panel p+p,.panel ul+p,.panel p+ul{margin-top:8px}
.panel ul{margin:0;padding-left:20px}
u{text-decoration-color:#ff6f86;text-underline-offset:2px}
.chips{display:flex;flex-wrap:wrap;gap:8px;margin:6px 0 4px}
.chip{font-size:13px;padding:3px 10px;border-radius:999px;background:rgba(255,255,255,.1)}
.chip.harr{background:rgba(255,59,92,.25)}
.cta{display:inline-block;margin:18px 0 6px;padding:14px 22px;border-radius:14px;font-weight:700;color:#fff;text-decoration:none;
  background:linear-gradient(135deg,#ff3b5c,#b15bff);box-shadow:0 10px 26px rgba(177,91,255,.35)}
.grid{list-style:none;padding:0;margin:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:10px}
.grid a{display:block;height:100%;padding:12px 14px;border-radius:14px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.1);color:#f3ecff;text-decoration:none}
.grid a:hover{border-color:#f4c95d}
.grid b{display:block;color:#f4c95d}
.grid span{font-size:13px;opacity:.75}
h3{font-size:17px;margin:20px 0 6px}
table{width:100%;border-collapse:collapse;font-size:15px}
.panel{overflow-x:auto}
th,td{text-align:left;padding:6px 8px;border-bottom:1px solid rgba(255,255,255,.1)}
th{color:#f4c95d;font-weight:600}
.panel table+p{margin-top:10px}
.faq h3{margin-top:16px}
footer{font-size:13px;opacity:.7;padding-top:28px;padding-bottom:40px}
footer a{color:#c9b8ff}
`;

function layout({ path, title, description, crumbs, body, jsonLd = [] }) {
  const url = `${SITE}${path}`;
  const breadcrumb = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [{ name: "apéruno", path: "/" }, ...crumbs].map((c, i) => ({
      "@type": "ListItem", position: i + 1, name: c.name, item: `${SITE}${c.path}`,
    })),
  };
  const ld = [breadcrumb, ...jsonLd]
    .map((o) => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, "\\u003c")}</script>`).join("\n");
  const crumbHtml = [{ name: "Accueil", path: "/" }, ...crumbs]
    .map((c, i, all) => (i === all.length - 1 ? esc(c.name) : `<a href="${c.path}">${esc(c.name)}</a>`)).join(" › ");
  return `<!doctype html>
<html lang="fr">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="theme-color" content="#0a0718">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<meta name="robots" content="index, follow, max-image-preview:large">
<link rel="canonical" href="${url}">
<link rel="icon" type="image/png" href="/logo_aperuno.png">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<meta property="og:type" content="article">
<meta property="og:site_name" content="apéruno">
<meta property="og:locale" content="fr_FR">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${OG_IMAGE}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(description)}">
<meta name="twitter:image" content="${OG_IMAGE}">
${ld}
<style>${CSS.trim()}</style>
</head>
<body>
<header>
  <a class="brand" href="/"><img src="/logo_aperuno.png" alt="" width="36" height="36">apéruno</a>
  <nav><a href="/regles/">Règles</a><a href="/mini-jeux/">Mini-jeux</a><a href="/guides/">Guides</a></nav>
</header>
<main>
<p class="crumbs">${crumbHtml}</p>
${body}
</main>
<footer>
  <p>🔞 apéruno est réservé aux 18 ans et plus. L'abus d'alcool est dangereux pour la santé, à consommer avec modération. Toutes les gorgées peuvent être remplacées par une boisson sans alcool.</p>
  <p><a href="/">Jouer à apéruno</a> · <a href="/regles/">Règles du jeu</a> · <a href="/mini-jeux/">Tous les mini-jeux</a> · <a href="/guides/">Guides et idées</a></p>
</footer>
</body>
</html>
`;
}

/* JSON-LD Article. Les dates ne sont indiquées que si elles sont réelles
   (contenu daté à la main) : une date fausse fait ignorer le signal par Google. */
function articleLd({ headline, path, published, updated }) {
  return {
    "@context": "https://schema.org", "@type": "Article", inLanguage: "fr-FR",
    headline, image: OG_IMAGE,
    author: { "@type": "Person", name: "Gauthier Gâche" },
    publisher: { "@type": "Organization", name: "apéruno", logo: { "@type": "ImageObject", url: `${SITE}/logo_aperuno.png` } },
    mainEntityOfPage: `${SITE}${path}`,
    ...(published ? { datePublished: published } : {}),
    ...(updated ? { dateModified: updated } : {}),
  };
}

/* Modes dont le paquet contient ce mini-jeu (« 😎 Chill · 🍺 Bar »). */
const MODE_KEYS = ["chill", "bar", "harr"];
const gameModes = (g, emoji = true) => MODE_KEYS.filter((k) => g[k] > 0)
  .map((k) => (emoji ? MODE_INFO[k].emoji + " " : "") + MODE_INFO[k].name).join(" · ");

const playCta = (label = "🎴 Jouer gratuitement sur apéruno") => `<a class="cta" href="/">${label}</a>`;

function gameGrid(list) {
  return `<ul class="grid">${list.map((g) => `<li><a href="/mini-jeux/${g.slug}/"><b>${esc(g.name)}</b><span>${gameModes(g, false)} · ${g.horsApp ? "à l'oral / physique" : "piloté par l'appli"}</span></a></li>`).join("")}</ul>`;
}

function rulesPage() {
  const modes = ["chill", "bar", "harr", "premium"].map((k) => MODE_INFO[k]);
  return layout({
    path: "/regles/",
    title: "Règles d'apéruno — le jeu à boire multijoueur en ligne",
    description: "Les règles complètes d'apéruno, le jeu de cartes à boire multijoueur en ligne : déroulé d'un tour, cartes spéciales, modes Chill, Bar, Harr et Premium et mini-jeux.",
    crumbs: [{ name: "Règles", path: "/regles/" }],
    body: `
<h1>Règles d'apéruno, le jeu à boire en ligne</h1>
<p class="lead">apéruno est un jeu de cartes à boire qui se joue <strong>depuis le téléphone de chaque joueur</strong>, de 3 à 15 joueurs. Un joueur crée un salon et partage le code, les autres le rejoignent, et la partie est synchronisée en temps réel. Pas d'installation, pas de compte.</p>
${playCta()}

<h2>🎯 Objectif</h2>
<div class="panel"><p>Se débarrasser de toutes ses cartes. Le premier à vider sa main gagne et distribue un cul sec 🥃.</p></div>

<h2>🔁 Déroulé d'un tour</h2>
<div class="panel">
<p>1️⃣ Tu <strong>pioches</strong> obligatoirement une carte, ou tu <strong>récupères</strong> celle du dessus de la défausse.<br>2️⃣ Puis tu <strong>joues</strong> une carte, ou tu en <strong>défausses</strong> une de ton choix.</p>
<p>Toutes les cartes se récupèrent dans la défausse, sauf les mini-jeux et les échanges de main, et chaque carte une seule fois par partie.</p>
<p>Une <strong>carte gorgée</strong> se distribue : tu choisis le joueur qui boit. Il peut la refuser avec un <strong>Joker</strong> ou la renvoyer avec une <strong>Relance</strong>.</p>
<p>Comme tu pioches puis joues, pour réduire ta main il faut poser <strong>plusieurs cartes d'un coup</strong> ou jouer en réaction :</p>
<ul>
<li><strong>Cartes identiques</strong> : empile-les (2 × « 2 gorgées » = 4 gorgées).</li>
<li><strong>Échange de main</strong> : tu échanges toute ta main avec un adversaire.</li>
<li><strong>Joker</strong> / <strong>Relance</strong> : se jouent en réaction (et quittent ta main).</li>
</ul>
</div>

<h2>🎲 Les cartes Jeu</h2>
<div class="panel"><p>Les cartes Jeu lancent un <a href="/mini-jeux/">mini-jeu</a>. En général, le <strong>perdant du mini-jeu boit</strong>.</p></div>

<h2>🎮 Les 4 modes de jeu</h2>
${modes.map((m) => `<div class="panel"><p><strong>${m.emoji} ${esc(m.name)}</strong> — ${esc(m.blurb)}</p></div>`).join("\n")}
<div class="panel"><p>En <strong>Premium</strong>, l'hôte règle le nombre de Jokers, +2 et +4 (jusqu'à 5× la quantité habituelle), le nombre de chaque mini-jeu (0 à 10) et les gorgées infligées au perdant d'un mini-jeu.</p></div>

<h2>🕹️ Les ${games.length} mini-jeux</h2>
${gameGrid(games)}
${playCta()}
`,
    jsonLd: [articleLd({ headline: "Règles d'apéruno, le jeu à boire en ligne", path: "/regles/" })],
  });
}

function gamesIndexPage() {
  return layout({
    path: "/mini-jeux/",
    title: `Les ${games.length} mini-jeux d'apéro et de soirée d'apéruno — règles`,
    description: `Les règles des ${games.length} mini-jeux de soirée d'apéruno : Undercover, petit bac, C'est un 10 mais, jeu du doigt, le 21, ni oui ni non, patate chaude et bien d'autres.`,
    crumbs: [{ name: "Mini-jeux", path: "/mini-jeux/" }],
    body: `
<h1>Les ${games.length} mini-jeux d'apéro d'apéruno</h1>
<p class="lead">Dans apéruno, certaines cartes déclenchent un mini-jeu : jeux d'oral, d'adresse, de bluff ou de rapidité. Une partie est pilotée par l'appli (dés, chrono, votes, cartes), d'autres se jouent à voix haute autour de la table. Le perdant boit une gorgée, avec ou sans alcool.</p>
${gameGrid(games)}
${playCta()}
`,
    jsonLd: [{
      "@context": "https://schema.org", "@type": "ItemList", name: "Mini-jeux d'apéruno",
      itemListElement: games.map((g, i) => ({ "@type": "ListItem", position: i + 1, url: `${SITE}/mini-jeux/${g.slug}/`, name: g.name })),
    }],
  });
}

function gamePage(g, i) {
  const pillar = PILLARS[g.id];
  const intro = INTROS[g.id] ||
    `${g.name} est l'un des mini-jeux de soirée d'apéruno, déclenché quand un joueur pose une carte Jeu.`;
  const others = games.filter((o) => o.id !== g.id);
  // Quelques suggestions voisines (rotation), pour le maillage interne.
  const related = Array.from({ length: 6 }, (_, k) => others[(i + k * 4) % others.length]);
  const path = `/mini-jeux/${g.slug}/`;
  const crumbs = [{ name: "Mini-jeux", path: "/mini-jeux/" }, { name: g.name, path }];
  const chips = `<div class="chips">
  <span class="chip${g.harrOnly ? " harr" : ""}">${g.harrOnly ? "🔥 Mode Harr uniquement" : gameModes(g)}</span>
  <span class="chip">${g.horsApp ? "🗣️ Se joue à l'oral / physiquement" : "📱 Piloté par l'appli"}</span>
  ${g.duel ? `<span class="chip">⚔️ Duel</span>` : ""}
</div>`;
  const footerLinks = `
<h2>D'autres mini-jeux d'apéro</h2>
${gameGrid(related)}
<p><a href="/mini-jeux/">Voir les ${games.length} mini-jeux</a> · <a href="/regles/">Règles complètes d'apéruno</a></p>
`;

  if (pillar) {
    const guides = articlesOf(g.id);
    return layout({
      path, crumbs,
      title: pillar.title,
      description: pillar.description,
      body: `
<h1>${esc(pillar.h1)}</h1>
${chips}
<p class="lead">${pillar.lead}</p>
<p class="crumbs">Mis à jour le ${frDate(modified(pillar))}</p>
${pillar.body}
${guides.length ? `<h2>📚 Nos guides ${esc(g.name)}</h2>\n${guideGrid(guides.map(articleCard))}` : ""}
${playCta(`🎴 Jouer à ${esc(g.name)} sur apéruno`)}
${faqHtml(pillar.faq)}
${footerLinks}`,
      jsonLd: [articleLd({ headline: pillar.h1, path, published: pillar.published, updated: modified(pillar) }), ...faqLd(pillar.faq)],
    });
  }

  return layout({
    path, crumbs,
    title: `${g.name} : règles du jeu et comment y jouer | apéruno`,
    description: clip(plain(intro)),
    body: `
<h1>${esc(g.name)} — règles du jeu</h1>
${chips}
<p class="lead">${esc(intro)}</p>

<h2>📜 Règles</h2>
<div class="panel">
${richText(g.rule)}
</div>

<h2>Comment y jouer dans apéruno ?</h2>
<p>${esc(g.name)} est l'un des ${games.length} mini-jeux d'apéruno, le jeu de cartes multijoueur en ligne pour l'apéro. Il se déclenche quand un joueur pose une <strong>carte Jeu</strong>${g.harrOnly ? ", uniquement en mode <strong>Harr</strong> (ou en <strong>Premium</strong> si l'hôte l'ajoute au paquet)" : ""}. ${g.horsApp ? "L'appli annonce le mini-jeu et ses règles à tout le monde, puis il se joue autour de la table ; le lanceur indique ensuite le perdant." : "L'appli gère tout sur les téléphones des joueurs, et le résultat s'affiche chez tout le monde en même temps."} Gratuit, sans installation, de 3 à 15 joueurs.</p>
${playCta()}
${footerLinks}`,
    jsonLd: [articleLd({ headline: `${g.name} — règles du jeu`, path })],
  });
}

function articlePage(a) {
  const g = a.g;
  const pillar = PILLARS[g.id];
  const gamePath = `/mini-jeux/${g.slug}/`;
  const siblings = articlesOf(g.id).filter((o) => o !== a);
  const otherPillars = pillarGames().filter((o) => o.id !== g.id);
  const dates = `Publié le ${frDate(a.published)}${modified(a) !== a.published ? ` · mis à jour le ${frDate(modified(a))}` : ""}`;
  return layout({
    path: a.path,
    title: a.title,
    description: a.description,
    crumbs: [{ name: "Mini-jeux", path: "/mini-jeux/" }, { name: g.name, path: gamePath }, { name: a.h1, path: a.path }],
    body: `
<h1>${esc(a.h1)}</h1>
<p class="lead">${a.lead}</p>
<p class="crumbs">${dates}</p>
<div class="panel"><p>📜 Les règles complètes : <a href="${gamePath}">${esc(pillar ? pillar.h1 : `${g.name} — règles du jeu`)}</a></p></div>
${a.body}
${playCta(`🎴 Jouer à ${esc(g.name)} sur apéruno`)}
${faqHtml(a.faq)}
<h2>📚 Dans la même série</h2>
${guideGrid([...(pillar ? [pillarCard(g)] : []), ...siblings.map(articleCard)])}
${otherPillars.length ? `<h2>🎲 D'autres jeux de soirée</h2>\n${guideGrid(otherPillars.map(pillarCard))}` : ""}
<p><a href="/guides/">Tous les guides</a> · <a href="/mini-jeux/">Tous les mini-jeux</a></p>
`,
    jsonLd: [articleLd({ headline: a.h1, path: a.path, published: a.published, updated: modified(a) }), ...faqLd(a.faq)],
  });
}

function guidesPage() {
  const sections = pillarGames().map((g) => `<h2>${esc(g.name)}</h2>\n${guideGrid([pillarCard(g), ...articlesOf(g.id).map(articleCard)])}`);
  return layout({
    path: "/guides/",
    title: "Guides des jeux de soirée : règles, idées et astuces | apéruno",
    description: "Tous les guides apéruno : règles détaillées des grands jeux de soirée (Undercover, petit bac…), listes d'idées, astuces pour gagner et variantes à tester entre amis.",
    crumbs: [{ name: "Guides", path: "/guides/" }],
    body: `
<h1>Guides des jeux de soirée</h1>
<p class="lead">Les règles détaillées des jeux de soirée et d'apéro les plus joués, avec des listes d'idées prêtes à l'emploi, des astuces pour gagner et des variantes à tester entre amis. Tous ces jeux se retrouvent dans <a href="/">apéruno</a>.</p>
${sections.join("\n")}
<p><a href="/mini-jeux/">Voir tous les mini-jeux</a> · <a href="/regles/">Règles d'apéruno</a></p>
${playCta()}
`,
    jsonLd: [{
      "@context": "https://schema.org", "@type": "CollectionPage", name: "Guides des jeux de soirée", url: `${SITE}/guides/`,
      hasPart: [...pillarGames().map((g) => `${SITE}/mini-jeux/${g.slug}/`), ...ARTICLES.map((a) => `${SITE}${a.path}`)],
    }],
  });
}

/* llms.txt : plan du site en Markdown pour les assistants IA (llmstxt.org). */
function llmsTxt() {
  const line = (p, name, desc) => `- [${name}](${SITE}${p}): ${desc}`;
  return `# apéruno

> apéruno est un jeu de cartes multijoueur en ligne et gratuit pour les soirées entre amis (18+). Chaque joueur joue sur son téléphone, sans installation ni compte, de 3 à 15 joueurs. Des cartes Jeu déclenchent une vingtaine de mini-jeux de soirée (Undercover, petit bac, jeu du doigt, le 21…). Toutes les gorgées peuvent être remplacées par une boisson sans alcool.

## Le jeu

${line("/", "Jouer à apéruno", "créer un salon et inviter ses amis")}
${line("/regles/", "Règles d'apéruno", "déroulé d'un tour, cartes spéciales, modes Chill, Bar, Harr et Premium")}
${line("/mini-jeux/", "Les mini-jeux", `liste des ${games.length} mini-jeux avec leurs règles`)}
${line("/guides/", "Guides", "index des guides détaillés")}

## Guides détaillés

${pillarGames().flatMap((g) => [line(`/mini-jeux/${g.slug}/`, PILLARS[g.id].h1, PILLARS[g.id].description), ...articlesOf(g.id).map((a) => line(a.path, a.h1, a.description))]).join("\n")}

## Autres mini-jeux

${games.filter((g) => !PILLARS[g.id]).map((g) => line(`/mini-jeux/${g.slug}/`, g.name, plain(INTROS[g.id] || g.rule))).join("\n")}
`;
}

/* lastmod uniquement quand la date est réelle (pages piliers datées à la
   main). Mettre la date du build partout reviendrait à dire à Google que tout
   change à chaque déploiement : il finirait par ignorer le champ. */
function sitemap() {
  const urls = [
    { loc: "/", priority: "1.0" },
    { loc: "/regles/", priority: "0.8" },
    { loc: "/mini-jeux/", priority: "0.8" },
    ...games.map((g) => ({
      loc: `/mini-jeux/${g.slug}/`,
      priority: PILLARS[g.id] ? "0.8" : "0.6",
      lastmod: PILLARS[g.id] && modified(PILLARS[g.id]),
    })),
    { loc: "/guides/", priority: "0.7",
      lastmod: [...Object.values(PILLARS), ...ARTICLES].map(modified).sort().pop() },
    ...ARTICLES.map((a) => ({ loc: a.path, priority: "0.6", lastmod: modified(a) })),
  ];
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${SITE}${u.loc}</loc>${u.lastmod ? `<lastmod>${u.lastmod}</lastmod>` : ""}<priority>${u.priority}</priority></url>`).join("\n")}
</urlset>
`;
}

/* Liens internes cassés : tout href="/…/" d'une page doit pointer vers une
   page émise (évite de lier un article pas encore publié). */
function checkLinks(pages, fail) {
  const known = new Set(["/", ...Object.keys(pages).map((f) => "/" + f.replace(/index\.html$/, ""))]);
  Object.entries(pages).forEach(([file, html]) => {
    for (const [, href] of html.matchAll(/href="(\/[^"#?]*)"/g)) {
      if (href.endsWith("/") && !known.has(href)) fail(`Lien cassé dans ${file} : ${href}`);
    }
  });
}

/* Plugin Vite : émet les pages dans dist/ au build uniquement. */
export function seoPages() {
  return {
    name: "aperuno-seo-pages",
    apply: "build",
    async buildStart() {
      const { total, live } = await loadContent((m) => this.error(m));
      this.info?.(`SEO : ${live}/${total} contenus publiés au ${TODAY}.`);
    },
    generateBundle() {
      const slugs = new Set(games.map((g) => g.slug));
      if (slugs.size !== games.length) this.error("Deux mini-jeux ont le même slug d'URL.");
      const pages = {
        "regles/index.html": rulesPage(),
        "mini-jeux/index.html": gamesIndexPage(),
        "guides/index.html": guidesPage(),
      };
      games.forEach((g, i) => { pages[`mini-jeux/${g.slug}/index.html`] = gamePage(g, i); });
      ARTICLES.forEach((a) => { pages[`${a.path.slice(1)}index.html`] = articlePage(a); });
      checkLinks(pages, (m) => this.error(m));
      const emit = (fileName, source) => this.emitFile({ type: "asset", fileName, source });
      Object.entries(pages).forEach(([f, html]) => emit(f, html));
      emit("sitemap.xml", sitemap());
      emit("llms.txt", llmsTxt());
    },
  };
}
