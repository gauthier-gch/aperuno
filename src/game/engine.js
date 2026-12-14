/* =========================================================================
   apéruno — moteur de jeu (logique pure, partagée par tous les clients).
   Aucune dépendance React/Firebase : juste des fonctions sur l'état.
   Tout l'aléatoire (dés, lettres, roulette, calculs de perdant…) est résolu
   ICI, dans la transaction Firestore, pour que tous les clients soient
   strictement d'accord sur le résultat.
   ========================================================================= */

import {
  GAMES, game, PETITBAC_LETTERS, PETITBAC_DURATION, TEN_MIN,
  ROULETTE, sipsFor, actionLabelFr, IMPOSTER_PAIRS, imposterSetup, CARD_SUITS,
  CONNEXION_CATS, CATEGORIE_CATS, VOTE_QUESTIONS, sanitizePremium, INTERRO_QUESTIONS,
} from "./constants.js";
import { buildDeck, shuffle, makeUid } from "./deck.js";
import { N_, msg, err, frText, drinkMsg, cardMsg } from "../i18n/msg.js";
import { placesOf, unproject, distanceKm } from "./cities.js";
import {
  NY_PREP, NY_COUNT, NY_GRACE, newYearRanking, cupidCouples,
  EGG_COUNT, EGG_SPOTS, EGG_SCENES, EGG_COLORS, EGG_DURATION, EGG_PREP,
  SUN_PREP, SUN_DURATION, SUN_BURN_MIN, SUN_BURN_MAX, SUN_BURN_SIPS,
  TRAIN_PREP, TRAIN_FORKS, TRAIN_SIPS, trainFork, trainEnd, trainDeaths, trainRevealed, santaDraw,
  ADVENT_CELLS, adventDraw, adventChallenge, adventDrink, galetteChooser, galetteSkipper,
} from "./seasonal.js";

/* ----------------------------- création d'état --------------------------- */

export function newLobby(code, mode, host, premium) {
  return {
    code, mode, status: "lobby", hostId: host.id,
    // Config du mode premium (composition du paquet) — null pour chill/harr.
    premium: mode === "premium" ? sanitizePremium(premium) : null,
    players: [{ ...ident(host), hand: [] }],
    // members : { <uid Firebase> : true } — utilisé par les règles Firestore
    // pour n'autoriser l'écriture qu'aux membres du salon (voir firestore.rules).
    members: host.uid ? { [host.uid]: true } : {},
    deck: [], discard: [], current: 0, winnerId: null,
    turn: { drawn: false },
    announce: null, reaction: null, minigame: null, timers: [], secTarget: null,
    drinks: {},
    createdAt: Date.now(),
  };
}

export function dealNewGame(s0, starterIdx) {
  const s = clone(s0);
  // Undercover injouable à 3 (pas de Mister White, trop simple) : on retire
  // ses cartes du paquet quand la partie démarre avec 3 joueurs ou moins.
  const deck = shuffle(buildDeck(s.mode, s.premium)
    .filter((c) => !(c.gameId === "imposteur" && s.players.length < IMPOSTER_DECK_MIN)));
  // (bronze : lunettes du « Coup de soleil », king : couronne de la « Galette
  // des rois » — retirées à chaque nouvelle partie)
  s.players = s.players.map(({ bronze, king, ...p }) => ({ ...p, hand: deck.splice(0, 7) }));
  s.deck = deck;
  s.discard = [];
  s.current = Math.max(0, Math.min(starterIdx, s.players.length - 1));
  s.status = "playing";
  s.winnerId = null;
  s.turn = { drawn: false };
  s.announce = note(msg("C'est parti ! {name} commence — pioche puis joue 🥃", { name: s.players[s.current].name }));
  s.reaction = null; s.minigame = null; s.timers = []; s.secTarget = null;
  s.advent = null; // calendrier de l'avent : retiré à chaque nouvelle partie
  s.drinks = {};
  s.dealtAt = Date.now(); // identifie la manche (historique des joueurs)
  return s;
}

/* Ajoute un joueur à une partie déjà lancée : 7 cartes, en fin d'ordre de
   table (n'affecte pas l'index du joueur courant). */
export function joinInProgress(s0, player) {
  const s = clone(s0);
  const hand = [];
  for (let k = 0; k < 7; k++) {
    if (s.deck.length === 0) { s.deck = shuffle(s.discard); s.discard = []; }
    if (s.deck.length === 0) break;
    hand.push(s.deck.shift());
  }
  s.players.push({ ...ident(player), hand });
  s.announce = note(msg("{name} rejoint la partie en cours 👋", { name: player.name }));
  return s;
}

/* ----------------------------- stats de partie --------------------------- */

/* Au-delà de 10 min sans aucun coup, la partie est considérée terminée pour
   les stats : la dernière activité avant ce trou en marque la fin, et plus
   rien n'est compté ensuite (même si quelqu'un rejoue plus tard). */
export const STATS_GAP_MS = 10 * 60 * 1000;

/* Met à jour `s.stats` après un coup (prev → s). Relu par le script Apps
   Script qui logge la partie dans le Google Sheet avant la suppression du
   salon (voir apps-script/Code.gs). Rien n'est compté tant que la partie
   n'a pas été lancée (lobby). */
export function trackStats(prev, s, moveType, now = Date.now()) {
  if (s.status === "lobby") return s;
  const st = { draws: 0, games: 0, wins: 0, players: {}, ...(prev.stats || {}) };
  st.players = { ...st.players };
  st.late = { ...(st.late || {}) };
  if (!st.endedAt && st.lastAt && now - st.lastAt >= STATS_GAP_MS) st.endedAt = st.lastAt;
  if (!st.endedAt) {
    // Joueur vu pour la 1re fois alors que la partie était déjà lancée →
    // arrivé en cours de partie (repéré dans l'onglet « Parties »).
    const alreadyStarted = !!st.startedAt;
    if (!st.startedAt) st.startedAt = now;
    st.lastAt = now;
    s.players.forEach((p) => {
      if (alreadyStarted && !(p.id in st.players)) st.late[p.id] = true;
      // uid Firebase (= users/{uid}) si connu, sinon `true` (anciens salons).
      st.players[p.id] = p.uid || st.players[p.id] || true;
    });
    if (prev.status !== "playing" && s.status === "playing") st.games += 1;
    if (moveType === "drawTurn") st.draws += 1;
    if (prev.status !== "finished" && s.status === "finished") {
      st.wins += 1;
      const w = s.players.find((p) => p.id === s.winnerId);
      st.winner = w ? w.name : null;
    }
  }
  s.stats = st;
  return s;
}

/* ------------------------------- helpers état ---------------------------- */

/* Profil public d'un joueur dans le salon. uid (Firebase) + account servent
   au suivi des joueurs d'une partie à l'autre (voir analytics.js). */
export function ident(p) {
  return { id: p.id, name: p.name, photo: p.photo || null, uid: p.uid || null, account: !!p.account };
}

/* Ordre de tri d'une main : mini-jeux, gorgées (croissant), shots (croissant),
   (anciens diables), relances (croissant), jokers, échanges de main.
   Tri stable : à rang égal, l'ordre actuel est conservé.
   (echangecarte : ancienne carte « Échange de carte », retirée du paquet —
   gardée ici pour les salons créés avant son retrait.) */
const SORT_RANK = { jeu: 0, action: 1, diable: 3, plus: 4, joker: 5, echange: 6, echangecarte: 7 };
function sortKey(c) {
  if (c.type === "action") return [c.unit === "shot" ? 2 : 1, c.sips || 0];
  if (c.type === "plus") return [SORT_RANK.plus, c.value || 0];
  return [SORT_RANK[c.type] ?? 9, 0];
}
export function sortedHand(hand) {
  return hand
    .map((c, i) => ({ c, i, k: sortKey(c) }))
    .sort((a, b) => a.k[0] - b.k[0] || a.k[1] - b.k[1] || a.i - b.i)
    .map((x) => x.c);
}

/* Récupération dans la défausse : toutes les cartes, sauf les mini-jeux et
   les cartes spéciales (échange de main), et une seule fois par carte et par
   partie (drapeau `recovered`, conservé même si la défausse est remélangée). */
const NOT_RECOVERABLE = ["jeu", "echange", "echangecarte"];
/* Renvoie null ou un MESSAGE msg() (afficher avec tr()). */
export function recoverError(c) {
  if (!c) return msg("La défausse est vide.");
  if (NOT_RECOVERABLE.includes(c.type)) return msg("Cette carte ne peut pas être récupérée dans la défausse.");
  if (c.recovered) return msg("La carte a déjà été récupérée dans la partie");
  return null;
}
export function canRecover(c) { return !recoverError(c); }

function clone(s) { return JSON.parse(JSON.stringify(s)); }
/* long = true → l'annonce reste affichée longtemps (messages « X boit … »).
   Les autres (pioche, lance un jeu, échange…) disparaissent vite. */
/* Annonce partagée. `m` : message traduisible msg(modèle, params) ou texte
   brut. On garde `text` (rendu FR) pour les anciennes versions de l'app ;
   chaque téléphone affiche le message dans sa langue (tr()). */
