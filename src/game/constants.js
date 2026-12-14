/* =========================================================================
   Constantes de contenu (cartes, mini-jeux, métadonnées d'affichage).
   Mode de jeu : "chill" | "bar" | "harr" (+ "premium").
   (anciennement "hard" → renommé "Harr" ; « Bar » = mode intermédiaire)
   ========================================================================= */

import { SEASONS, isSeasonActive } from "./seasons.js";
import { N_, msg, drinkMsg } from "../i18n/msg.js";

/* Cartes Action : on stocke une valeur numérique `sips` + une `unit`, ce qui
   permet d'empiler plusieurs cartes identiques (2 × « 2 gorgées » = 4). */
/* 45 cartes dans chaque mode ; seule l'intensité change :
   Chill ≈ 93 gorgées · Bar ≈ 112 gorgées (pas de shot) · Harr ≈ 121 gorgées + 3 shots. */
export const ACTION_CARDS = [
  { sips: 1, unit: "gorgée", chill: 18, bar: 13, harr: 8 },
  { sips: 2, unit: "gorgée", chill: 14, bar: 13, harr: 11 },
  { sips: 3, unit: "gorgée", chill: 9, bar: 11, harr: 12 },
  { sips: 5, unit: "gorgée", chill: 4, bar: 8, harr: 11 },
  { sips: 1, unit: "shot", chill: 0, bar: 0, harr: 3 },
];

/* Libellé affiché (« 3 gorgées ») : MESSAGE traduisible → afficher avec tr(). */
export function actionLabel(sips, unit) {
  return drinkMsg(sips, unit);
}
/* Versions FRANÇAISES (données) : `label` / `drink` stockés dans les cartes
   (le label FR sert de clé de traduction, cf. cardMsg) et `baseLabel` des
   réactions. Ne pas afficher telles quelles. */
export function actionLabelFr(sips, unit) {
  return `${sips} ${unit}${sips > 1 ? "s" : ""}`;
}
export function actionDrink(sips, unit) {
  return `boit ${sips} ${unit}${sips > 1 ? "s" : ""}`;
}

/* Gorgées infligées au perdant d'un mini-jeu, selon le mode.
   Chill 1 · Bar 2 · Harr 3. En premium, la valeur est réglable par l'hôte (défaut 2). */
export function sipsFor(mode, premium) {
  if (mode === "premium") return (premium && premium.mgSips) || 2;
  return mode === "chill" ? 1 : mode === "bar" ? 2 : 3;
}

/* Punition des jeux « à bombe » (Patate chaude, La Piraterie, Arrose la fleur) :
   Chill = 5 gorgées · Bar = un quart de son verre · Harr / Premium = cul sec.
   MESSAGE (verbe à la 3e personne) → afficher avec tr(). */
export function bombPenalty(mode) {
  if (mode === "chill") return msg("boit 5 gorgées 🍻");
  if (mode === "bar") return msg("boit un quart de son verre 🍺");
  return msg("finit son verre cul sec 🥃");
}

/* -------------------------------------------------------------------------
   Mode PREMIUM : l'hôte compose lui-même le paquet.
   - Cartes « spéciales » (hors gorgée / hors échange de main) : réglables de 0 à
     5× leur nombre classique (le nombre classique = valeur ci-dessous, fixe
     quel que soit le mode dans le paquet standard).
   - Mini-jeux : chacun réglable de 0 à 10 (défaut = mode Bar + jeux Harr-only).
   - mgSips : gorgées infligées au perdant d'un mini-jeu (1 à 3, défaut 2).
   Les cartes gorgée/shot et les cartes Échange de main restent fixes.
   ------------------------------------------------------------------------- */
/* Les Diables ont été retirés : chaque carte gorgée vise désormais un autre
   joueur. Pour compenser (le Diable aidait à vider sa main, et les attaques
   sont presque deux fois plus nombreuses), jokers et relances sont renforcés. */
export const CLASSIC_COUNTS = { joker: 12, plus2: 12, plus4: 6 };
/* Jokers / relances par mode : toujours 30 cartes (autant de cartes pour
   vider sa main), mais plus de +4 quand le mode est plus intense.
   Premium : défaut = Harr, réglettes calées sur CLASSIC_COUNTS. */
export const MODE_COUNTS = {
  chill: { joker: 12, plus2: 14, plus4: 4 },
  bar: { joker: 12, plus2: 12, plus4: 6 },
  harr: { joker: 12, plus2: 10, plus4: 8 },
};
export const PREMIUM_MAX_MULT = 5; // scale « de 0 à 5× le nombre classique »
export const PREMIUM_GAME_MAX = 10; // scale des mini-jeux « de 0 à 10 »
export const PREMIUM_SIPS_MAX = 3; // scale des gorgées perdant mini-jeu

/* Métadonnées des scales « cartes spéciales » du mode premium. */
export const PREMIUM_CARD_SCALES = [
  { key: "joker", label: N_("Jokers"), ic: "🃏", classic: CLASSIC_COUNTS.joker },
  { key: "plus2", label: N_("Relance +2"), ic: "⏫", classic: CLASSIC_COUNTS.plus2 },
  { key: "plus4", label: N_("Relance +4"), ic: "⏫", classic: CLASSIC_COUNTS.plus4 },
];

/* Présentation courte de chaque mode (modale de confirmation + onglet Règles). */
export const MODE_INFO = {
  chill: {
    emoji: "😎", name: "Chill",
    blurb: N_("Tu veux juste chiller avec tes potes : on boit peu et on enchaîne des mini-jeux à la cool, sans stress !"),
  },
  bar: {
    emoji: "🍺", name: "Bar",
    blurb: N_("T'as bien soif, mais pas envie de culs secs ni de shots : des grosses gorgées, idéal pour une soirée en bar ou en terrasse !"),
  },
  harr: {
    emoji: "🔥", name: "Harr",
    blurb: N_("Ce mode contient des culs secs et des shots, il est donc idéal pour un before ou une soirée en appart !"),
  },
  premium: {
    emoji: "💎", name: "Premium",
    blurb: N_("Ce mode te permet de personnaliser complètement la composition du jeu, en te laissant le choix du nombre de chaque carte !"),
  },
};

/* Recommandations personnalisées sur une composition premium.
   Renvoie une liste de MESSAGES msg() (vide = composition équilibrée) :
   afficher chacun avec tr(). */
