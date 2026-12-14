/* =========================================================================
   Mini-jeux éphémères : périodes de l'année.
   Chaque mini-jeu « saisonnier » (champ `seasonal` dans GAMES) n'est présent
   dans le paquet — et visible dans les règles — que pendant sa période.
   Les dates sont inclusives, au format [mois, jour] (mois 1 = janvier).
   ========================================================================= */

import { N_, msg } from "../i18n/msg.js";

/* Mode test : `true` = TOUS les mini-jeux éphémères actifs en même temps
   (quelle que soit la date). `false` (production) = seulement celui de la
   période en cours — et rien hors période. */
export const SEASONAL_TEST_ALL = false;

export const SEASONS = {
  newyear: { id: "newyear", name: N_("New Year"), emoji: "🎆", from: [12, 26], to: [1, 10] },
  epiphany: { id: "epiphany", name: N_("Épiphanie"), emoji: "👑", from: [1, 2], to: [1, 15] },
  love: { id: "love", name: N_("Love Season"), emoji: "💘", from: [2, 5], to: [2, 20] },
  spring: { id: "spring", name: N_("Enfin le printemps"), emoji: "🌸", from: [3, 8], to: [3, 25] },
  easter: { id: "easter", name: N_("Pâques"), emoji: "🐣", from: [3, 26], to: [4, 26] },
  summer: { id: "summer", name: N_("Été"), emoji: "🏖️", from: [6, 15], to: [8, 30] },
  school: { id: "school", name: N_("Back to school"), emoji: "🎒", from: [9, 1], to: [9, 20] },
  spooky: { id: "spooky", name: N_("Spooky"), emoji: "🎃", from: [10, 10], to: [11, 14] },
  blackfriday: { id: "blackfriday", name: N_("Black Friday"), emoji: "🛍️", from: [11, 15], to: [11, 30] },
  advent: { id: "advent", name: N_("Calendrier de l'avent"), emoji: "🎄", from: [11, 30], to: [12, 25] },
  xmas: { id: "xmas", name: N_("Noël"), emoji: "🎅", from: [11, 30], to: [12, 25] },
};

const MONTHS = [N_("janvier"), N_("février"), N_("mars"), N_("avril"), N_("mai"), N_("juin"),
  N_("juillet"), N_("août"), N_("septembre"), N_("octobre"), N_("novembre"), N_("décembre")];
const fmt = ([m, d]) => (d === 1
  ? msg("1er {month}", { month: { t: MONTHS[m - 1] } })
  : msg("{d} {month}", { d, month: { t: MONTHS[m - 1] } }));
/* « du 1er décembre au 24 décembre » : MESSAGE traduisible → afficher avec tr(). */
export function seasonDates(id) {
  const s = SEASONS[id];
  return s ? msg("du {from} au {to}", { from: fmt(s.from), to: fmt(s.to) }) : "";
}

/* La période est-elle en cours à la date donnée (date locale) ? */
export function isSeasonOn(id, date = new Date()) {
  const s = SEASONS[id];
  if (!s) return false;
  const k = (date.getMonth() + 1) * 100 + date.getDate();
  const a = s.from[0] * 100 + s.from[1];
  const b = s.to[0] * 100 + s.to[1];
  return a <= b ? k >= a && k <= b : k >= a || k <= b;
}

/* Un mini-jeu saisonnier est-il actif (dans le paquet / les règles) ? */
export function isSeasonActive(id, date = new Date()) {
  return SEASONAL_TEST_ALL ? !!SEASONS[id] : isSeasonOn(id, date);
}

/* Habillage de Noël (logo avec bonnet, jauge flocon, déco de l'accueil) :
   du 30 novembre au 25 décembre (fin du temps fort Noël). Aperçu possible hors saison avec ?theme=xmas
   (et ?theme=none pour le couper). */
export function isXmasTheme(date = new Date()) {
  try {
    const q = new URLSearchParams(window.location.search).get("theme");
    if (q === "xmas") return true;
    if (q === "none") return false;
  } catch (e) { /* pas de window (build) */ }
  return isSeasonOn("xmas", date);
}