function note(m, long = false) {
  const a = { text: frText(m), ts: Date.now() + Math.random(), long };
  if (m && typeof m === "object" && typeof m.t === "string") {
    a.t = m.t;
    // Copie profonde : retire les `undefined` (refusés par Firestore), y
    // compris dans un message reçu d'un client (mgFinish).
    if (m.p && typeof m.p === "object") a.p = JSON.parse(JSON.stringify(m.p));
  }
  return a;
}
/* Quantité bue d'une réaction (message) ; `baseLabel` FR des anciens salons. */
function reactionDrink(r) {
  return r.total != null ? drinkMsg(r.total, r.unit) : { t: String(r.baseLabel || "") };
}
/* « X perd et boit 2 gorgées » / « X, Y perdent et boivent… ». */
function loseMsg(names, many, n) {
  const drink = drinkMsg(n, "gorgée");
  return many
    ? msg("{names} perdent et boivent {drink} 🍻", { names, drink })
    : msg("{names} perd et boit {drink} 🍻", { names, drink });
}
/* Libellé de chrono reçu d'un client : chaîne ou message { t, p } → message
   (ou null si absent / invalide). */
function timerLabel(x) {
  if (typeof x === "string") return x.trim() ? { t: x.trim().slice(0, 140) } : null;
  if (x && typeof x === "object" && typeof x.t === "string" && x.t) {
    const m = { t: x.t.slice(0, 140) };
    if (x.p && typeof x.p === "object") m.p = JSON.parse(JSON.stringify(x.p));
    return m;
  }
  return null;
}
/* Comparaison souple d'un mot : casse, espaces et accents ignorés. */
function normWord(w) {
  return String(w || "").trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\s+/g, " ");
}
function idx(s, id) { return s.players.findIndex((p) => p.id === id); }
function isTurn(s, id) { return s.players[s.current] && s.players[s.current].id === id; }

/* Compteur de la manche (affiché à la fin, non loggé) :
   s.drinks = { <id joueur> : { sips, secs, shots } }. */
function addDrink(s, id, sips = 0, secs = 0, shots = 0) {
  if (!id || idx(s, id) < 0) return;
  s.drinks = s.drinks || {};
  const d = { sips: 0, secs: 0, shots: 0, ...s.drinks[id] };
  const n = (v) => Math.max(0, v | 0);
  s.drinks[id] = { sips: d.sips + n(sips), secs: d.secs + n(secs), shots: d.shots + n(shots) };
}
function addActionDrink(s, id, total, unit, bonus = 0) {
  if (unit === "shot") addDrink(s, id, bonus, 0, total);
  else addDrink(s, id, total + bonus, 0);
}

function draw(s, playerIdx, n = 1) {
  for (let k = 0; k < n; k++) {
    if (s.deck.length === 0) { s.deck = shuffle(s.discard); s.discard = []; }
    if (s.deck.length === 0) break;
    s.players[playerIdx].hand.push(s.deck.shift());
  }
}
function discardFrom(s, playerIdx, cardIds) {
  const removed = [];
  s.players[playerIdx].hand = s.players[playerIdx].hand.filter((c) => {
    if (cardIds.includes(c.id)) { removed.push(c); return false; }
    return true;
  });
  s.discard = [...removed, ...s.discard];
  return removed;
}
function advance(s) { s.current = (s.current + 1) % s.players.length; }
function checkWinner(s) {
  const w = s.players.find((p) => p.hand.length === 0);
  if (w) { s.status = "finished"; s.winnerId = w.id; }
}
function endTurn(s) {
  s.reaction = null; s.minigame = null;
  advance(s);
  s.turn = { drawn: false };
  checkWinner(s);
}

/* ----------------------------- cartes réaction --------------------------- */

/* Délai avant que le lanceur puisse valider « gorgées prises » à la place du
   joueur visé (absent). Sans lui, le lanceur validait tout de suite et la
   cible buvait sans pouvoir jouer son joker ou sa relance. */
export const REACT_FORCE_DELAY = 10000;

function reactionCardsOf(s, playerIdx) {
  const hand = s.players[playerIdx].hand;
  return {
    joker: hand.find((c) => c.type === "joker"),
    plus2: hand.find((c) => c.type === "plus" && c.value === 2),
    plus4: hand.find((c) => c.type === "plus" && c.value === 4),
  };
}
function resolveDrink(s) {
  const r = s.reaction;
  const ti = idx(s, r.targetId);
  const name = s.players[ti].name;
  const drink = reactionDrink(r);
  s.announce = note(r.bonus > 0
    ? msg("{name} boit {drink} + {bonus} 🍻", { name, drink, bonus: drinkMsg(r.bonus, "gorgée") })
    : msg("{name} boit {drink} 🍻", { name, drink }), true);
  if (r.total != null) addActionDrink(s, r.targetId, r.total, r.unit, r.bonus);
  s.reaction = null;
  endTurn(s);
  return s;
}
function offerOrResolve(s) {
  const r = s.reaction;
  const ti = idx(s, r.targetId);
  const rc = reactionCardsOf(s, ti);
  if (rc.joker || rc.plus2 || rc.plus4) {
    const name = s.players[ti].name;
    const drink = reactionDrink(r);
    s.announce = note(r.bonus
      ? msg("{name} est visé : « {drink} » +{bonus} 🎯", { name, drink, bonus: r.bonus })
      : msg("{name} est visé : « {drink} » 🎯", { name, drink }));
    return s;
  }
  return resolveDrink(s);
}

/* --------------------------- init des mini-jeux -------------------------- */

function initMinigame(s, gameId) {
  const g = game(gameId);
  const base = { gameId: g.id, kind: g.kind, phase: "intro", launcherIdx: s.current };
  switch (g.kind) {
    case "inapp_dice": return { ...base, phase: "intro", d1: null, d2: null, oppIdx: null };
    case "inapp_vote": return { ...base, phase: "intro", word: pickFrom(VOTE_QUESTIONS), votes: {} };
    case "inapp_letter":
      return { ...base, phase: "intro", letter: randLetter(), answers: {} };
    case "inapp_categorie": return { ...base, word: pickFrom(CATEGORIE_CATS) };
    case "inapp_pear": return { ...base, phase: "cut", targetAngle: Math.floor(Math.random() * 180), cuts: {} };
    case "inapp_city": {
      // « Place la ville » ou « Place la plage » (places: "beach").
      const places = g.places || null;
      return { ...base, phase: "mark", places, cityIdx: Math.floor(Math.random() * placesOf(places).length), marks: {} };
    }
    /* ---------------- mini-jeux éphémères ---------------- */
    case "inapp_newyear": return { ...base, phase: "intro", clicks: {} };
    case "inapp_cupidon": return { ...base, phase: "vote", votes: {} };
    case "inapp_eggs": {
      const eggs = shuffle(Array.from({ length: EGG_SPOTS }, (_, i) => i)).slice(0, EGG_COUNT);
      const colors = eggs.map(() => EGG_COLORS[Math.floor(Math.random() * EGG_COLORS.length)]);
      return { ...base, phase: "intro", scene: Math.floor(Math.random() * EGG_SCENES.length), eggs, colors, found: {} };
    }
    case "inapp_sun":
      // Un nouveau coup de soleil retire les lunettes du précédent bronzé.
      s.players.forEach((p) => { delete p.bronze; });
      return { ...base, phase: "intro", shade: {} };
    case "inapp_interro": return { ...base, phase: "choose", options: pickN(INTERRO_QUESTIONS, 3), answers: {} };
    case "inapp_train":
      return { ...base, phase: "intro", monsterSide: Array.from({ length: TRAIN_FORKS }, () => (Math.random() < 0.5 ? "L" : "R")), choices: {} };
    case "inapp_santa":
      return { ...base, phase: "give", santa: santaDraw(s.players.map((p) => p.id), shuffle), gifts: {}, received: {}, opened: {} };
    case "inapp_bf": return { ...base, phase: "pick" };
    case "inapp_galette": {
      // Une part par joueur, la fève dans l'une d'elles ; on choisit à tour
      // de rôle en partant du lanceur, dans l'ordre de la table.
      const n = Math.max(2, s.players.length);
      const order = s.players.map((_, k) => s.players[(s.current + k) % s.players.length].id);
      return { ...base, phase: "pick", slices: n, feve: Math.floor(Math.random() * n), order, picks: {}, kingId: null };
    }
    case "inapp_advent":
      // Calendrier tiré une seule fois par partie (mêmes défis pour tous) ;
      // les cases déjà ouvertes par chaque joueur restent ouvertes.
      if (!s.advent || !Array.isArray(s.advent.cells)) s.advent = { cells: adventDraw(shuffle), opened: {} };
      return { ...base, phase: "open", picks: {} };
    case "inapp_roulette": return { ...base, segment: null };
    case "inapp_dix": {
      const suit = CARD_SUITS[Math.floor(Math.random() * CARD_SUITS.length)];
      return { ...base, phase: "guess", value: 1 + Math.floor(Math.random() * 9), suit: suit.s, red: suit.red, guesses: {} };
    }
    case "inapp_imposteur": return initImposteur(s, base);
    case "inapp_connexion":
      return { ...base, phase: "show", category: randCategory() };
    default: return { ...base };
  }
}
function randLetter() { return PETITBAC_LETTERS[Math.floor(Math.random() * PETITBAC_LETTERS.length)]; }
function randCategory() { return CONNEXION_CATS[Math.floor(Math.random() * CONNEXION_CATS.length)]; }
function pickN(list, n) { return shuffle(list).slice(0, n); }
function pickFrom(list, avoid) {
  if (list.length < 2) return list[0];
  let w;
  do { w = list[Math.floor(Math.random() * list.length)]; } while (w === avoid);
  return w;
}
/* Mini-jeux où le lanceur choisit un texte (suggestion ou le sien) avant de lancer. */
const PROMPT_POOLS = { inapp_categorie: CATEGORIE_CATS, inapp_vote: VOTE_QUESTIONS };
const PROMPT_START_PHASE = { inapp_categorie: "play", inapp_vote: "vote" };