export function premiumRecos(cfg) {
  const c = sanitizePremium(cfg);
  const actionTotal = ACTION_CARDS.reduce((s, a) => s + a.harr, 0); // gorgées/shots (fixes)
  const echange = 3; // 3 échange de main (fixes)
  const gamesTotal = availableGames().reduce((s, g) => s + (c.games[g.id] || 0), 0);
  const plus = c.plus2 + c.plus4;
  const special = c.joker + plus;
  const total = actionTotal + echange + gamesTotal + special;
  const recos = [];

  if (c.joker === 0)
    recos.push(msg("🃏 Aucun Joker : impossible de refuser une gorgée envoyée contre soi."));

  if (plus === 0)
    recos.push(msg("⏫ Aucune Relance (+2/+4) : pas de contre-attaque possible face à une gorgée."));

  if (c.joker + plus < (CLASSIC_COUNTS.joker + CLASSIC_COUNTS.plus2 + CLASSIC_COUNTS.plus4) / 2)
    recos.push(msg("🐢 Peu de Jokers et de Relances : ce sont eux qui aident à vider sa main, la partie risque de traîner."));

  if (gamesTotal === 0)
    recos.push(msg("🎲 Aucun mini-jeu : la partie se jouera uniquement aux cartes."));
  else if (gamesTotal / total > 0.45)
    recos.push(msg("🎲 Beaucoup de mini-jeux : peu de cartes pour vider sa main, la partie risque de traîner en longueur."));

  if (c.mgSips >= PREMIUM_SIPS_MAX)
    recos.push(msg("🥃 Pénalité mini-jeu au maximum : les perdants vont boire fort !"));

  if (total > 220)
    recos.push(msg("🃏 Gros paquet ({n} cartes) : prévois une longue partie.", { n: total }));
  else if (total < 70)
    recos.push(msg("🃏 Petit paquet ({n} cartes) : la partie sera rapide.", { n: total }));

  return recos;
}

/* Config premium par défaut : jokers / relances du Harr, et TOUS les
   mini-jeux : nombre du mode Bar, et du mode Harr pour les jeux Harr-only. */
export const premiumGameDefault = (g) => (g.harrOnly ? g.harr : g.bar) || 0;
export function defaultPremium() {
  const games = {};
  GAMES.forEach((g) => { games[g.id] = premiumGameDefault(g); });
  return {
    joker: MODE_COUNTS.harr.joker,
    plus2: MODE_COUNTS.harr.plus2,
    plus4: MODE_COUNTS.harr.plus4,
    games,
    mgSips: 2,
  };
}

/* Borne + assainit une config premium reçue (défensif : valeurs hors bornes,
   clés manquantes). Renvoie toujours un objet complet et valide. */
export function sanitizePremium(p) {
  const d = defaultPremium();
  if (!p || typeof p !== "object") return d;
  const clamp = (v, max, fallback) =>
    Number.isFinite(v) ? Math.max(0, Math.min(Math.round(v), max)) : fallback;
  const out = {
    joker: clamp(p.joker, CLASSIC_COUNTS.joker * PREMIUM_MAX_MULT, d.joker),
    plus2: clamp(p.plus2, CLASSIC_COUNTS.plus2 * PREMIUM_MAX_MULT, d.plus2),
    plus4: clamp(p.plus4, CLASSIC_COUNTS.plus4 * PREMIUM_MAX_MULT, d.plus4),
    games: {},
    mgSips: p.mgSips ? Math.max(1, Math.min(Math.round(p.mgSips), PREMIUM_SIPS_MAX)) : d.mgSips,
  };
  const src = (p.games && typeof p.games === "object") ? p.games : {};
  GAMES.forEach((g) => { out.games[g.id] = clamp(src[g.id], PREMIUM_GAME_MAX, d.games[g.id]); });
  return out;
}

/* kind : inapp_dice | inapp_vote | inapp_timer | inapp_letter | regard |
          inapp_pear | inapp_city | inapp_roulette |
          inapp_connexion | inapp_patate | inapp_piraterie | inapp_categorie |
          inapp_newyear | inapp_cupidon | inapp_fleur | inapp_eggs | inapp_sun |
          inapp_interro | inapp_train | inapp_santa | inapp_bf | inapp_advent |
          facilitator | offapp
   chill / bar / harr : nombre de cartes dans le paquet de ce mode (0 = absente).
   harrOnly : jeu « hard » (culs secs, shots…) présent uniquement en mode Harr. */
