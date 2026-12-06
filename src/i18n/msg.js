/* Helpers de traduction PURS (aucune dépendance) : utilisables par le moteur
   de jeu, les constantes et les scripts Node. Voir src/i18n.js. */

/* Marqueur de texte à traduire dans les données (listes de questions, règles…).
   Ne fait rien à l'exécution : sert au script d'extraction des clés. */
export const N_ = (s) => s;

/* Rendu FRANÇAIS d'un message { t, p } (ou d'une chaîne). */
export function frText(x) {
  if (x == null) return "";
  if (typeof x !== "object") return String(x);
  if (!("t" in x)) return x.text != null ? String(x.text) : "";
  const p = x.p;
  return String(x.t).replace(/\{(\w+)\}/g, (m, k) => (p && k in p ? frText(p[k]) : m));
}

/* Message partagé (stocké dans le salon) : modèle FR + paramètres.
   `text` = rendu français, lu par les anciennes versions de l'app.
   Un paramètre traduisible s'écrit lui-même { t: "texte FR" } (ou msg()). */
export function msg(tpl, params) {
  const m = { t: tpl };
  if (params) m.p = params;
  m.text = frText(m);
  return m;
}
/* Variante singulier / pluriel (n > 1 → many) ; {n} est fourni. */
export function msgn(n, one, many, params) {
  return msg(n > 1 ? many : one, { n, ...params });
}

/* Erreur traduisible : message FR + modèle (traduit à l'affichage). */
export function err(tpl, params) {
  const e = new Error(frText({ t: tpl, p: params }));
  e.tpl = tpl;
  if (params) e.params = params;
  return e;
}

/* Libellé d'une quantité à boire, en message traduisible :
   « 1 gorgée », « 3 gorgées », « 1 shot », « 2 shots ». */
export function drinkMsg(n, unit) {
  return unit === "shot"
    ? msgn(n, N_("{n} shot"), N_("{n} shots"))
    : msgn(n, N_("{n} gorgée"), N_("{n} gorgées"));
}

/* Nom d'une carte, en message traduisible (pour les annonces du moteur).
   Le `label` stocké dans la carte est en français : c'est la clé. */
export function cardMsg(c) {
  if (!c) return { t: "" };
  if (c.type === "action" && c.sips != null) return drinkMsg(c.sips, c.unit);
  return { t: c.label };
}