/* Undercover : le lanceur coche d'abord les joueurs PRÉSENTS (phase
   « select ») ; les rôles ne sont tirés qu'entre eux (un absent ne bloque
   plus la manche). Les joueurs sans rôle ne participent pas. */
/* Undercover : cartes dans le paquet seulement si la partie démarre à 3+ ;
   au lancement, 3 présents suffisent (sans Mister White, cf. imposterSetup). */
export const IMPOSTER_MIN = 3; // joueurs présents minimum pour une manche
const IMPOSTER_DECK_MIN = 3; // joueurs minimum pour garder les cartes
function initImposteur(s, base) {
  if (s.players.length < IMPOSTER_MIN) return { ...base, phase: "over", cantPlay: true };
  return { ...base, phase: "select", roles: {}, eliminated: [], speakerIdx: 0, speakOrder: [], round: 1, lastElim: null, result: null };
}
function imposteurDeal(mg, ids) {
  const { imposteurs, white } = imposterSetup(ids.length);
  const pair = IMPOSTER_PAIRS[Math.floor(Math.random() * IMPOSTER_PAIRS.length)];
  const order = shuffle(ids);
  const roles = {};
  let k = 0;
  for (let i = 0; i < imposteurs; i++) roles[order[k++]] = "imposteur";
  for (let i = 0; i < white; i++) roles[order[k++]] = "white";
  while (k < order.length) roles[order[k++]] = "civil";
  Object.assign(mg, { phase: "reveal", civilWord: pair[0], imposterWord: pair[1], roles, eliminated: [] });
}

/* Ordre de parole des joueurs encore en jeu.
   Règle : Mister White ne commence jamais (il n'a aucun mot). Si le premier
   de la file est Mister White, on le décale à la fin. */
function imposteurSpeakOrder(mg, players) {
  const ids = players.filter((p) => mg.roles[p.id] && !mg.eliminated.includes(p.id)).map((p) => p.id);
  let guard = 0;
  while (ids.length > 1 && mg.roles[ids[0]] === "white" && guard < ids.length) {
    ids.push(ids.shift());
    guard++;
  }
  return ids;
}

/* ================================ REDUCER ================================ */