export const GAMES = [
  { id: "21", name: N_("Le 21"), chill: 3, bar: 2, harr: 1, kind: "offapp",
    rule: N_("À tour de rôle, chacun dit **1, 2 ou 3 chiffres** qui se suivent.\n- Interdit de dire *le même nombre de chiffres* que le joueur précédent.\n- On compte ainsi jusqu'à 21.\n\nCelui qui tombe sur **21** perd et boit.") },
  { id: "valise", name: N_("La valise"), chill: 2, bar: 2, harr: 0, kind: "offapp",
    rule: N_("Le premier joueur dit : « Dans ma valise, il y a… » et un objet.\nChacun **répète toute la liste** puis ajoute son objet.\n\nCelui qui se trompe ou oublie un objet perd et boit.") },
  { id: "de", name: N_("Défi de dé"), chill: 3, bar: 2, harr: 1, kind: "inapp_dice",
    rule: N_("Choisis un adversaire. Vous lancez **chacun votre dé**.\n\nLe plus bas boit **l'écart** en gorgées.\nÉgalité : on relance et la mise monte de **+1 gorgée** à chaque fois.") },
  { id: "categorie", name: N_("Catégorie"), chill: 2, bar: 2, harr: 1, kind: "inapp_categorie",
    rule: N_("Le lanceur choisit une catégorie *(une suggestion de l'app ou la sienne)*.\nChacun donne un item à tour de rôle, **sans répéter**.\n\nLe premier qui sèche perd et boit.") },
  { id: "chanteur", name: N_("Le chanteur"), chill: 2, bar: 1, harr: 0, kind: "offapp",
    rule: N_("Le lanceur propose un **chanteur ou un groupe** connu.\nÀ tour de rôle, chacun cite une chanson de cet artiste, *sans répéter*.\n\nLe premier qui sèche perd et boit.") },
  { id: "connexion", name: N_("Connexion"), chill: 2, bar: 2, harr: 1, kind: "inapp_connexion",
    rule: N_("Une catégorie simple est tirée *(couleur, fruit, fast-food…)*.\nAu décompte, chacun **dit un mot** de cette catégorie en même temps.\n\nTous ceux qui ont dit **le même mot** sont connectés et boivent !") },
  { id: "petitbac", name: N_("Petit bac"), chill: 3, bar: 2, harr: 1, kind: "inapp_letter",
    rule: N_("Une **lettre** est tirée.\nChacun écrit un mot par catégorie commençant par cette lettre, *avant la fin du chrono*.\n\nLe lanceur du petit bac désigne le perdant, qui boit.") },
  { id: "nioui", name: N_("Ni oui ni non"), chill: 2, bar: 2, harr: 2, kind: "inapp_timer",
    rule: N_("Pendant **10 minutes**, interdit de dire « __oui__ » ou « __non__ ».\n\nChaque personne qui se fait avoir boit **une gorgée**.") },
  { id: "motinterdit", name: N_("Mot interdit"), chill: 2, bar: 2, harr: 2, kind: "inapp_timer",
    rule: N_("Le joueur choisit un **mot interdit** pour les **10 prochaines minutes**.\n\nChaque personne qui le prononce boit **une gorgée**.") },
  { id: "comptez", name: N_("Comptez-vous"), chill: 2, bar: 2, harr: 1, kind: "facilitator",
    loserLabel: N_("Qui a dit le dernier chiffre ? (il/elle boit)"),
    rule: N_("Tous ensemble, comptez **à voix haute de 1 jusqu'au nombre de joueurs** : chacun dit **un seul** chiffre, *dans n'importe quel ordre* et sans se concerter.\n- Exemple à 5 : Léa dit « 1 », puis Hugo dit « 2 », puis Sarah dit « 3 »… jusqu'à ce que chacun ait parlé.\n- Si **deux joueurs** disent un chiffre en même temps : ils boivent **une gorgée** et on **recommence à 1**.\n\nQuand vous arrivez au bout sans collision, le joueur qui a dit **le dernier chiffre** perd et boit 🍻") },
  { id: "regard", name: N_("Le regard"), chill: 3, bar: 2, harr: 1, kind: "regard",
    rule: N_("Tout le monde fixe la table.\nLe lanceur fait le décompte **à voix haute** *(3, 2, 1… top !)*. Au **top**, chacun lève les yeux vers quelqu'un.\n\nSi deux personnes **se regardent** : elles boivent une gorgée.") },
  { id: "vote", name: N_("Vote secret"), chill: 3, bar: 2, harr: 2, kind: "inapp_vote",
    rule: N_("Le lanceur choisit une question *(une suggestion de l'app ou la sienne)*.\nChacun vote **en secret**.\n\nLe (ou les) plus voté perd et boit.") },
  { id: "doigt", name: N_("Jeu du doigt"), chill: 2, bar: 2, harr: 2, kind: "facilitator",
    rule: N_("Chaque joueur pose **un doigt sur le verre**.\n- Le lanceur compte *1, 2, 3* puis annonce combien de doigts resteront.\n- Les autres retirent ou non leur doigt.\n- Si le lanceur devine juste, il retire **définitivement** son doigt.\n\nLe dernier à pouvoir retirer son doigt perd et boit.\n__Attention__ : si tu célèbres ta réussite en retirant ton doigt, tu dois le remettre en jeu !") },
  { id: "poire", name: N_("Coupe la poire"), chill: 2, bar: 2, harr: 1, kind: "inapp_pear",
    rule: N_("Une poire apparaît avec une **direction de coupe cible** *(la même pour tous)*.\nReproduis-la du mieux possible.\n\nLe plus éloigné de la cible perd et boit.\n\nEffacer son trait pour recommencer coûte **1 gorgée**.") },
  { id: "ville", name: N_("Place la ville"), chill: 3, bar: 2, harr: 1, kind: "inapp_city",
    rule: N_("Une **ville française** est tirée.\nChacun place un marqueur sur la carte.\n\nLe plus éloigné de la vraie position perd et boit.") },
  { id: "imposteur", name: N_("Undercover"), chill: 2, bar: 2, harr: 2, kind: "inapp_imposteur",
    rule: N_("Chacun reçoit un **mot secret**, sauf :\n- l'**undercover**, qui a un mot différent mais proche ;\n- **Mister White**, qui n'a *aucun mot*.\n\nÀ tour de rôle *(dans l'ordre affiché)*, décrivez votre mot **sans le dire**. Puis vient l'**heure de l'élimination** : chaque joueur en jeu **vote en secret** ; le plus voté est éliminé *(en cas d'égalité, tranchez à l'oral et le lanceur désigne l'éliminé)*.\n\nLes civils gagnent si l'undercover et Mister White sont éliminés. **Les éliminés boivent.**") },
  { id: "dix", name: N_("C'est un 10 mais"), chill: 2, bar: 2, harr: 2, kind: "inapp_dix",
    rule: N_("Le lanceur voit une carte *(1 à 9)* et lance un « **c'est un 10 mais…** » à l'oral.\nChacun note de 1 à 9.\n\nAu dévoilement de la carte :\n- chacun boit **l'écart** entre sa note et la carte ;\n- le lanceur boit **la moyenne** des écarts.") },
  { id: "cascade", name: N_("Cascade"), chill: 0, bar: 0, harr: 2, kind: "facilitator", noLoser: true, harrOnly: true,
    rule: N_("Tout le monde **commence à boire** en même temps.\n- Le lanceur pose son verre quand il veut.\n- Un joueur ne peut reposer son verre qu'**après** le joueur précédent.\n\nSi un joueur finit son verre avant que le précédent n'ait reposé le sien, ce dernier doit finir son verre **cul sec** 🥃.") },
  { id: "russe", name: N_("Shot russe"), chill: 0, bar: 0, harr: 4, kind: "facilitator", noLoser: true, harrOnly: true,
    rule: N_("Le joueur prépare plusieurs shots : **un seul** contient de l'alcool.\nChacun en prend un à tour de rôle, *en pokerface* 😐. Le lanceur choisit son shot **en dernier**.\n\nÀ vous de découvrir qui avait le shot alcoolisé !") },
  { id: "duelsec", name: N_("Duel de sec"), chill: 0, bar: 0, harr: 2, kind: "facilitator", drawLoser: true, duel: true, harrOnly: true,
    rule: N_("Le joueur défie un adversaire à un **cul-sec**.\nLes deux verres doivent avoir un *volume similaire*.\n\nLe perdant **pioche une carte**.") },
  { id: "duelregard", name: N_("Duel de regard"), chill: 1, bar: 1, harr: 1, kind: "facilitator", duel: true,
    rule: N_("Le joueur défie un adversaire : ils se **fixent dans les yeux**.\n\nLe premier qui *rit* ou *détourne le regard* perd et boit.") },
  { id: "enchere", name: N_("L'enchère des secs"), chill: 0, bar: 0, harr: 3, kind: "offapp", noLoser: true, harrOnly: true,
    rule: N_("Le joueur déclare finir son verre en moins de **X secondes**.\nLe suivant **surenchérit** ou crie « **menteur !** ».\n- Si le bluffeur finit dans les temps : celui qui a crié « menteur » finit aussi son verre.\n- Sinon : c'est le bluffeur qui finit son verre.") },
  { id: "roulette", name: N_("Roulette Harr"), chill: 0, bar: 0, harr: 2, kind: "inapp_roulette", harrOnly: true,
    rule: N_("*Réservée au mode Harr.*\n\nLance la roue et **applique le sort** qui tombe !") },
  { id: "patate", name: N_("Patate chaude"), chill: 1, bar: 2, harr: 2, kind: "inapp_patate", noLoser: true,

    ruleByMode: {
      chill: N_("La musique monte… Lance le dé :\n- dès que tu fais **6**, passe le téléphone *(le 6 affiché !)* au voisin, qui relance ;\n- et ainsi de suite jusqu'au **drop**.\n\nCelui qui tient le téléphone au moment du drop boit **5 gorgées** 🍻 !"),
      bar: N_("La musique monte… Lance le dé :\n- dès que tu fais **6**, passe le téléphone *(le 6 affiché !)* au voisin, qui relance ;\n- et ainsi de suite jusqu'au **drop**.\n\nCelui qui tient le téléphone au moment du drop boit **un quart de son verre** 🍺 !"),
      harr: N_("La musique monte… Lance le dé :\n- dès que tu fais **6**, passe le téléphone *(le 6 affiché !)* au voisin, qui relance ;\n- et ainsi de suite jusqu'au **drop**.\n\nCelui qui tient le téléphone au moment du drop finit son verre **cul sec** 🥃 !"),
    },
    rule: N_("La musique monte… Lance le dé :\n- dès que tu fais **6**, passe le téléphone *(le 6 affiché !)* au voisin, qui relance ;\n- et ainsi de suite jusqu'au **drop**.\n\nCelui qui tient le téléphone au moment du drop boit :\n- **5 gorgées** en Chill ;\n- **un quart de son verre** en Bar ;\n- son verre **cul sec** 🥃 en Harr !") },
  { id: "buffalo", name: N_("Le Buffalo"), chill: 0, bar: 0, harr: 2, kind: "inapp_timer", harrOnly: true,
    rule: N_("*Réservée au mode Harr.*\n\nUn chrono de **10 minutes** est lancé. Pendant toute la durée, interdit de boire de sa __bonne main__ *(la droite pour les droitiers, la gauche pour les gauchers)*.\n\nQui se fait repérer finit son verre **cul sec** 🥃 !") },
  { id: "piraterie", name: N_("La Piraterie"), chill: 1, bar: 2, harr: 2, kind: "inapp_piraterie", noLoser: true,

    ruleByMode: {
      chill: N_("**20 coffres** de pirates, un seul cache une **bombe** 💣.\nSur le téléphone du lanceur, chacun son tour ouvre autant de coffres qu'il ose, puis passe l'appareil au voisin.\n\nCelui qui déterre la bombe boit **5 gorgées** 🍻 !"),
      bar: N_("**20 coffres** de pirates, un seul cache une **bombe** 💣.\nSur le téléphone du lanceur, chacun son tour ouvre autant de coffres qu'il ose, puis passe l'appareil au voisin.\n\nCelui qui déterre la bombe boit **un quart de son verre** 🍺 !"),
      harr: N_("**20 coffres** de pirates, un seul cache une **bombe** 💣.\nSur le téléphone du lanceur, chacun son tour ouvre autant de coffres qu'il ose, puis passe l'appareil au voisin.\n\nCelui qui déterre la bombe finit son verre **cul sec** 🥃 !"),
    },
    rule: N_("**20 coffres** de pirates, un seul cache une **bombe** 💣.\nSur le téléphone du lanceur, chacun son tour ouvre autant de coffres qu'il ose, puis passe l'appareil au voisin.\n\nCelui qui déterre la bombe boit :\n- **5 gorgées** en Chill ;\n- **un quart de son verre** en Bar ;\n- son verre **cul sec** 🥃 en Harr !") },
  /* ------------------------------------------------------------------
     Mini-jeux ÉPHÉMÈRES : `seasonal` = id de période (voir seasons.js).
     Présents dans le paquet uniquement pendant leur période (4 cartes,
     sauf l'été : 2 « Coup de soleil » + 2 « Place la plage », Black Friday :
     3 cartes, décembre : 2 « Calendrier de l'avent » + 2 « Secret Santa »).
     Épiphanie (2 → 15 janvier) : 4 « Galette des rois ».
     ------------------------------------------------------------------ */
  { id: "rebours", name: N_("Le compte à rebours"), chill: 4, bar: 4, harr: 4, kind: "inapp_newyear", seasonal: "newyear",
    rule: N_("Un **décompte** démarre sur tous les écrans *(10, 9, 8…)*. À partir de 5, les chiffres **disparaissent** !\nAppuie sur **« Bonne année ! 🎉 »** pile au moment où le **zéro** tombe.\n\nClassement du plus précis au moins précis :\n- ceux qui n'ont pas appuyé boivent **5 gorgées** ;\n- puis les 3 derniers boivent **3, 2 et 1 gorgée**.") },
  { id: "galette", name: N_("Galette des rois"), chill: 4, bar: 4, harr: 4, kind: "inapp_galette", seasonal: "epiphany",
    rule: N_("Une **galette des rois** 👑 est coupée en autant de **parts** que de joueurs.\nChacun son tour, à partir du lanceur, choisis ta part sur ton téléphone : une seule cache la **fève** !\n\nCelui qui trouve la fève **distribue 5 gorgées** et porte la **couronne** 👑 sur sa photo… jusqu'à ce qu'il soit détrôné.") },
  { id: "cupidon", name: N_("Cupidon"), chill: 4, bar: 4, harr: 4, kind: "inapp_cupidon", seasonal: "love",
    rule: N_("Chacun choisit **en secret** un autre joueur 💘.\n\nQuand tout le monde a choisi, les **couples** *(choix réciproques)* sont révélés : chaque membre d'un couple **distribue 3 gorgées**.") },
  { id: "fleur", name: N_("Arrose la fleur"), chill: 4, bar: 4, harr: 4, kind: "inapp_fleur", seasonal: "spring",

    ruleByMode: {
      chill: N_("Sur le téléphone du lanceur, une **fleur** 🌷 pousse à chaque coup d'arrosoir.\nChacun son tour arrose autant qu'il ose, puis passe l'appareil au voisin.\n\nMais à un moment, elle devient **trop grosse et explose** 💥 : celui qui l'a fait exploser boit **5 gorgées** 🍻."),
      bar: N_("Sur le téléphone du lanceur, une **fleur** 🌷 pousse à chaque coup d'arrosoir.\nChacun son tour arrose autant qu'il ose, puis passe l'appareil au voisin.\n\nMais à un moment, elle devient **trop grosse et explose** 💥 : celui qui l'a fait exploser boit **un quart de son verre** 🍺."),
      harr: N_("Sur le téléphone du lanceur, une **fleur** 🌷 pousse à chaque coup d'arrosoir.\nChacun son tour arrose autant qu'il ose, puis passe l'appareil au voisin.\n\nMais à un moment, elle devient **trop grosse et explose** 💥 : celui qui l'a fait exploser finit son verre **cul sec** 🥃."),
    },
    rule: N_("Sur le téléphone du lanceur, une **fleur** 🌷 pousse à chaque coup d'arrosoir.\nChacun son tour arrose autant qu'il ose, puis passe l'appareil au voisin.\n\nMais à un moment, elle devient **trop grosse et explose** 💥 : celui qui l'a fait exploser boit **5 gorgées** *(un quart de son verre en mode Bar, cul sec en mode Harr)*.") },
  { id: "oeufs", name: N_("Chasse aux œufs"), chill: 4, bar: 4, harr: 4, kind: "inapp_eggs", seasonal: "easter",
    rule: N_("Un **lieu** s'affiche chez tout le monde, avec **10 œufs** cachés parmi 20 cachettes 🥚.\nTrouve-les tous en **20 secondes** *(pince pour zoomer)* — au bout de 15 s, les œufs se mettent à **trembler**.\n\n- Tu n'as pas tout trouvé : bois **la différence** *(œufs manquants)*.\n- Tu as tout trouvé : **distribue 3 gorgées**.") },
  { id: "soleil", name: N_("Coup de soleil"), chill: 2, bar: 2, harr: 2, kind: "inapp_sun", seasonal: "summer",
    rule: N_("La **jauge de chaleur** monte petit à petit ☀️ *(elle n'est pas graduée)*.\nAppuie sur **« Aller à l'ombre »** quand tu veux… mais à un moment, les joueurs encore au soleil attrapent un **coup de soleil** et boivent **3 gorgées** 🥵.\n\nCelui qui est resté le plus longtemps sans brûler devient le **Bronzé Mamacita Caramielo** 😎 : il **distribue 5 gorgées** et garde ses lunettes de soleil jusqu'au prochain coup de soleil.") },
  { id: "plage", name: N_("Place la plage"), chill: 2, bar: 2, harr: 2, kind: "inapp_city", places: "beach", seasonal: "summer",
    rule: N_("Une **station balnéaire** française est tirée 🏖️.\nChacun place un marqueur sur la carte.\n\nLe plus éloigné de la vraie position perd et boit.") },
  { id: "interro", name: N_("Interro surprise"), chill: 4, bar: 4, harr: 4, kind: "inapp_interro", seasonal: "school",
    rule: N_("Le lanceur choisit **une question parmi 3** sur lui-même *(couleur préférée, job, bodycount…)* 📝.\nChacun y répond sur son téléphone, les réponses arrivent chez le lanceur.\n\nLe lanceur désigne ensuite :\n- le **gagnant**, qui distribue **3 gorgées** ;\n- le **perdant**, qui boit **3 gorgées**.") },
  { id: "train", name: N_("Évite les monstres"), chill: 4, bar: 4, harr: 4, kind: "inapp_train", seasonal: "spooky",
    rule: N_("Tout le monde monte dans le **train fantôme** 🎢.\nÀ chaque **bifurcation** *(3 au total)*, tu as **5 secondes** pour choisir **gauche** ou **droite** : un des deux chemins cache un **monstre** 🐺🧛🧙. Si tu ne choisis pas, tu fonces tout droit dans le mur… et son monstre 🐍🧟👻 !\n\n- Tu rencontres un monstre : tu bois **3 gorgées** *(et tu regardes la suite)*.\n- Tu évites tous les monstres : tu **distribues 5 gorgées**.") },
  { id: "blackfriday", name: N_("Black Friday"), chill: 3, bar: 3, harr: 3, kind: "inapp_bf", seasonal: "blackfriday",
    rule: N_("**1 acheté = 1 offert !** 🛍️\nChoisis un joueur : pendant **10 minutes**, dès que tu bois, **ce joueur boit également**.\n\nUn chrono apparaît en haut de l'écran pour que personne n'oublie l'offre 😏") },
  { id: "avent", name: N_("Calendrier de l'avent"), chill: 2, bar: 2, harr: 2, kind: "inapp_advent", seasonal: "advent",
    rule: N_("Une **maison de Noël** 🏠 avec **24 cases** apparaît sur ton téléphone.\nChoisis une case et ouvre-la : un **défi** t'attend derrière la porte 🎁\n\nLes défis sont tirés au sort en début de partie et sont **les mêmes pour tous** les joueurs. Une case ouverte reste ouverte jusqu'à la fin de la partie.") },
  { id: "santa", name: N_("Secret Santa"), chill: 2, bar: 2, harr: 2, kind: "inapp_santa", seasonal: "xmas",
    rule: N_("Un joueur secret 🎅 est tiré au sort pour chacun.\nChoisis **une carte de ta main** à lui offrir : chacun **donne une carte** et **en reçoit une**.\n\nTon cadeau arrive dans un **papier cadeau** 🎁 : ouvre-le pour découvrir ta nouvelle carte… sans savoir qui te l'a offerte 🤫") },
];

