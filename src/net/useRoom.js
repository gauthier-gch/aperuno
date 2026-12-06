/* =========================================================================
   Accès Firestore : abonnement temps réel au salon + actions (transactions).
   Toute mutation passe par une transaction → l'état reste cohérent même si
   deux téléphones jouent « en même temps ».
   ========================================================================= */

import { useEffect, useRef, useState } from "react";
import {
  doc, onSnapshot, runTransaction, setDoc, getDoc,
  collection, setDoc as setDocRaw, Timestamp,
} from "firebase/firestore";
import { db, myUid, hasAccount, ensureAuth, withTokenRetry, refreshTokens } from "../firebase.js";
import { newLobby, dealNewGame, applyMove, joinInProgress, trackStats, ident } from "../game/engine.js";
import { genCode } from "../game/deck.js";
import { err } from "../i18n.js";

function roomRef(code) { return doc(db, "rooms", code); }

/* Durée de vie d'un salon après la dernière activité. Le champ `expireAt`
   (Timestamp) est rafraîchi à chaque écriture ; une règle TTL Firestore sur
   ce champ supprime automatiquement les salons inactifs (données + coûts). */
const ROOM_TTL_MS = 12 * 60 * 60 * 1000; // 12 h
function ttl() { return Timestamp.fromMillis(Date.now() + ROOM_TTL_MS); }
/* Estampille l'état avant écriture : rafraîchit l'expiration et garantit que
   l'écrivain figure dans `members` (exigé par les règles). */
function stamp(s) {
  const uid = myUid();
  if (uid) s.members = { ...(s.members || {}), [uid]: true };
  s.expireAt = ttl();
  s.rev = (s.rev || 0) + 1; // compteur de version : sert à resynchroniser l'affichage optimiste
  return s;
}

/* Abonnement live à un salon. Renvoie { room, error }.
   L'écoute se répare toute seule : sur mobile, la veille coupe la connexion et
   fait expirer les jetons Auth / App Check ; Firestore arrête alors
   définitivement l'écoute (erreur) ou la laisse muette. On se réabonne donc
   après une erreur (jetons rafraîchis, délai croissant) et à chaque retour en
   avant-plan / retour du réseau. Un état plus ancien (`rev` inférieur) que
   celui affiché est ignoré : une réponse en retard n'écrase jamais un état
   plus récent. */
export function useRoom(code) {
  const [room, setRoom] = useState(null);
  const [error, setError] = useState(null);
  useEffect(() => {
    if (!code) { setRoom(null); return; }
    const ref = roomRef(code);
    let unsub = null;
    let retryTimer = null;
    let failures = 0;
    let alive = true;
    let lastRev = -1;

    const accept = (snap) => {
      if (!alive) return;
      if (!snap.exists()) { lastRev = -1; setRoom(false); return; }
      const data = snap.data();
      const rev = data.rev || 0;
      if (rev < lastRev) return; // état périmé (réponse arrivée en retard)
      lastRev = rev;
      failures = 0;
      setError(null);
      setRoom(data);
    };

    const subscribe = () => {
      clearTimeout(retryTimer);
      if (unsub) unsub();
      unsub = onSnapshot(ref, accept, (e) => {
        // Écoute morte : on rafraîchit les jetons puis on se réabonne
        // (1 s, 2 s, 4 s… plafonné à 15 s).
        unsub = null;
        setError(e.message);
        const delay = Math.min(15000, 1000 * 2 ** failures);
        failures += 1;
        retryTimer = setTimeout(() => {
          refreshTokens().finally(() => { if (alive) subscribe(); });
        }, delay);
      });
    };
    subscribe();

    // Retour en avant-plan / réseau retrouvé : on repart sur une écoute neuve.
    const onWake = () => {
      if (document.visibilityState === "visible") { failures = 0; subscribe(); }
    };
    document.addEventListener("visibilitychange", onWake);
    window.addEventListener("online", onWake);
    return () => {
      alive = false;
      clearTimeout(retryTimer);
      if (unsub) unsub();
      document.removeEventListener("visibilitychange", onWake);
      window.removeEventListener("online", onWake);
    };
  }, [code]);
  return { room, error };
}

/* Présence légère : chaque joueur écrit son lastSeen dans une sous-collection
   (pas dans le doc principal → évite les conflits d'écriture à 10 joueurs). */
export function usePresence(code, myId, active) {
  const [online, setOnline] = useState({});
  useEffect(() => {
    if (!code || !active) return;
    const presRef = doc(db, "rooms", code, "presence", myId);
    const beat = () => setDocRaw(presRef, { at: Date.now(), expireAt: ttl() }, { merge: true }).catch(() => {});
    beat();
    const iv = setInterval(beat, 20000);
    const col = collection(db, "rooms", code, "presence");
    const unsub = onSnapshot(col, (snap) => {
      const now = Date.now();
      const map = {};
      snap.forEach((d) => { map[d.id] = now - (d.data().at || 0) < 50000; });
      setOnline(map);
    }, () => {});
    return () => { clearInterval(iv); unsub(); };
  }, [code, myId, active]);
  return online;
}

export async function createRoom(mode, host, premium) {
  await ensureAuth();
  return withTokenRetry(() => createRoomOnce(mode, host, premium));
}
async function createRoomOnce(mode, host, premium) {
  for (let attempt = 0; attempt < 6; attempt++) {
    const code = genCode();
    const ref = roomRef(code);
    const exists = (await getDoc(ref)).exists();
    if (!exists) {
      await setDoc(ref, stamp(newLobby(code, mode, { ...host, uid: myUid(), account: hasAccount() }, premium)));
      return code;
    }
  }
  throw err("Impossible de générer un code, réessaie.");
}

export async function joinRoom(code, player) {
  await ensureAuth();
  await withTokenRetry(() => joinRoomOnce(code, player));
}
async function joinRoomOnce(code, p) {
  const player = ident({ ...p, uid: myUid(), account: hasAccount() });
  await runTransaction(db, async (tx) => {
    const ref = roomRef(code);
    const snap = await tx.get(ref);
    if (!snap.exists()) throw err("Salon introuvable.");
    const s = snap.data();
    if (s.status === "finished") throw err("La partie est terminée.");
    const existing = s.players.find((p) => p.id === player.id);
    if (existing) {
      // déjà dans le salon (reconnexion) : on met juste à jour le profil.
      existing.name = player.name; existing.photo = player.photo || existing.photo;
      existing.uid = player.uid; existing.account = player.account;
      tx.set(ref, stamp(s));
      return;
    }
    if (s.players.length >= 15) throw err("Salon plein (15 joueurs max).");
    if (s.status === "lobby") {
      s.players.push({ ...player, hand: [] });
      tx.set(ref, stamp(s));
    } else {
      // partie en cours : on distribue 7 cartes au nouveau venu.
      tx.set(ref, stamp(joinInProgress(s, player)));
    }
  });
}

export async function startGame(code, starterIdx) {
  await mutate(code, (s) => dealNewGame(s, starterIdx), "start");
}
export async function doMove(code, move, myId) {
  await mutate(code, (s) => applyMove(s, move, myId), move.type);
}

/* Toute mutation de jeu passe ici : on y met aussi à jour les stats de
   partie (pioches, joueurs, gagnant, activité) dans la même transaction. */
async function mutate(code, fn, moveType) {
  const ref = roomRef(code);
  await runTransaction(db, async (tx) => {
    const snap = await tx.get(ref);
    if (!snap.exists()) throw err("Salon introuvable.");
    const prev = snap.data();
    tx.set(ref, stamp(trackStats(prev, fn(prev), moveType)));
  });
}