export function applyMove(s0, move, myId) {
  const s = clone(s0);
  const me = idx(s, myId);
  if (me < 0) throw err("Tu n'es pas dans ce salon.");
  const mine = s.players[me];
  const mode = s.mode;
  const launcher = s.minigame ? s.minigame.launcherIdx : s.current;
  const isLauncher = launcher === me;

  switch (move.type) {
    /* ---------- pioche obligatoire en début de tour ---------- */
    case "drawTurn": {
      requireTurn(s, myId);
      if (s.turn.drawn) throw err("Tu as déjà pioché ce tour-ci.");
      draw(s, me, 1);
      s.turn.drawn = true;
      s.announce = note(msg("{name} pioche une carte 🃏", { name: mine.name }));
      return s;
    }
    /* ---------- ou : récupérer la carte du dessus de la défausse ---------- */
    case "drawDiscard": {
      requireTurn(s, myId);
      if (s.turn.drawn) throw err("Tu as déjà pioché ce tour-ci.");
      const top = s.discard[0];
      const rerr = recoverError(top);
      if (rerr) throw err(rerr.t, rerr.p);
      s.discard.shift();
      mine.hand.push({ ...top, recovered: true });
      s.turn.drawn = true;
      s.announce = note(msg("{name} récupère « {card} » dans la défausse ♻️", { name: mine.name, card: cardMsg(top) }));
      return s;
    }

    /* ---------- jeu obligatoire ensuite ---------- */
    /* Carte gorgée : toujours distribuée à un autre joueur (les Diables ont
       été retirés du jeu). Le joueur visé peut refuser (joker) ou relancer. */
    case "action": {
      requireTurnPlay(s, myId);
      const cards = stackedActions(mine, move.cardIds || [move.cardId]);
      const t = idx(s, move.targetId);
      if (t < 0 || t === me) throw err("Choisis le joueur qui boit.");
      discardFrom(s, me, cards.map((c) => c.id));
      const total = cards.reduce((n, c) => n + c.sips, 0);
      const unit = cards[0].unit;
      s.reaction = {
        byId: myId, targetId: move.targetId,
        // baseLabel : FR (compatibilité anciennes versions) ; l'affichage
        // traduit utilise total + unit (drinkLabel côté client).
        baseLabel: actionLabelFr(total, unit), bonus: 0,
        total, unit, at: Date.now(),
      };
      return offerOrResolve(s);
    }
    /* Le lanceur de la gorgée valide « gorgées prises » lui-même si le joueur
       visé est absent et ne réagit pas → débloque tout le monde. */
    case "reactForce": {
      if (!s.reaction) throw err("Aucune gorgée en attente.");
      if (s.reaction.byId !== myId) throw err("Seul le lanceur de la gorgée peut valider à sa place.");
      // Le joueur visé doit avoir le temps de répondre (joker / relance).
      if (Date.now() - (s.reaction.at || 0) < REACT_FORCE_DELAY) throw err("Laisse le temps au joueur visé de répondre.");
      return resolveDrink(s);
    }
    case "reactDrink": {
      if (!s.reaction || s.reaction.targetId !== myId) throw err("Aucune réaction attendue de ta part.");
      const r = s.reaction;
      const rc = reactionCardsOf(s, me);
      if (move.choice === "subir") return resolveDrink(s);
      if (move.choice === "joker") {
        if (!rc.joker) throw err("Tu n'as pas de joker.");
        discardFrom(s, me, [rc.joker.id]);
        s.announce = note(msg("{name} refuse avec un joker ! 🃏", { name: mine.name }));
        s.reaction = null; endTurn(s); return s;
      }
      if (move.choice === "plus") {
        const card = move.value === 4 ? rc.plus4 : rc.plus2;
        if (!card) throw err("Tu n'as pas de carte +{v}.", { v: move.value });
        const nt = idx(s, move.nextId);
        if (nt < 0 || nt === me) throw err("Cible invalide.");
        discardFrom(s, me, [card.id]);
        r.bonus += move.value;
        r.targetId = move.nextId;
        r.byId = myId; r.at = Date.now();
        s.announce = note(msg("{name} relance +{v} sur {target} ⏫", { name: mine.name, v: move.value, target: s.players[nt].name }));
        return offerOrResolve(s);
      }
      throw err("Choix invalide.");
    }
    case "echange": {
      requireTurnPlay(s, myId);
      const card = handCard(mine, move.cardId, "echange");
      const t = idx(s, move.targetId);
      if (t < 0 || t === me) throw err("Cible invalide.");
      discardFrom(s, me, [card.id]);
      const tmp = s.players[me].hand;
      s.players[me].hand = s.players[t].hand;
      s.players[t].hand = tmp;
      s.announce = note(msg("{name} échange sa main avec {target} 🔄", { name: mine.name, target: s.players[t].name }));
      endTurn(s);
      return s;
    }
    case "playJeu": {
      requireTurnPlay(s, myId);
      const card = handCard(mine, move.cardId, "jeu");
      discardFrom(s, me, [card.id]);
      if (mine.hand.length === 0) {
        s.announce = note(msg("{name} pose sa dernière carte ! 🏆", { name: mine.name }));
        s.status = "finished"; s.winnerId = myId; s.minigame = null;
        return s;
      }
      // Carte d'un mini-jeu retiré du jeu (ex. Mime) restée dans une partie en
      // cours : simple défausse, le tour passe.
      if (!game(card.gameId)) {
        s.announce = note(msg("{name} se débarrasse de « {card} » (mini-jeu retiré) 🗑️", { name: mine.name, card: cardMsg(card) }));
        endTurn(s);
        return s;
      }
      s.minigame = initMinigame(s, card.gameId);
      s.announce = note(msg("{name} lance « {card} » 🎲", { name: mine.name, card: cardMsg(card) }));
      return s;
    }
    /* ---------- photo modifiée depuis la salle d'attente ---------- */
    case "setPhoto": {
      const ph = move.photo;
      if (ph != null && (typeof ph !== "string" || !ph.startsWith("data:image/") || ph.length > 200000))
        throw err("Photo invalide.");
      mine.photo = ph || null;
      return s;
    }
    /* ---------- tri de ma main (à tout moment, ne change rien au jeu) ---------- */
    case "sortHand": {
      mine.hand = sortedHand(mine.hand);
      return s;
    }
    /* ---------- réorganisation manuelle de ma main (glisser une carte) ---------- */
    case "reorderHand": {
      const byId = new Map(mine.hand.map((c) => [c.id, c]));
      const ordered = [...new Set(move.ids || [])].map((id) => byId.get(id)).filter(Boolean);
      const placed = new Set(ordered.map((c) => c.id));
      mine.hand = [...ordered, ...mine.hand.filter((c) => !placed.has(c.id))];
      return s;
    }

    /* ---------- au lieu de passer : défausser la carte de son choix ---------- */
    case "discardCard": {
      requireTurnPlay(s, myId);
      const card = mine.hand.find((c) => c.id === move.cardId);
      if (!card) throw err("Carte introuvable.");
      if (mine.hand.length <= 1) throw err("Tu ne peux pas défausser ta dernière carte.");
      discardFrom(s, me, [card.id]);
      s.announce = note(msg("{name} défausse « {card} » 🗑️", { name: mine.name, card: cardMsg(card) }));
      endTurn(s);
      return s;
    }

    /* ---------- le gagnant distribue un cul sec ---------- */
    case "winnerSec": {
      if (s.status !== "finished") throw err("La partie n'est pas terminée.");
      if (myId !== s.winnerId) throw err("Seul le gagnant offre le cul sec.");
      if (s.secTarget) throw err("Cul sec déjà distribué.");
      const t = idx(s, move.targetId);
      if (t < 0 || move.targetId === myId) throw err("Choisis un autre joueur.");
      s.secTarget = move.targetId;
      addDrink(s, move.targetId, 0, 1);
      s.announce = note(msg("{name} offre un cul sec à {target} 🥃", { name: mine.name, target: s.players[t].name }), true);
      return s;
    }

    /* ------------------------------ mini-jeux ------------------------------ */
    case "mgDicePick": {
      mgGuard(s, isLauncher);
      const o = idx(s, move.oppId);
      if (o < 0 || o === launcher) throw err("Adversaire invalide.");
      s.minigame.oppIdx = o;
      s.minigame.d1 = null; s.minigame.d2 = null;
      s.minigame.phase = "roll";
      return s;
    }
    case "mgDiceRoll": {
      if (!s.minigame || s.minigame.kind !== "inapp_dice" || s.minigame.phase !== "roll")
        throw err("Pas de dé à lancer.");
      const roll = 1 + Math.floor(Math.random() * 6);
      // Point d'atterrissage du dé (0..1, vu depuis le côté du lanceur du dé),
      // calculé par son téléphone d'après le geste : les autres le voient
      // atterrir au même endroit.
      const l = move.land || {};
      const land = typeof l.x === "number" && typeof l.y === "number"
        ? { x: Math.max(0, Math.min(1, l.x)), y: Math.max(0, Math.min(1, l.y)) } : null;
      if (!s.minigame.d1 && !s.minigame.d2) s.minigame.first = me === launcher ? 1 : 2; // 2e dé : se pose à côté du 1er
      if (me === launcher) { if (s.minigame.d1) throw err("Déjà lancé."); s.minigame.d1 = roll; s.minigame.l1 = land; }
      else if (me === s.minigame.oppIdx) { if (s.minigame.d2) throw err("Déjà lancé."); s.minigame.d2 = roll; s.minigame.l2 = land; }
      else throw err("Tu n'es pas dans ce duel.");
      if (s.minigame.d1 && s.minigame.d2) {
        if (s.minigame.d1 === s.minigame.d2) {
          // égalité → on relance (on garde le dernier lancer pour l'afficher)
          s.minigame.lastTie = { d: s.minigame.d1, l1: s.minigame.l1 || null, l2: s.minigame.l2 || null, first: s.minigame.first || null };
          s.minigame.d1 = null; s.minigame.d2 = null; s.minigame.l1 = null; s.minigame.l2 = null; s.minigame.first = null;
          s.minigame.tie = (s.minigame.tie || 0) + 1;
        } else {
          s.minigame.phase = "result";
        }
      }
      return s;
    }
    case "mgVote": {
      if (!s.minigame || s.minigame.kind !== "inapp_vote") throw err("Pas de vote en cours.");
      if (s.minigame.phase === "intro") throw err("La question n'est pas encore posée.");
      if (s.minigame.phase === "result") throw err("Le vote est terminé.");
      const t = idx(s, move.targetId);
      if (t < 0) throw err("Vote invalide."); // on autorise le vote pour soi
      s.minigame.votes[myId] = move.targetId;
      if (Object.keys(s.minigame.votes).length >= s.players.length) voteResult(s);
      return s;
    }
    case "mgPbReroll": {
      mgGuard(s, isLauncher);
      if (s.minigame.phase !== "intro") throw err("Trop tard pour changer la lettre.");
      s.minigame.letter = randLetter();
      return s;
    }
    case "mgPbStart": {
      mgGuard(s, isLauncher);
      if (s.minigame.phase !== "intro") throw err("Déjà démarré.");
      s.minigame.phase = "play";
      s.minigame.startsAt = Date.now() + 1500; // petit "prêt ? 3,2,1" synchronisé
      s.minigame.endsAt = s.minigame.startsAt + PETITBAC_DURATION;
      s.announce = note(msg("Petit bac : lettre « {letter} » — top dans 1,5 s ! ⏱️", { letter: s.minigame.letter }));
      return s;
    }
    case "mgAnswer": {
      if (!s.minigame || s.minigame.kind !== "inapp_letter") throw err("Pas de petit bac en cours.");
      s.minigame.answers[myId] = move.answers || {};
      // La 1re validation arrête tout : on révèle (les autres réponses en cours
      // sont auto-validées côté client) — inutile d'attendre la fin du chrono.
      if (!s.minigame.stoppedBy && s.minigame.phase === "play") {
        s.minigame.stoppedBy = myId;
        s.minigame.phase = "reveal";
        s.announce = note(msg("{name} a validé en premier — fin du petit bac ! ⏱️", { name: mine.name }));
      }
      return s;
    }
    case "mgReveal": {
      mgGuard(s, isLauncher);
      s.minigame.phase = "reveal";
      return s;
    }
    case "mgStartTimer": {
      mgGuard(s, isLauncher);
      // Libellé du chrono : nom du mini-jeu (clé FR) ou texte / message envoyé
      // par le client (ex. msg("Mot interdit : {w}")). `label` reste une chaîne
      // FR (anciennes versions) ; `labelMsg` = message à traduire à l'affichage.
      const lm = timerLabel(move.label) || { t: game(s.minigame.gameId).name };
      s.timers = [...(s.timers || []), { id: makeUid("t", 0), label: frText(lm), labelMsg: lm, endsAt: Date.now() + TEN_MIN }];
      s.announce = note(msg("Chrono lancé : {label} (10 min) ⏳", { label: lm }));
      endTurn(s);
      return s;
    }
    /* ---------- catégorie / vote : le lanceur choisit le texte ---------- */
    case "mgPromptReroll": {
      mgGuard(s, isLauncher);
      const pool = PROMPT_POOLS[s.minigame.kind];
      if (!pool) throw err("Rien à changer ici.");
      if (s.minigame.phase !== "intro") throw err("Le jeu a déjà démarré.");
      s.minigame.word = pickFrom(pool, s.minigame.word);
      return s;
    }
    case "mgPromptStart": {
      mgGuard(s, isLauncher);
      const kind = s.minigame.kind;
      if (!PROMPT_POOLS[kind]) throw err("Rien à lancer ici.");
      if (s.minigame.phase !== "intro") throw err("Le jeu a déjà démarré.");
      const w = String(move.word || "").trim().slice(0, 140) || s.minigame.word;
      s.minigame.word = w;
      s.minigame.phase = PROMPT_START_PHASE[kind]; // le texte devient visible par tous
      s.announce = note(
        kind === "inapp_categorie" ? msg("Catégorie : {w} 🗂️", { w: { t: w } })
          : msg("Vote secret : {w} 🗳️", { w: { t: w } }));
      return s;
    }
    case "mgPearCut": {
      if (!s.minigame || s.minigame.kind !== "inapp_pear") throw err("Pas de poire en cours.");
      const cut = move.cut;
      if (!cut || typeof cut.angle !== "number") throw err("Coupe invalide.");
      if (s.minigame.phase === "result") throw err("Trop tard, les résultats sont affichés.");
      s.minigame.cuts[myId] = cut;
      if (Object.keys(s.minigame.cuts).length >= s.players.length) pearResult(s);
      return s;
    }
    /* Effacer son trait coûte 1 gorgée (comptée dans le récap de la manche). */
    case "mgPearErase": {
      if (!s.minigame || s.minigame.kind !== "inapp_pear") throw err("Pas de poire en cours.");
      if (s.minigame.phase === "result" || s.minigame.cuts[myId]) return s;
      addDrink(s, myId, 1);
      return s;
    }
    case "mgCityMark": {
      if (!s.minigame || s.minigame.kind !== "inapp_city") throw err("Pas de carte en cours.");
      if (typeof move.x !== "number" || typeof move.y !== "number") throw err("Position invalide.");
      if (s.minigame.phase === "result") throw err("Trop tard, les résultats sont affichés.");
      s.minigame.marks[myId] = { x: move.x, y: move.y };
      if (Object.keys(s.minigame.marks).length >= s.players.length) cityResult(s);
      return s;
    }
    /* ---------- poire / ville / vote : arrêt anticipé (joueur absent, n'importe qui) ----------
       On affiche les résultats de ceux qui ont joué (perdant désigné parmi eux ;
       pour le vote : dépouillement des votes déjà faits). */
    case "mgPartialResult": {
      const k = s.minigame && s.minigame.kind;
      const PARTIAL = {
        inapp_pear: ["cuts", pearResult], inapp_city: ["marks", cityResult], inapp_vote: ["votes", voteResult],
        inapp_cupidon: ["votes", cupidResult], inapp_santa: ["gifts", santaDistribute],
      };
      if (!PARTIAL[k]) throw err("Rien à arrêter ici.");
      if (s.minigame.phase === "result" || s.minigame.phase === "open") throw err("Les résultats sont déjà affichés.");
      if (s.minigame.phase === "intro") throw err("Le jeu n'a pas encore commencé.");
      const [field, resolve] = PARTIAL[k];
      const done = Object.keys(s.minigame[field] || {});
      if (!done.length) throw err("Personne n'a encore joué.");
      s.minigame.partial = true;
      resolve(s);
      s.announce = note(msg("Arrêt anticipé : résultats de ceux qui ont joué ({name}) ⏭️", { name: mine.name }));
      return s;
    }
    case "mgRouletteSpin": {
      mgGuard(s, isLauncher);
      if (s.minigame.phase === "result") throw err("La roue a déjà tourné.");
      s.minigame.segment = Math.floor(Math.random() * ROULETTE.length);
      s.minigame.spinId = (s.minigame.spinId || 0) + 1;
      s.minigame.phase = "result";
      return s;
    }
    /* ---------- passer le tour d'un joueur absent (n'importe qui) ---------- */
    case "skipCurrent": {
      if (s.minigame || s.reaction) throw err("Impossible pendant un mini-jeu ou une réaction.");
      const skipped = s.players[s.current];
      s.announce = note(msg("{name} est passé (absent) ⏭️", { name: skipped.name }));
      endTurn(s);
      return s;
    }

    /* ---------- virer définitivement un joueur du salon (n'importe qui) ----------
       À utiliser quand quelqu'un a quitté la pièce sans quitter le jeu : il
       cessait de compter dans les mini-jeux/gorgées et bloquait la partie. */
    case "removePlayer": {
      if (s.minigame || s.reaction) throw err("Impossible pendant un mini-jeu ou une réaction.");
      const t = idx(s, move.targetId);
      if (t < 0) throw err("Joueur introuvable.");
      if (move.targetId === myId) throw err("Pour partir, utilise « Quitter la partie ».");
      if (s.players.length <= 2) throw err("Il faut rester au moins 2 joueurs.");
      const removed = s.players[t];
      // Ses cartes retournent dans la défausse (le paquet reste complet).
      if (removed.hand && removed.hand.length) s.discard = [...removed.hand, ...s.discard];
      const wasCurrent = t === s.current;
      s.players.splice(t, 1);
      if (t < s.current) s.current -= 1;
      if (s.current >= s.players.length) s.current = 0;
      if (wasCurrent) s.turn = { drawn: false }; // le tour passe au joueur suivant
      s.announce = note(msg("{name} a été retiré du salon 🚪", { name: removed.name }), true);
      checkWinner(s);
      return s;
    }

    /* ---------- duels (regard / sec) : choisir l'adversaire ---------- */
    case "mgDuelPick": {
      mgGuard(s, isLauncher);
      const o = idx(s, move.oppId);
      if (o < 0 || o === launcher) throw err("Adversaire invalide.");
      s.minigame.oppIdx = o;
      s.minigame.phase = "duel";
      return s;
    }

    /* ---------- C'est un 10 mais ---------- */
    case "mgDixGuess": {
      if (!s.minigame || s.minigame.kind !== "inapp_dix") throw err("Pas de partie en cours.");
      if (me === launcher) throw err("Le lanceur ne note pas.");
      if (s.minigame.phase !== "guess") throw err("Trop tard pour noter.");
      const v = move.value;
      if (!Number.isInteger(v) || v < 1 || v > 9) throw err("Note invalide (1 à 9).");
      s.minigame.guesses[myId] = v;
      // Dévoilement automatique dès que tous les autres joueurs ont noté.
      const guessers = s.players.length - 1; // tout le monde sauf le lanceur
      if (Object.keys(s.minigame.guesses).length >= guessers) dixReveal(s);
      return s;
    }
    case "mgDixReroll": {
      mgGuard(s, isLauncher);
      if (s.minigame.phase !== "guess") throw err("Trop tard pour changer de carte.");
      if (Object.keys(s.minigame.guesses || {}).length) throw err("Quelqu'un a déjà noté.");
      const old = s.minigame.value;
      let v;
      do { v = 1 + Math.floor(Math.random() * 9); } while (v === old);
      const suit = CARD_SUITS[Math.floor(Math.random() * CARD_SUITS.length)];
      s.minigame.value = v; s.minigame.suit = suit.s; s.minigame.red = suit.red;
      return s; // pas d'annonce : discret
    }
    case "mgDixReveal": {
      mgGuard(s, isLauncher);
      dixReveal(s);
      return s;
    }

    /* ---------- Connexion ---------- */
    case "mgConnexionReroll": {
      mgGuard(s, isLauncher);
      if (s.minigame.phase !== "show") throw err("Trop tard pour changer la catégorie.");
      s.minigame.category = randCategory();
      return s;
    }

    /* ---------- L'imposteur ---------- */
    case "mgImpSetup": {
      mgGuard(s, isLauncher);
      mgKind(s, "inapp_imposteur", "select");
      const ids = s.players.map((p) => p.id).filter((id) => (move.playerIds || []).includes(id));
      if (ids.length < IMPOSTER_MIN) throw err("Il faut au moins {n} joueurs présents.", { n: IMPOSTER_MIN });
      imposteurDeal(s.minigame, ids);
      return s;
    }
    case "mgImpStart": {
      mgGuard(s, isLauncher);
      if (s.minigame.phase !== "reveal") throw err("Déjà démarré.");
      s.minigame.phase = "play"; s.minigame.speakerIdx = 0;
      s.minigame.speakOrder = imposteurSpeakOrder(s.minigame, s.players);
      return s;
    }
    case "mgImpNext": {
      mgGuard(s, isLauncher);
      if (s.minigame.phase !== "play") throw err("Pas en phase de parole.");
      const order = s.minigame.speakOrder && s.minigame.speakOrder.length
        ? s.minigame.speakOrder
        : s.players.filter((p) => s.minigame.roles[p.id] && !s.minigame.eliminated.includes(p.id)).map((p) => p.id);
      s.minigame.speakerIdx = Math.min(s.minigame.speakerIdx + 1, order.length);
      return s;
    }
    case "mgImpToVote": {
      mgGuard(s, isLauncher);
      Object.assign(s.minigame, { phase: "elim", lastElim: null, votes: {}, tie: null, tally: null });
      return s;
    }
    /* Vote secret : chaque joueur en jeu (présent, non éliminé) vote pour un
       autre joueur en jeu. Dépouillement dès que tout le monde a voté. */
    case "mgImpVote": {
      mgKind(s, "inapp_imposteur", "elim");
      const mg = s.minigame;
      if (mg.lastElim || mg.tie) throw err("Le vote est terminé.");
      const inGame = imposteurInGame(s);
      if (!inGame.includes(myId)) throw err("Tu ne votes pas (absent ou éliminé).");
      if (move.targetId === myId || !inGame.includes(move.targetId)) throw err("Vote invalide.");
      mg.votes = { ...(mg.votes || {}), [myId]: move.targetId };
      if (inGame.every((id) => mg.votes[id])) imposteurTally(s);
      return s;
    }
    /* Le lanceur dépouille sans attendre (un joueur absent ne vote pas). */
    case "mgImpTally": {
      mgGuard(s, isLauncher);
      mgKind(s, "inapp_imposteur", "elim");
      if (s.minigame.lastElim || s.minigame.tie) throw err("Le vote est terminé.");
      if (!Object.keys(s.minigame.votes || {}).length) throw err("Personne n'a encore voté.");
      imposteurTally(s);
      return s;
    }
    /* Égalité : les joueurs tranchent à l'oral, le lanceur désigne l'éliminé. */
    case "mgImpEliminate": {
      mgGuard(s, isLauncher);
      if (s.minigame.phase !== "elim" || s.minigame.lastElim) throw err("Pas en phase d'élimination.");
      if (!s.minigame.tie || !s.minigame.tie.includes(move.targetId)) throw err("Choisis parmi les joueurs à égalité.");
      imposteurEliminate(s, move.targetId);
      return s;
    }
    case "mgImpWhiteGuess": {
      if (!s.minigame || s.minigame.kind !== "inapp_imposteur" || s.minigame.phase !== "whiteguess") throw err("Pas de tentative en cours.");
      if (!s.minigame.lastElim || s.minigame.lastElim.id !== myId) throw err("Ce n'est pas à toi de deviner.");
      // Le mot des civils est stocké en FR ; le téléphone de Mister White envoie
      // aussi `alt` = ce mot traduit dans SA langue (accepté également).
      const guess = normWord(move.guess);
      const targets = [normWord(s.minigame.civilWord)];
      if (typeof move.alt === "string" && move.alt.trim()) targets.push(normWord(move.alt));
      if (guess && targets.includes(guess)) {
        s.minigame.result = "white"; s.minigame.phase = "over";
        s.announce = note(msg("🎭 Mister White a deviné « {word} » et gagne la manche !", { word: { t: s.minigame.civilWord } }), true);
      } else {
        s.minigame.whiteGuessFailed = true;
        imposteurCheckOver(s);
        if (s.minigame.phase === "whiteguess") s.minigame.phase = "elim";
      }
      return s;
    }
    case "mgImpNextRound": {
      mgGuard(s, isLauncher);
      if (s.minigame.phase !== "elim" || !s.minigame.lastElim) throw err("Rien à enchaîner.");
      s.minigame.round += 1;
      s.minigame.speakerIdx = 0;
      s.minigame.speakOrder = imposteurSpeakOrder(s.minigame, s.players);
      s.minigame.lastElim = null;
      s.minigame.votes = {}; s.minigame.tie = null; s.minigame.tally = null;
      s.minigame.whiteGuessFailed = false;
      s.minigame.phase = "play";
      return s;
    }

    /* ======================= mini-jeux éphémères ======================= */

    /* ---------- Le compte à rebours (New Year) ---------- */
    case "mgNyStart": {
      mgGuard(s, isLauncher);
      mgKind(s, "inapp_newyear", "intro");
      s.minigame.phase = "count";
      s.minigame.startsAt = Date.now() + NY_PREP;
      s.minigame.zeroAt = s.minigame.startsAt + NY_COUNT * 1000;
      s.announce = note(msg("Le compte à rebours commence ! 🎆"));
      return s;
    }
    case "mgNyClick": {
      mgKind(s, "inapp_newyear", "count");
      if (typeof s.minigame.clicks[myId] === "number") throw err("Tu as déjà appuyé !");
      if (typeof move.delta !== "number" || !Number.isFinite(move.delta)) throw err("Appui invalide.");
      s.minigame.clicks[myId] = Math.round(Math.max(-NY_COUNT * 1000 - NY_PREP, Math.min(NY_GRACE, move.delta)));
      if (Object.keys(s.minigame.clicks).length >= s.players.length) newYearResult(s);
      return s;
    }
    case "mgNyEnd": {
      if (mgDone(s, "inapp_newyear")) return s;
      mgKind(s, "inapp_newyear", "count");
      if (Date.now() < s.minigame.zeroAt + NY_GRACE - 1000) throw err("Le décompte n'est pas fini.");
      newYearResult(s);
      return s;
    }

    /* ---------- Cupidon ---------- */
    case "mgCupidVote": {
      mgKind(s, "inapp_cupidon", "vote");
      const t = idx(s, move.targetId);
      if (t < 0 || move.targetId === myId) throw err("Choisis un autre joueur.");
      s.minigame.votes[myId] = move.targetId;
      if (Object.keys(s.minigame.votes).length >= s.players.length) cupidResult(s);
      return s;
    }

    /* ---------- Chasse aux œufs ---------- */
    case "mgEggStart": {
      mgGuard(s, isLauncher);
      mgKind(s, "inapp_eggs", "intro");
      s.minigame.phase = "play";
      s.minigame.startsAt = Date.now() + EGG_PREP;
      s.minigame.endsAt = s.minigame.startsAt + EGG_DURATION;
      s.announce = note(msg("Chasse aux œufs : {place} ! 🐣", { place: { t: EGG_SCENES[s.minigame.scene].name } }));
      return s;
    }
    case "mgEggDone": {
      if (mgDone(s, "inapp_eggs")) return s; // fin déjà prononcée (envoi tardif)
      mgKind(s, "inapp_eggs", "play");
      if (typeof s.minigame.found[myId] === "number") return s; // déjà compté
      const n = Math.max(0, Math.min(EGG_COUNT, Math.round(Number(move.found) || 0)));
      s.minigame.found[myId] = n;
      if (Object.keys(s.minigame.found).length >= s.players.length) eggResult(s);
      return s;
    }
    case "mgEggEnd": {
      if (mgDone(s, "inapp_eggs")) return s;
      mgKind(s, "inapp_eggs", "play");
      if (Date.now() < s.minigame.endsAt + 1000) throw err("La chasse n'est pas finie.");
      eggResult(s);
      return s;
    }

    /* ---------- Coup de soleil ---------- */
    case "mgSunStart": {
      mgGuard(s, isLauncher);
      mgKind(s, "inapp_sun", "intro");
      s.minigame.phase = "play";
      s.minigame.startsAt = Date.now() + SUN_PREP;
      s.minigame.duration = SUN_DURATION;
      s.minigame.burn = Math.round(SUN_DURATION * (SUN_BURN_MIN + Math.random() * (SUN_BURN_MAX - SUN_BURN_MIN)));
      s.announce = note(msg("Coup de soleil : tout le monde au soleil ! ☀️"));
      return s;
    }
    case "mgSunShade": {
      if (mgDone(s, "inapp_sun")) throw err("Trop tard : coup de soleil ! 🥵");
      mgKind(s, "inapp_sun", "play");
      if (typeof s.minigame.shade[myId] === "number") throw err("Tu es déjà à l'ombre.");
      const t = Number(move.t);
      if (!Number.isFinite(t)) throw err("Temps invalide.");
      if (t >= s.minigame.burn) throw err("Trop tard : coup de soleil ! 🥵");
      s.minigame.shade[myId] = Math.max(0, Math.round(t));
      if (Object.keys(s.minigame.shade).length >= s.players.length) sunResult(s);
      return s;
    }
    case "mgSunEnd": {
      if (mgDone(s, "inapp_sun")) return s;
      mgKind(s, "inapp_sun", "play");
      if (Date.now() < s.minigame.startsAt + s.minigame.burn - 800) throw err("Pas encore de coup de soleil.");
      sunResult(s);
      return s;
    }

    /* ---------- Interro surprise ---------- */
    case "mgInterroPick": {
      mgGuard(s, isLauncher);
      mgKind(s, "inapp_interro", "choose");
      const q = s.minigame.options[move.idx];
      if (!q) throw err("Question invalide.");
      const qm = msg(q, { n: s.players[launcher].name });
      s.minigame.question = qm.text; // rendu FR (anciennes versions)
      s.minigame.questionMsg = qm;   // à afficher avec tr()
      s.minigame.phase = "answer";
      s.announce = note(msg("Interro surprise 📝 : {q}", { q: qm }));
      return s;
    }
    case "mgInterroAnswer": {
      mgKind(s, "inapp_interro", "answer");
      if (isLauncher) throw err("Le lanceur ne répond pas à sa propre question.");
      const text = String(move.text || "").trim().slice(0, 120);
      if (!text) throw err("Écris une réponse.");
      s.minigame.answers[myId] = text;
      if (Object.keys(s.minigame.answers).length >= s.players.length - 1) s.minigame.phase = "judge";
      return s;
    }
    case "mgInterroClose": {
      mgGuard(s, isLauncher);
      mgKind(s, "inapp_interro", "answer");
      s.minigame.phase = "judge";
      return s;
    }
    case "mgInterroVerdict": {
      mgGuard(s, isLauncher);
      mgKind(s, "inapp_interro", "judge");
      const w = move.winnerId ? idx(s, move.winnerId) : -1;
      const l = move.loserId ? idx(s, move.loserId) : -1;
      if ((move.winnerId && (w < 0 || w === launcher)) || (move.loserId && (l < 0 || l === launcher)))
        throw err("Joueur invalide.");
      if (w < 0 && l < 0) throw err("Désigne au moins un gagnant ou un perdant.");
      if (w >= 0 && w === l) throw err("Le gagnant et le perdant doivent être différents.");
      const wn = w >= 0 ? s.players[w].name : null;
      const ln = l >= 0 ? s.players[l].name : null;
      if (l >= 0) addDrink(s, move.loserId, 3);
      s.announce = note(
        wn && ln ? msg("Interro surprise : 🏆 {winner} distribue 3 gorgées · 📝 {loser} boit 3 gorgées 🍻", { winner: wn, loser: ln })
          : wn ? msg("Interro surprise : 🏆 {winner} distribue 3 gorgées 🍻", { winner: wn })
            : msg("Interro surprise : 📝 {loser} boit 3 gorgées 🍻", { loser: ln }), true);
      endTurn(s);
      return s;
    }

    /* ---------- Évite les monstres (train fantôme) ---------- */
    case "mgTrainStart": {
      mgGuard(s, isLauncher);
      mgKind(s, "inapp_train", "intro");
      s.minigame.phase = "play";
      s.minigame.startsAt = Date.now() + TRAIN_PREP;
      s.announce = note(msg("Tout le monde à bord du train fantôme ! 🎃"));
      return s;
    }
    case "mgTrainChoose": {
      mgKind(s, "inapp_train", "play");
      const f = move.fork;
      if (!Number.isInteger(f) || f < 0 || f >= TRAIN_FORKS) throw err("Bifurcation invalide.");
      if (move.side !== "L" && move.side !== "R") throw err("Choisis gauche ou droite.");
      if (trainDeaths(s.minigame, [mine], f)[myId]) throw err("Un monstre t'a déjà attrapé 👻");
      const mineChoices = (s.minigame.choices[myId] = s.minigame.choices[myId] || {});
      if (mineChoices[f]) throw err("Tu as déjà choisi.");
      const w = trainFork(s.minigame, f);
      const now = Date.now();
      if (now < w.choose - 1500 || now > w.reveal + 1500) throw err("Trop tard pour choisir !");
      mineChoices[f] = move.side;
      return s;
    }
    case "mgTrainEnd": {
      if (mgDone(s, "inapp_train")) return s;
      mgKind(s, "inapp_train", "play");
      // Fin du parcours… ou plus personne en vie : on arrête le train.
      const revealed = trainRevealed(s.minigame, Date.now() + 1500);
      const allDead = Object.keys(trainDeaths(s.minigame, s.players, revealed)).length >= s.players.length;
      if (!allDead && Date.now() < trainEnd(s.minigame) - 1000) throw err("Le train roule encore.");
      const deaths = trainDeaths(s.minigame, s.players, allDead ? revealed : TRAIN_FORKS);
      s.minigame.deaths = deaths;
      s.minigame.drinks = {};
      Object.keys(deaths).forEach((id) => { s.minigame.drinks[id] = TRAIN_SIPS; });
      s.minigame.phase = "result";
      return s;
    }

    /* ---------- Secret Santa ---------- */
    case "mgSantaGive": {
      mgKind(s, "inapp_santa", "give");
      if (!s.minigame.santa[myId]) throw err("Tu n'as personne à qui offrir.");
      const card = mine.hand.find((c) => c.id === move.cardId);
      if (!card) throw err("Carte introuvable.");
      s.minigame.gifts[myId] = card.id;
      if (Object.keys(s.minigame.gifts).length >= s.players.length) santaDistribute(s);
      return s;
    }
    case "mgSantaOpen": {
      mgKind(s, "inapp_santa", "open");
      s.minigame.opened[myId] = true;
      return s;
    }

    /* ---------- Galette des rois : chacun son tour choisit une part ---------- */
    case "mgGalettePick": {
      mgKind(s, "inapp_galette", "pick");
      const mg = s.minigame;
      if (galetteChooser(mg, s.players) !== myId) throw err("Ce n'est pas à toi de choisir.");
      const k = Number(move.slice);
      if (!Number.isInteger(k) || k < 0 || k >= mg.slices) throw err("Part invalide.");
      if (mg.picks[k]) throw err("Cette part est déjà prise.");
      mg.picks[k] = myId;
      if (k === mg.feve) {
        // Nouveau roi / nouvelle reine : l'ancien est détrôné.
        mg.kingId = myId;
        mg.phase = "result";
        s.players.forEach((p) => { if (p.id === myId) p.king = true; else delete p.king; });
        s.announce = note(msg("👑 {name} a trouvé la fève !", { name: mine.name }));
      } else if (Object.keys(mg.picks).length >= mg.slices) {
        mg.phase = "result"; // (ne devrait pas arriver : la fève est forcément dans une part)
      }
      return s;
    }

    /* Joueur absent : le lanceur passe son tour (s'il est absent lui-même,
       c'est le joueur suivant dans l'ordre de passage qui peut le faire). */
    case "mgGaletteSkip": {
      mgKind(s, "inapp_galette", "pick");
      const mg = s.minigame;
      const chooser = galetteChooser(mg, s.players);
      if (!chooser || chooser !== move.targetId) throw err("Ce n'est plus son tour.");
      if (galetteSkipper(mg, s.players) !== myId) throw err("Seul le lanceur peut faire ça.");
      mg.skipped = [...(mg.skipped || []), chooser];
      const who = s.players[idx(s, chooser)];
      s.announce = note(msg("Galette des rois : tour de {name} passé ⏭️", { name: who ? who.name : "?" }));
      return s;
    }

    /* ---------- Black Friday : 1 acheté = 1 offert (chrono 10 min) ---------- */
    case "mgBfPick": {
      mgKind(s, "inapp_bf");
      mgGuard(s, isLauncher);
      const t = idx(s, move.targetId);
      if (t < 0 || t === me) throw err("Choisis un autre joueur.");
      const label = `BF : ${mine.name} → ${s.players[t].name}`;
      s.timers = [...(s.timers || []), { id: makeUid("t", 0), label, endsAt: Date.now() + TEN_MIN }];
      s.announce = note(msg("🛍️ Black Friday ! Pendant 10 min, dès que {name} boit, {target} boit aussi.", { name: mine.name, target: s.players[t].name }), true);
      endTurn(s);
      return s;
    }

    /* ---------- Calendrier de l'avent : chacun ouvre une case ---------- */
    case "mgAdventOpen": {
      mgKind(s, "inapp_advent", "open");
      const mg = s.minigame;
      if (mg.picks[myId]) throw err("Tu as déjà ouvert ta case.");
      const n = Number(move.cell);
      if (!Number.isInteger(n) || n < 1 || n > ADVENT_CELLS) throw err("Case invalide.");
      if (!s.advent) s.advent = { cells: adventDraw(shuffle), opened: {} };
      const mineOpened = s.advent.opened[myId] || [];
      if (mineOpened.includes(n)) throw err("Tu as déjà ouvert cette case.");
      s.advent.opened[myId] = [...mineOpened, n];
      mg.picks[myId] = n;
      const c = adventChallenge(s.advent.cells[n - 1]);
      const d = c && adventDrink(c, mode);
      if (d) addDrink(s, myId, d.sips || 0, d.secs || 0);
      return s;
    }

    case "mgAdventRecap": {
      mgKind(s, "inapp_advent", "open");
      mgGuard(s, isLauncher);
      s.minigame.phase = "recap"; // récap « qui fait quoi » (comme C'est un 10 mais)
      return s;
    }

    /* ---------- débloquer / terminer un mini-jeu (n'importe qui) ----------
       Utile si le LANCEUR lui-même est absent (lui seul a les boutons de fin)
       ou si un participant déconnecté bloque une phase collective. */
    case "mgAbort": {
      if (!s.minigame) throw err("Aucun mini-jeu en cours.");
      const ids = move.loserIds && move.loserIds.length ? move.loserIds : (move.loserId ? [move.loserId] : []);
      if (ids.length) {
        const n = move.sips || sipsFor(mode, s.premium);
        const names = ids.map((id) => { const i = idx(s, id); if (i < 0) throw err("Perdant invalide."); return s.players[i].name; }).join(", ");
        const many = ids.length > 1;
        s.announce = note(loseMsg(names, many, n), true);
        ids.forEach((id) => addDrink(s, id, n));
      } else {
        s.announce = note(msg("« {game} » terminé (débloqué) ⏭️", { game: { t: game(s.minigame.gameId).name } }));
        countMgDrinks(s); // résultats déjà calculés (mini-jeux éphémères)
      }
      endTurn(s);
      return s;
    }

    case "mgFinish": {
      mgGuard(s, isLauncher);
      const n = move.sips || sipsFor(mode, s.premium);
      const ids = move.loserIds && move.loserIds.length ? move.loserIds : (move.loserId ? [move.loserId] : []);
      const g = game(s.minigame.gameId);
      if (move.text) {
        // long par défaut (messages de gorgées) sauf si l'appelant précise long:false.
        s.announce = note(move.text, move.long !== false);
        countFinishDrinks(s, move);
      } else if (g.drawLoser && ids.length) {
        // ex. duel de sec : le perdant pioche une carte (rien à boire).
        const names = ids.map((id) => { const i = idx(s, id); if (i < 0) throw err("Perdant invalide."); draw(s, i, 1); return s.players[i].name; }).join(", ");
        const many = ids.length > 1;
        s.announce = note(many ? msg("{names} piochent une carte 🃏", { names }) : msg("{names} pioche une carte 🃏", { names }));
      } else if (ids.length) {
        const names = ids.map((id) => { const i = idx(s, id); if (i < 0) throw err("Perdant invalide."); return s.players[i].name; }).join(", ");
        const many = ids.length > 1;
        s.announce = note(loseMsg(names, many, n), true);
        ids.forEach((id) => addDrink(s, id, n));
      } else {
        s.announce = note(msg("Le perdant boit ! 🍻"), true);
      }
      endTurn(s);
      return s;
    }

    default:
      throw err("Action inconnue.");
  }
}