export function game(id) { return GAMES.find((g) => g.id === id); }

/* Mini-jeu disponible (dans le paquet / les règles) : tous les classiques,
   et les éphémères seulement pendant leur période. */
export function isGameAvailable(g, date = new Date()) {
  return !!g && (!g.seasonal || isSeasonActive(g.seasonal, date));
}
export function availableGames(date = new Date()) {
  return GAMES.filter((g) => isGameAvailable(g, date));
}
/* Mini-jeux éphémères actifs en ce moment. */
export function activeSeasonalGames(date = new Date()) {
  return GAMES.filter((g) => g.seasonal && isSeasonActive(g.seasonal, date));
}

export const TYPE_META = {
  action: { color: "#ff3b5c", glow: "rgba(255,59,92,.55)", tag: N_("ACTION"), ic: "🍺" },
  // Ancienne carte Diable (retirée du paquet) : gardée pour l'affichage des
  // salons créés avant son retrait.
  diable: { color: "#b15bff", glow: "rgba(177,91,255,.55)", tag: N_("DIABLE"), ic: "😈" },
  jeu: { color: "#37a6ff", glow: "rgba(55,166,255,.55)", tag: N_("JEU"), ic: "🎲" },
  joker: { color: "#27d17c", glow: "rgba(39,209,124,.55)", tag: N_("JOKER"), ic: "🃏" },
  plus: { color: "#ff9b2f", glow: "rgba(255,155,47,.55)", tag: N_("RELANCE"), ic: "⏫" },
  echange: { color: "#00c6c6", glow: "rgba(0,198,198,.55)", tag: N_("ÉCHANGE"), ic: "🔄" },
  // Ancienne carte « Échange de carte » (retirée du paquet) : gardée pour l'affichage
  // des salons créés avant son retrait.
  echangecarte: { color: "#12b3a6", glow: "rgba(18,179,166,.55)", tag: N_("ÉCHANGE 1"), ic: "🔃" },
};

