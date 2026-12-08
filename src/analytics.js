/* =========================================================================
   Suivi d'usage optionnel : ajoute une ligne dans un Google Sheet au
   LANCEMENT d'une partie, via un web app Google Apps Script (aucun backend
   à héberger). RGPD : on n'envoie QUE les pseudos, jamais les photos.
   Les uid Firebase sont loggés en FIN de partie (onglet « Parties », lus
   dans `stats` par apps-script/Code.gs) pour inclure les arrivés en cours.
   No-op tant que SHEET_WEBHOOK_URL n'est pas renseignée → aucun envoi.
   Voir le README (« 📊 Suivi des salons ») pour le script + le déploiement.
   ========================================================================= */

// Colle ici l'URL « /exec » du déploiement du web app Apps Script.
const SHEET_WEBHOOK_URL = "https://script.google.com/macros/s/AKfycbyjGAr1lUkLx6B4o9wWTUplOAkg0rZ-yWs5veyIIrt8jCQO_W2znEhqkQj9eBsrrWN4bQ/exec";

/* Appelé côté HÔTE au lancement de la partie. `room` contient déjà tout le
   monde (les joueurs ont rejoint le lobby avant le lancement). */
export function logGameStart(room) {
  if (!SHEET_WEBHOOK_URL || !room || !room.players) return;
  try {
    const payload = {
      event: "start",
      code: room.code,
      id: `${room.code}-${room.createdAt}`,  // même ID que l'onglet « Parties »
      at: new Date().toISOString(),          // date + heure (ISO 8601)
      mode: room.mode,                        // chill / bar / harr / premium
      playerCount: room.players.length,       // nombre de joueurs
      players: room.players.map((p) => p.name), // pseudos uniquement — PAS de photo (RGPD)
      accounts: room.players.filter((p) => p.account).length, // joueurs connectés à un compte
    };
    // Envoi « fire and forget » : on ne lit pas la réponse (mode no-cors avec
    // un Content-Type simple, ce qu'Apps Script accepte sans pré-vol CORS).
    fetch(SHEET_WEBHOOK_URL, {
      method: "POST",
      mode: "no-cors",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(payload),
      keepalive: true,
    }).catch(() => {});
  } catch (e) { /* le suivi ne doit jamais casser le jeu */ }
}

/* Formulaire « Suggérer une amélioration » : envoyé au même web app Apps
   Script, qui ajoute une ligne dans l'onglet « Suggestions » et envoie un
   mail à aperuno.app@gmail.com. En no-cors la réponse est opaque : on sait
   seulement que la requête est partie (une erreur réseau rejette la promesse). */
export async function sendSuggestion({ message, name, contact, website }) {
  if (!SHEET_WEBHOOK_URL) throw new Error("no webhook");
  await fetch(SHEET_WEBHOOK_URL, {
    method: "POST",
    mode: "no-cors",
    headers: { "Content-Type": "text/plain;charset=utf-8" },
    body: JSON.stringify({
      event: "suggestion",
      at: new Date().toISOString(),
      message, name, contact,
      website,                               // pot de miel anti-robots (doit rester vide)
      page: location.href,
      ua: navigator.userAgent,
    }),
  });
}
