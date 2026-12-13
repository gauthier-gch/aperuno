import React, { useEffect, useState } from "react";
import { MYID } from "../me.js";
import { Ava, DesignateLoser } from "./common.jsx";
import { SuggestModal } from "./Home.jsx";
import { t, tn } from "../i18n.js";

/* Récap de la manche : gorgées, shots et culs secs bus par joueur (non loggé),
   du plus assoiffé au plus sobre. Équivalences pour le classement :
   1 cul sec = 15 gorgées, 1 shot = 5 gorgées. */
const SEC_SIPS = 15, SHOT_SIPS = 5;
function DrinksBoard({ room }) {
  const drinks = room.drinks || {};
  const rows = room.players
    .map((p) => {
      const d = { sips: 0, secs: 0, shots: 0, ...drinks[p.id] };
      return { p, ...d, score: d.sips + d.secs * SEC_SIPS + d.shots * SHOT_SIPS };
    })
    .sort((a, b) => b.score - a.score);
  return (
    <div className="panel mb" style={{ width: "100%", maxWidth: 340 }}>
      <p className="b mb" style={{ textAlign: "center" }}>{t("🍻 Qui a le plus bu ?*")}</p>
      <div className="pb-table" style={{ marginBottom: 8 }}>
        {rows.map(({ p, sips, secs, shots, score }, i) => (
          <div className="pb-row space" key={p.id}>
            <b style={{ margin: 0 }}>{i === 0 && score ? "🥇 " : `${i + 1}. `}{p.name}</b>
            <span className="muted" style={{ textAlign: "right" }}>
              {tn(sips, "{n} gorgée", "{n} gorgées")} · {tn(shots, "{n} shot", "{n} shots")} · {tn(secs, "{n} cul sec", "{n} culs secs")}
            </span>
          </div>
        ))}
      </div>
      <p className="dim" style={{ fontSize: 12, textAlign: "center" }}>
        {t("Classement : 1 cul sec = {a} gorgées, 1 shot = {b} gorgées.", { a: SEC_SIPS, b: SHOT_SIPS })}<br />
        {t("* Certains mini-jeux se terminent hors app : ils ne permettent donc pas d'attribuer les gorgées aux joueurs qui les ont bues.")}
      </p>
    </div>
  );
}

export function Win({ room, onReplay, leave, act, busy }) {
  const w = room.players.find((p) => p.id === room.winnerId) || room.players[0];
  const isHost = room.hostId === MYID;
  const isWinner = room.winnerId === MYID;
  const winnerIdx = room.players.findIndex((p) => p.id === room.winnerId);
  const secTarget = room.secTarget ? room.players.find((p) => p.id === room.secTarget) : null;

  /* Une fois le cul sec distribué : fenêtre « Ton avis m'intéresse ! »
     (fermable), une seule fois par session pour ne pas lasser. */
  const [askFeedback, setAskFeedback] = useState(false);
  useEffect(() => {
    if (!secTarget) return;
    try { if (sessionStorage.getItem("aperuno_feedback_asked")) return; } catch (e) {}
    const tm = setTimeout(() => {
      try { sessionStorage.setItem("aperuno_feedback_asked", "1"); } catch (e) {}
      setAskFeedback(true);
    }, 1500);
    return () => clearTimeout(tm);
  }, [!!secTarget]);

  return (
    <div className="fade center-col" style={{ minHeight: "80dvh" }}>
      <div style={{ fontSize: 60 }}>🏆</div>
      <Ava p={w} size={92} />
      <h2 className="h-title mt">{t("{name} gagne !", { name: w.name })}</h2>
      <p className="muted mb">{t("Plus aucune carte en main. Santé 🥂")}</p>

      {/* Le gagnant distribue un cul sec au joueur de son choix. */}
      {secTarget ? (
        <div className="panel mb" style={{ maxWidth: 320, textAlign: "center" }}>
          <p className="muted">{t("🥃 {name} offre un cul sec à {target} !", { name: w.name, target: secTarget.name })}</p>
        </div>
      ) : isWinner ? (
        <div className="panel mb" style={{ maxWidth: 320 }}>
          <DesignateLoser
            players={room.players}
            exclude={MYID}
            onPick={(id) => act && act({ type: "winnerSec", targetId: id })}
            label={t("🥃 Tu as gagné ! À qui offres-tu un cul sec ?")}
          />
        </div>
      ) : (
        <p className="muted mb">{t("🥃 {name} choisit à qui offrir un cul sec…", { name: w.name })}</p>
      )}

      <DrinksBoard room={room} />

      {isHost
        ? <button className="btn btn-primary" style={{ maxWidth: 260 }} disabled={busy} onClick={() => onReplay(Math.max(0, winnerIdx))}>{t("Nouvelle manche")}</button>
        : <p className="muted">{t("En attente de l'hôte pour rejouer…")}</p>}
      <button className="btn btn-ghost mt" style={{ maxWidth: 260 }} onClick={leave}>{t("Quitter")}</button>
      {askFeedback && <SuggestModal onClose={() => setAskFeedback(false)} />}
    </div>
  );
}