/* Cartes Jeu éphémères : bleu plus clair + icône de la période en haut à droite. */
const SEASONAL_META = { color: "#6cc4ff", glow: "rgba(108,196,255,.6)" };
export function cardMeta(c) {
  const m = TYPE_META[c.type];
  if (c.type === "jeu") {
    const g = game(c.gameId);
    if (g && g.seasonal && SEASONS[g.seasonal]) return { ...m, ...SEASONAL_META, season: SEASONS[g.seasonal] };
  }
  return m;
}

export const DICE = [null, "⚀", "⚁", "⚂", "⚃", "⚄", "⚅"];
export const PETITBAC_CATS = [N_("Prénom"), N_("Pays"), N_("Alcool"), N_("Métier"), N_("Objet"), N_("Animal"), N_("Célébrité")];
export const PETITBAC_LETTERS = "ABCDEFGHILMNOPRSTV";
export const TEN_MIN = 10 * 60 * 1000;
export const PETITBAC_DURATION = 120 * 1000;

export const CARD_INFO = {
  action: N_("**Carte gorgée.** À ton tour, après avoir pioché : pose-la et **choisis le joueur qui boit**.\n- Empile plusieurs cartes **identiques** pour cumuler les gorgées (ta main diminue).\n- Le joueur visé peut se défendre avec un **Joker** ou une **Relance**."),
  diable: N_("**Ancienne carte diable**, retirée du jeu : les cartes gorgée se distribuent désormais directement.\n\nTu peux t'en débarrasser avec « Défausser une carte »."),
  joker: N_("**Carte joker.** Se joue *en réaction* pour **refuser une gorgée** envoyée contre toi.\n\nQuand tu la joues, elle quitte ta main."),
  plus: N_("**Carte relance (+2 / +4).** En réaction à une gorgée envoyée contre toi : tu **renvoies la peine** à un autre joueur en ajoutant *+2 ou +4 gorgées*.\n\nElle quitte ta main."),
  echange: N_("**Carte échange de main.** À ton tour : choisis un adversaire, vous **échangez intégralement** vos mains.\n\n*Parfait pour te débarrasser d'une grosse main !*"),
  echangecarte: N_("**Ancienne carte échange de carte**, retirée du jeu.\n\nTu peux t'en débarrasser avec « Défausser une carte »."),
};