/* -------------------------------- gardes -------------------------------- */

function requireTurn(s, id) {
  if (s.minigame) throw err("Un mini-jeu est en cours.");
  if (s.reaction) throw err("On attend une réaction.");
  if (!isTurn(s, id)) throw err("Ce n'est pas ton tour.");
}
function requireTurnPlay(s, id) {
  requireTurn(s, id);
  if (!s.turn.drawn) throw err("Tu dois d'abord piocher une carte.");
}
function mgGuard(s, isLauncher) {
  if (!s.minigame) throw err("Aucun mini-jeu en cours.");
  if (!isLauncher) throw err("Seul le lanceur peut faire ça.");
}
/* Vérifie le type (et éventuellement la phase) du mini-jeu en cours. */
function mgKind(s, kind, phase) {
  if (!s.minigame || s.minigame.kind !== kind) throw err("Ce mini-jeu n'est plus en cours.");
  if (phase && s.minigame.phase !== phase) throw err("Trop tard (ou trop tôt) pour ça.");
}
/* Mini-jeu de ce type déjà terminé (résultats affichés) ? Les coups « fin de
   chrono », envoyés par plusieurs téléphones, deviennent alors sans effet. */
function mgDone(s, kind) {
  return !!(s.minigame && s.minigame.kind === kind && s.minigame.phase === "result");
}

