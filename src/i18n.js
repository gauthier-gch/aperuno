/* =========================================================================
   Traduction (FR par défaut, EN, ES) — 100 % côté téléphone.

   Principe « gettext » : le texte FRANÇAIS sert de clé.
     t("Terminer le tour")                  → "End round" en anglais
     t("{name} pioche une carte 🃏", { name }) → interpolation des {clés}
   - Le français est écrit tel quel dans le code (rien à charger).
   - Les dictionnaires EN / ES (src/i18n/en.js, es.js : { "texte FR": "trad" })
     ne sont téléchargés que par un téléphone qui choisit cette langue.
   - Texte absent du dictionnaire → affiché en français (jamais de plantage).

   Le salon (Firestore) ne stocke jamais de texte traduit : les annonces et
   messages partagés sont des « messages » { t: modèle FR, p: paramètres }
   (voir msg() / tr()), que chaque téléphone traduit dans SA langue.
   La langue choisie est mémorisée sur le téléphone (localStorage).
   ========================================================================= */

import { useSyncExternalStore } from "react";

export const LANGS = [
  { id: "fr", flag: "🇫🇷", name: "Français" },
  { id: "en", flag: "🇬🇧", name: "English" },
  { id: "es", flag: "🇪🇸", name: "Español" },
];
const LOADERS = {
  en: () => import("./i18n/en.js"),
  es: () => import("./i18n/es.js"),
};
const KEY = "aperuno_lang";

let lang = "fr";
let dict = null; // { "texte FR": "traduction" } de la langue courante
const listeners = new Set();
const emit = () => listeners.forEach((f) => f());

function stored() {
  try { const l = localStorage.getItem(KEY); return LOADERS[l] ? l : "fr"; } catch (e) { return "fr"; }
}

/* Change de langue (charge le dictionnaire si besoin), sans recharger la page. */
export async function setLang(l) {
  if (!LOADERS[l]) l = "fr";
  let d = null;
  if (l !== "fr") {
    try { d = (await LOADERS[l]()).default; } catch (e) { return; } // hors-ligne : on garde la langue actuelle
  }
  lang = l; dict = d;
  try { localStorage.setItem(KEY, l); } catch (e) { /* ignore */ }
  try { document.documentElement.lang = l; } catch (e) { /* ignore */ }
  emit();
}

/* Au démarrage (avant le premier rendu) : recharge la langue mémorisée. */
export function initLang() {
  const l = stored();
  return l === "fr" ? Promise.resolve() : setLang(l);
}

export function getLang() { return lang; }

/* Hook : re-rend le composant quand la langue change. */
export function useLang() {
  return useSyncExternalStore(
    (f) => { listeners.add(f); return () => listeners.delete(f); },
    () => lang,
    () => lang,
  );
}

/* Remplace les {clés} présentes dans params. Une valeur peut elle-même être
   un message { t, p } (traduit) ; une chaîne simple (ex. un prénom) est
   insérée telle quelle. */
function fill(s, params) {
  if (!params) return s;
  return s.replace(/\{(\w+)\}/g, (m, k) => (k in params ? String(tr(params[k])) : m));
}

/* Traduit un texte français (clé) puis interpole les paramètres. */
export function t(fr, params) {
  if (fr == null) return "";
  const s = (dict && Object.prototype.hasOwnProperty.call(dict, fr) && dict[fr]) || fr;
  return fill(s, params);
}

/* Variante singulier / pluriel : n > 1 → `many`. */
export function tn(n, one, many, params) {
  return t(n > 1 ? many : one, { n, ...params });
}

/* ---------- messages partagés (stockés dans le salon) ----------
   msg / msgn / err / N_ / frText : voir ./i18n/msg.js (purs).
   tr(x) affiche, dans la langue du téléphone, un message { t, p }, un ancien
   texte figé { text } ou une chaîne simple (insérée telle quelle). */
export { msg, msgn, err, N_, frText } from "./i18n/msg.js";
export function tr(x) {
  if (x == null) return "";
  if (typeof x === "object") {
    if (Array.isArray(x)) return x.map(tr).join(" ");
    if ("t" in x) return t(x.t, x.p);
    return x.text != null ? t(x.text) : "";
  }
  return String(x);
}

/* Texte d'erreur à afficher (traduit). */
export function errText(e) {
  if (!e) return "";
  if (e.tpl) return t(e.tpl, e.params);
  return t(e.message || String(e));
}