/* « Catégorie » : catégories proposées au lanceur (décalées + piquantes). */
export const CATEGORIE_CATS = [
  N_("Des marques de bière"), N_("Des excuses pour ne pas aller au boulot"), N_("Des choses qu'on trouve dans un sac à main"),
  N_("Des cocktails"), N_("Des surnoms qu'on donne à son crush"), N_("Des personnages Disney"),
  N_("Des trucs qu'on dit au lit"), N_("Des positions du Kama-sutra"), N_("Des endroits insolites pour faire l'amour"),
  N_("Des choses qui puent"), N_("Des Pokémon"), N_("Des tubes de l'été"), N_("Des choses qu'on ne dit pas à sa belle-mère"),
  N_("Des insultes du capitaine Haddock (ou presque)"), N_("Des fromages"), N_("Des raisons de rompre"),
  N_("Des choses qu'on fait bourré et qu'on regrette"), N_("Des émissions de télé-réalité"), N_("Des candidats de télé-réalité"),
  N_("Des mots qui contiennent « cul »"), N_("Des célébrités chauves"), N_("Des trucs qu'on trouve sous un lit"),
  N_("Des applis de rencontre"), N_("Des jeux à boire"), N_("Des choses qui vibrent"), N_("Des chanteurs français"),
  N_("Des marques de fast-food"), N_("Des choses qu'on lèche"), N_("Des objets qu'on emporte sur une île déserte"),
  N_("Des noms de chiens ridicules"), N_("Des sports bizarres"), N_("Des expressions avec « gueule »"),
  N_("Des choses qu'on cache à ses parents"), N_("Des métiers qui font fantasmer"), N_("Des sauces"),
  N_("Des séries Netflix"), N_("Des choses qui se mangent avec les doigts"), N_("Des pays où tu n'iras jamais en vacances"),
];