/* Nom du rôle : clé FR (afficher avec t(roleLabel(r))). */
export function roleLabel(role) {
  return role === "imposteur" ? "Undercover" : role === "white" ? "Mister White" : N_("Civil");
}
function activeRoles(s) {
  const mg = s.minigame;
  return s.players.filter((p) => mg.roles[p.id] && !mg.eliminated.includes(p.id)).map((p) => mg.roles[p.id]);
}
/* Joueurs encore en jeu (présents au lancement et non éliminés). */
function imposteurInGame(s) {
  const mg = s.minigame;
  return s.players.filter((p) => mg.roles[p.id] && !mg.eliminated.includes(p.id)).map((p) => p.id);
}
/* Dépouillement : le plus voté est éliminé ; en cas d'égalité, on garde la
   liste des ex aequo (le lanceur tranche après discussion à l'oral). */
function imposteurTally(s) {
  const mg = s.minigame;
  const inGame = imposteurInGame(s);
  const tally = {};
  Object.entries(mg.votes || {}).forEach(([v, t]) => {
    if (inGame.includes(v) && inGame.includes(t)) tally[t] = (tally[t] || 0) + 1;
  });
  mg.tally = tally;
  const max = Math.max(0, ...Object.values(tally));
  const top = inGame.filter((id) => tally[id] === max && max > 0);
  if (top.length === 1) imposteurEliminate(s, top[0]);
  else {
    mg.tie = top.length ? top : inGame;
    s.announce = note(msg("🗳️ Égalité entre {names} — tranchez à l'oral !", { names: mg.tie.map((id) => s.players[idx(s, id)].name).join(", ") }), true);
  }
}
function imposteurEliminate(s, id) {
  const mg = s.minigame;
  const t = idx(s, id);
  if (t < 0 || !mg.roles[id] || mg.eliminated.includes(id)) throw err("Joueur invalide.");
  const role = mg.roles[id];
  mg.eliminated.push(id);
  mg.lastElim = { id, role };
  mg.tie = null;
  s.announce = note(msg("{name} est éliminé — {role} — et boit 1 gorgée 🍻", { name: s.players[t].name, role: { t: roleLabel(role) } }), true);
  addDrink(s, id, 1);
  if (role === "white") mg.phase = "whiteguess"; // Mister White tente de deviner
  else imposteurCheckOver(s);
}
/* Fin de manche de l'imposteur : civils gagnent si imposteur(s)+white éliminés ;
   imposteurs gagnent s'ils atteignent la parité avec les civils. */
