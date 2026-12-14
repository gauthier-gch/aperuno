import { clientId } from "./firebase.js";

/* Identifiant stable de cet appareil/joueur, calculé une seule fois. */
export const MYID = clientId();

/* Ordre de table vu depuis ce téléphone : moi d'abord, puis le joueur
   qui joue après moi, … et le joueur qui joue juste avant moi en dernier.
   (Si je ne suis pas dans la liste, l'ordre de table est conservé.) */
export function fromMe(players, myId = MYID) {
  const list = players || [];
  const i = list.findIndex((p) => p.id === myId);
  return i <= 0 ? list.slice() : [...list.slice(i), ...list.slice(0, i)];
}
/* Les autres joueurs, du suivant (en premier) au précédent (en dernier). */
export function othersFromMe(players, myId = MYID) {
  return fromMe(players, myId).filter((p) => p.id !== myId);
}