/* « Vote secret » : questions proposées au lanceur (drôles, piquantes). */
export const VOTE_QUESTIONS = [
  N_("Qui mourrait en premier dans un film d'horreur ?"), N_("Qui finira la soirée en premier ?"),
  N_("Qui a le pire historique Tinder ?"), N_("Qui serait le pire colocataire ?"),
  N_("Qui enverrait un message à son ex ce soir ?"), N_("Qui a le plus de nudes dans son téléphone ?"),
  N_("Qui se ferait arrêter par la police en premier ?"), N_("Qui finirait candidat de télé-réalité ?"),
  N_("Qui a déjà vomi dans un taxi (ou le fera) ?"), N_("Qui ment le plus sur son nombre de partenaires ?"),
  N_("Qui survivrait le moins longtemps sur une île déserte ?"), N_("Qui oublierait ton anniversaire ?"),
  N_("Qui serait le plus gros radin au resto ?"), N_("Qui a le plus de chance de finir en couple avec quelqu'un de cette table ?"),
  N_("Qui dirait oui à un plan à trois ?"), N_("Qui pleure devant les dessins animés ?"),
  N_("Qui est le pire danseur ?"), N_("Qui a la pire playlist ?"), N_("Qui se ferait virer en premier ?"),
  N_("Qui rentre le plus souvent bredouille de soirée ?"), N_("Qui serait le pire parent ?"),
  N_("Qui a déjà fait un walk of shame ?"), N_("Qui stalke le plus ses ex sur Insta ?"),
  N_("Qui perdrait tout son argent au casino ?"), N_("Qui serait le premier à trahir le groupe pour 1 million ?"),
  N_("Qui a la pire gueule de bois ?"), N_("Qui ferait la meilleure star du porno ?"),
  N_("Qui est le plus susceptible de se marier à Las Vegas sur un coup de tête ?"),
  N_("Qui a les messages vocaux les plus longs ?"), N_("Qui serait le pire prof ?"),
  N_("Qui a le plus de chance de finir dans un fait divers ?"), N_("Qui ronfle le plus fort ?"),
];

/* « Interro surprise » : questions sur le lanceur ({n} = son prénom). */
export const INTERRO_QUESTIONS = [
  N_("Quelle est la couleur préférée de {n} ?"), N_("Quel est le bodycount de {n} ?"),
  N_("Quel est le métier de {n}, dans le détail ?"), N_("Quel métier {n} rêvait de faire enfant ?"),
  N_("Quel est le plat préféré de {n} ?"), N_("À quel âge {n} a eu son premier baiser ?"),
  N_("Quel est l'alcool préféré de {n} ?"), N_("Quelle est la série préférée de {n} ?"),
  N_("Quel est l'artiste que {n} écoute le plus ?"), N_("Combien de temps a duré la plus longue relation de {n} ?"),
  N_("Quel est le signe astrologique de {n} ?"), N_("Quelle est la pointure de {n} ?"),
  N_("Quel est le voyage de rêve de {n} ?"), N_("Quel est le deuxième prénom de {n} ?"),
  N_("De quoi {n} a le plus peur ?"), N_("Quel est le film préféré de {n} ?"),
  N_("Combien de frères et sœurs a {n} ?"), N_("Quelle est l'appli que {n} utilise le plus ?"),
  N_("À quel âge {n} a pris sa première cuite ?"), N_("Quelle célébrité {n} épouserait demain ?"),
  N_("Quel est le sport préféré de {n} ?"), N_("À quelle heure {n} se couche en semaine ?"),
  N_("Quel est le plus gros mensonge de {n} à ses parents ?"), N_("Dans quelle ville {n} est né(e) ?"),
  N_("Quel est le cocktail préféré de {n} ?"), N_("Combien d'ex a {n} ?"),
  N_("Quelle était la matière préférée de {n} au lycée ?"), N_("Quelle matière {n} détestait à l'école ?"),
  N_("Quelle note {n} a eu au bac de philo ?"), N_("Quel est le pire job que {n} a fait ?"),
  N_("Quel est le surnom d'enfance de {n} ?"), N_("Quel est le péché mignon de {n} ?"),
  N_("Quel est le premier concert de {n} ?"), N_("Quelle est la plus grosse dépense inutile de {n} ?"),
  N_("Quel animal de compagnie {n} a eu (ou rêve d'avoir) ?"), N_("Quel est le type physique de {n} ?"),
];

/* Roulette Harr : segments dans l'ordre d'affichage sur la roue.
   needsTarget → le lanceur choisit une cible avant de valider.
   give → « <cible> give » ; offer → « <lanceur> offer <cible> ».
   self / them → texte à la 3e personne affiché sur le téléphone des autres
   (« Paul finit son verre », et non « Finis ton verre »). */
export const ROULETTE = [
  { label: N_("Bois 8 gorgées"), color: "#ff3b5c", self: N_("boit 8 gorgées"), drink: { sips: 8 } },
  { label: N_("Offre un shot"), color: "#37a6ff", needsTarget: true,
    detail: N_("Commande ou sers un shot à la personne de ton choix."), them: N_("offre un shot"), offer: N_("offre un shot à"), giveDrink: { shots: 1 } },
  { label: N_("Ajoute de l'alcool dans ton verre"), color: "#b15bff", self: N_("ajoute de l'alcool dans son verre") },
  { label: N_("Finis ton verre"), color: "#ff9b2f", self: N_("finit son verre 🥃"), drink: { secs: 1 } },
  { label: N_("Bois 5 gorgées"), color: "#e8401e", self: N_("boit 5 gorgées"), drink: { sips: 5 } },
  { label: N_("Distribue 5 gorgées"), color: "#27d17c", needsTarget: true, them: N_("distribue 5 gorgées"), give: N_("boit 5 gorgées"), giveDrink: { sips: 5 } },
  { label: N_("Alcool dans le verre de ton choix"), color: "#7d3bff", needsTarget: true, them: N_("met de l'alcool dans le verre de son choix"), give: N_("se prend un peu d'alcool en plus dans son verre") },
  { label: N_("Distribue un sec"), color: "#f4c95d", needsTarget: true, them: N_("distribue un sec"), give: N_("se prend un sec 🥃"), giveDrink: { secs: 1 } },
];