function imposteurCheckOver(s) {
  const roles = activeRoles(s);
  const imp = roles.filter((r) => r === "imposteur").length;
  const white = roles.filter((r) => r === "white").length;
  const civ = roles.filter((r) => r === "civil").length;
  if (imp === 0 && white === 0) { s.minigame.result = "civils"; s.minigame.phase = "over"; }
  else if (imp > 0 && civ <= imp) { s.minigame.result = "imposteurs"; s.minigame.phase = "over"; }
}
/* Coupe la poire : score de chaque joueur ayant coupé (écart d'orientation +
   décalage vs le centre) ; le plus éloigné perd. Les absents sont ignorés. */
function pearResult(s) {
  const target = s.minigame.targetAngle;
  let loserId = null, worst = -1;
  s.players.forEach((p) => {
    const c = s.minigame.cuts[p.id];
    if (!c) return;
    let da = Math.abs(c.angle - target) % 180;
    if (da > 90) da = 180 - da;                // écart d'orientation 0..90
    const off = Math.abs(c.offset || 0);       // décalage vs le centre
    const score = da + off * 120;
    s.minigame.cuts[p.id] = { ...c, score: Math.round(score) };
    if (score > worst) { worst = score; loserId = p.id; }
  });
  s.minigame.loserId = loserId;
  s.minigame.phase = "result";
}
/* Vote secret : le (ou les ex æquo) plus voté(s) perd(ent). */
function voteResult(s) {
  const tally = {};
  Object.values(s.minigame.votes).forEach((id) => { tally[id] = (tally[id] || 0) + 1; });
  const max = Math.max(...Object.values(tally));
  s.minigame.loserIds = Object.keys(tally).filter((id) => tally[id] === max); // tous les ex æquo
  s.minigame.phase = "result";
}
/* Place la ville : distance de chaque marqueur posé ; le plus loin perd. */
function cityResult(s) {
  const city = placesOf(s.minigame.places)[s.minigame.cityIdx];
  let loserId = null, worst = -1;
  s.players.forEach((p) => {
    const m = s.minigame.marks[p.id];
    if (!m) return;
    const d = distanceKm(unproject(m), city);
    s.minigame.marks[p.id] = { ...m, km: d };
    if (d > worst) { worst = d; loserId = p.id; }
  });
  s.minigame.loserId = loserId;
  s.minigame.phase = "result";
}
/* C'est un 10 mais… : le lanceur boit la moyenne (arrondie) des écarts entre
   la carte cachée et les notes des autres joueurs, puis on révèle. */
