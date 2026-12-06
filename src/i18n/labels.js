/* Libellés traduits côté téléphone (cartes, quantités). Voir src/i18n.js. */
import { t, tr } from "../i18n.js";
import { drinkMsg, cardMsg } from "./msg.js";

/* « 3 gorgées » / « 1 shot » dans la langue du téléphone. */
export function drinkLabel(n, unit) { return tr(drinkMsg(n, unit)); }

/* Nom affiché d'une carte (la clé FR est son `label`). */
export function cardLabel(c) { return tr(cardMsg(c)); }

/* Nom / règle d'un mini-jeu (objet de GAMES). */
export function gameName(g) { return g ? t(g.name) : ""; }
export function gameRule(g) { return g ? t(g.rule) : ""; }