/* « L'imposteur » : paires (mot des civils / mot de l'imposteur), proches. */
export const IMPOSTER_PAIRS = [
  /* ALCOOL */
  [N_("Shot"), N_("Cul Sec")], [N_("Vodka"), N_("Tequila")], [N_("Gueule de bois"), N_("Blackout")],
  [N_("Kebab"), N_("McDo")], [N_("Barman"), N_("Videur")], [N_("Cendrier"), N_("Briquet")],
  [N_("Bière"), N_("Cidre")], [N_("Boîte de nuit"), N_("Bar de strip-tease")],
  /* SEXE */
  [N_("Fesses"), N_("Anus")], [N_("Sexe anal"), N_("Sexe oral")], [N_("Fellation"), N_("Cunnilingus")],
  [N_("Partouze"), N_("Plan à 3")], [N_("Masturbation"), N_("Préliminaires")],
  [N_("Missionnaire"), N_("Levrette")], [N_("Sextape"), N_("Nudes")], [N_("Cougar"), N_("MILF")],
  [N_("Sugar Daddy"), N_("Gigolo")], [N_("Ex partenaire"), N_("Amant / Maîtresse")],
  [N_("Tinder"), N_("Pornhub")],
  /* OBJETS */
  [N_("Préservatif"), N_("Pilule")], [N_("Menottes"), N_("Fouet")], [N_("String"), N_("Culotte")],
  [N_("Papier toilette"), N_("Brosse à chiottes")],
  /* BEURK */
  [N_("Pet"), N_("Rot")], [N_("Diarrhée"), N_("Constipation")], [N_("Poil de cul"), N_("Poil de nez")],
  [N_("Sperme"), N_("Cyprine")],
];

/* Nombre de rôles selon le nombre de joueurs. */
export function imposterSetup(n) {
  const imposteurs = n >= 6 ? 2 : 1;
  const white = n <= 3 ? 0 : 1;
  return { imposteurs, white };
}

/* « C'est un 10 mais » : couleurs de cartes. */
export const CARD_SUITS = [
  { s: "♥", red: true }, { s: "♦", red: true }, { s: "♣", red: false }, { s: "♠", red: false },
];

/* « Connexion » : catégories proposées au hasard. Mélange de classiques et de
   catégories loufoques, mais toujours avec des réponses « évidentes » pour
   que les joueurs aient une chance de dire le même mot. */
export const CONNEXION_CATS = [
  /* classiques */
  N_("Une couleur"), N_("Un fruit"), N_("Un fast-food"), N_("Un animal"), N_("Un pays"),
  N_("Une marque de voiture"), N_("Un sport"), N_("Un métier"), N_("Une boisson"), N_("Un légume"),
  N_("Un film culte"), N_("Une partie du corps"), N_("Un instrument de musique"),
  N_("Un super-héros"), N_("Un dessert"), N_("Un moyen de transport"), N_("Un réseau social"),
  /* loufoques */
  N_("Un truc qu'on trouve dans le frigo d'un étudiant"), N_("Un animal qu'on n'aimerait pas trouver dans son lit"),
  N_("Un prénom de chien"), N_("Un prénom de vieux"), N_("Un cri d'animal"), N_("Une excuse pour être en retard"),
  N_("Un truc qu'on crie en soirée"), N_("Un cocktail"), N_("Un shot"), N_("Un aliment qui fait péter"),
  N_("Un objet qu'on perd tout le temps"), N_("Un personnage de Disney"), N_("Un méchant de film"),
  N_("Un truc qui pique"), N_("Un truc qui colle"), N_("Un truc qui pue"), N_("Un truc qui fait peur"),
  N_("Une sauce de kebab"), N_("Une garniture de pizza"), N_("Un fromage qui pue"), N_("Un mot qui rime avec « apéro »"),
  N_("Un gros mot"), N_("Un surnom mignon pour son/sa chéri(e)"), N_("Un truc qu'on fait aux toilettes"),
  N_("Une destination de vacances"), N_("Un dessin animé de notre enfance"), N_("Un jeu de société"),
  N_("Un Pokémon"), N_("Un personnage de Harry Potter"), N_("Une marque de bière"), N_("Une chanson de mariage"),
  N_("Un truc qu'on trouve sur une plage"), N_("Un objet dans une boîte à outils"), N_("Un emoji"),
  N_("Un truc qu'on fait le dimanche"), N_("Un truc qui se mange avec les doigts"), N_("Un animal de la ferme"),
  N_("Une star de la chanson française"), N_("Une chose qu'on trouve dans un sac à main"), N_("Un truc rouge"),
  N_("Un truc jaune"), N_("Une position pour dormir"), N_("Un truc qu'on dit quand on a trop bu"),
];

/* Adresse qui reçoit les suggestions d'amélioration (formulaire de la home).
   NB : l'envoi réel est fait par apps-script/Code.gs (constante SUGGEST_TO) ;
   celle-ci sert de solution de repli (lien mailto si l'envoi échoue). */
export const SUGGEST_EMAIL = "aperuno.app@gmail.com";

/* Page de dons/soutien (bouton « Soutenir le projet » de la home). */
export const SUPPORT_URL = "https://ko-fi.com/aperuno";

/* Réseaux sociaux (liens cliquables de la home). Ce sont des « universal links »
   https://… : sur mobile, iOS/Android les ouvrent directement dans l'app native
   Instagram / TikTok si elle est installée (sinon dans le navigateur). */
export const INSTAGRAM_URL = "https://www.instagram.com/aperuno.app/";
export const TIKTOK_URL = "https://www.tiktok.com/@aperuno.app";

/* Informations légales (CGU / confidentialité). */
export const APP_NAME = "APERUNO";
export const CONTACT_EMAIL = "gauthier.gache@gmail.com";
export const LEGAL_UPDATED = N_("octobre 2026");

/* ------------------------------------------------------------------------
   Mentions légales (obligatoires en France — LCEN, art. 6-III).
   Éditeur = personne physique (particulier). ⚠️ À COMPLÉTER avant mise en
   ligne : remplace les valeurs entre crochets par tes informations réelles.
   ------------------------------------------------------------------------ */
export const SITE_NAME = "aperuno.fr";
// Nom et prénom de l'éditeur du site (obligatoire).
export const LEGAL_EDITOR = "Gauthier Gâche";
// Directeur de la publication (en général la même personne que l'éditeur).
export const LEGAL_PUBLISHER = "Gauthier Gâche";
// Hébergeur (le site est publié via GitHub Pages).
export const LEGAL_HOST =
  "GitHub Pages — GitHub, Inc., 88 Colin P. Kelly Jr. Street, San Francisco, CA 94107, États-Unis";