function dixReveal(s) {
  const ecarts = Object.values(s.minigame.guesses || {})
    .filter((v) => typeof v === "number")
    .map((v) => Math.abs(v - s.minigame.value));
  s.minigame.launcherSips = ecarts.length
    ? Math.round(ecarts.reduce((a, b) => a + b, 0) / ecarts.length) : 0;
  s.minigame.phase = "reveal";
}
/* ---------------------- résultats des mini-jeux éphémères ---------------------- */
function newYearResult(s) {
  const ranking = newYearRanking(s.players, s.minigame.clicks);
  s.minigame.ranking = ranking;
  s.minigame.drinks = {};
  ranking.forEach((r) => { if (r.sips) s.minigame.drinks[r.id] = r.sips; });
  s.minigame.phase = "result";
}
function cupidResult(s) {
  s.minigame.couples = cupidCouples(s.players, s.minigame.votes);
  s.minigame.phase = "result";
}
function eggResult(s) {
  s.minigame.drinks = {};
  Object.entries(s.minigame.found).forEach(([id, n]) => {
    if (n < EGG_COUNT) s.minigame.drinks[id] = EGG_COUNT - n;
  });
  s.minigame.phase = "result";
}
/* Coup de soleil : ceux restés au soleil brûlent ; le dernier parti à l'ombre
   (sans brûler) devient le bronzé 😎 (lunettes jusqu'au prochain coup de soleil). */
function sunResult(s) {
  const mg = s.minigame;
  mg.drinks = {};
  let bronzeId = null, best = -1;
  s.players.forEach((p) => {
    const t = mg.shade[p.id];
    if (typeof t !== "number") { mg.drinks[p.id] = SUN_BURN_SIPS; return; }
    if (t > best) { best = t; bronzeId = p.id; }
  });
  mg.bronzeId = bronzeId;
  s.players.forEach((p) => { if (p.id === bronzeId) p.bronze = true; else delete p.bronze; });
  mg.phase = "result";
}
/* Secret Santa : chaque cadeau quitte la main du donneur et arrive (emballé)
   dans celle du receveur. On retire d'abord tous les cadeaux, puis on les
   distribue : une carte reçue ne peut pas être ré-offerte dans la foulée. */
function santaDistribute(s) {
  const mg = s.minigame;
  const moving = [];
  Object.entries(mg.gifts).forEach(([giver, cardId]) => {
    const gi = idx(s, giver);
    const ri = idx(s, mg.santa[giver]);
    if (gi < 0 || ri < 0) return;
    const card = s.players[gi].hand.find((c) => c.id === cardId);
    if (!card) return;
    s.players[gi].hand = s.players[gi].hand.filter((c) => c.id !== cardId);
    moving.push([ri, card]);
  });
  moving.forEach(([ri, card]) => {
    s.players[ri].hand.push(card);
    mg.received[s.players[ri].id] = card;
  });
  mg.phase = "open";
}
/* Gorgées déjà calculées par un mini-jeu (champ mg.drinks : { id: gorgées }). */
function countMgDrinks(s) {
  const d = s.minigame && s.minigame.drinks;
  if (!d || s.minigame.drinksCounted) return;
  Object.entries(d).forEach(([id, n]) => addDrink(s, id, n));
  s.minigame.drinksCounted = true;
}

/* Mini-jeux terminés avec un texte libre : on déduit qui boit quoi de l'état
   du mini-jeu (jamais du texte), quand c'est connu. */
function countFinishDrinks(s, move) {
  const mg = s.minigame;
  countMgDrinks(s);
  const launcherId = s.players[mg.launcherIdx] && s.players[mg.launcherIdx].id;
  if (mg.kind === "inapp_dix") addDrink(s, launcherId, mg.launcherSips || 0);
  if (mg.kind === "inapp_roulette" && mg.segment != null) {
    const seg = ROULETTE[mg.segment];
    if (seg.drink) addDrink(s, launcherId, seg.drink.sips, seg.drink.secs, seg.drink.shots);
    if (seg.giveDrink && move.targetId) addDrink(s, move.targetId, seg.giveDrink.sips, seg.giveDrink.secs, seg.giveDrink.shots);
  }
}
function handCard(player, cardId, type) {
  const c = player.hand.find((x) => x.id === cardId);
  if (!c || c.type !== type) throw err("Carte introuvable.");
  return c;
}
/* Valide un empilement de cartes action : au moins une, toutes identiques. */
function stackedActions(player, cardIds) {
  if (!cardIds || cardIds.length === 0) throw err("Aucune carte sélectionnée.");
  const cards = cardIds.map((id) => handCard(player, id, "action"));
  const first = cards[0];
  if (!cards.every((c) => c.sips === first.sips && c.unit === first.unit))
    throw err("Tu ne peux empiler que des cartes identiques.");
  return cards;
}
