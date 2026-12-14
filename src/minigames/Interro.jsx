import React, { useState } from "react";
import { MYID, fromMe } from "../me.js";
import { Ava, MgCta } from "../components/common.jsx";
import { t, tr } from "../i18n.js";

function Question({ text }) {
  return (
    <div className="panel mb interro-q" style={{ width: "100%", textAlign: "center" }}>
      <span className="dim">{t("📝 Interro surprise")}</span>
      <b className="apr-serif" style={{ fontSize: 20, display: "block", marginTop: 4 }}>{text}</b>
    </div>
  );
}

/* Interro surprise (rentrée) : le lanceur choisit une question sur lui parmi
   3, les autres répondent, les réponses arrivent sur son téléphone ; il
   désigne ensuite le gagnant (distribue 3) et le perdant (boit 3). */
export function InterroGame({ room, mg, isLauncher, launcher, act, busy }) {
  const [text, setText] = useState("");
  const [winner, setWinner] = useState(null);
  const others = fromMe(room.players).filter((p) => p.id !== launcher.id);
  const answers = mg.answers || {};
  const nAns = Object.keys(answers).length;
  /* Question choisie : message traduisible (questionMsg). Salon plus ancien :
     `question` contient déjà le prénom, on retrouve son modèle (avec {n})
     parmi les options pour l'afficher traduite. */
  const qTpl = (mg.options || []).find((o) => o.replace(/\{n\}/g, launcher.name) === mg.question);
  const question = mg.questionMsg ? tr(mg.questionMsg) : t(qTpl || mg.question, { n: launcher.name });

  /* ---- choix de la question (lanceur) ---- */
  if (mg.phase === "choose") {
    if (!isLauncher) return <div className="center-col"><div style={{ fontSize: 50 }}>📝</div><p className="muted">{t("{name} choisit une question sur sa personne… Révisez bien !", { name: launcher.name })}</p></div>;
    return (
      <div className="col-gap">
        <p className="muted">{t("Choisis la question de l'interro")} <span className="dim">{t("(sur toi !)")}</span> :</p>
        {(mg.options || []).map((q, i) => (
          <button key={i} className="btn btn-ghost interro-opt" disabled={busy} onClick={() => act({ type: "mgInterroPick", idx: i })}>
            {t(q, { n: launcher.name })}
          </button>
        ))}
      </div>
    );
  }

  /* ---- réponses ---- */
  if (mg.phase === "answer") {
    if (isLauncher) {
      return (
        <div className="center-col">
          <Question text={question} />
          <p className="muted mb">{t("Les copies arrivent ({done}/{total}) :", { done: nAns, total: others.length })}</p>
          <AnswerList room={room} answers={answers} />
          <MgCta><button className="btn btn-primary mt" disabled={busy || !nAns} onClick={() => act({ type: "mgInterroClose" })}>{t("Ramasser les copies ✋")}</button></MgCta>
        </div>
      );
    }
    if (answers[MYID]) {
      return (
        <div className="center-col">
          <Question text={question} />
          <p className="muted">{t("✅ Copie rendue : « {answer} »", { answer: answers[MYID] })}</p>
          <p className="muted">{t("En attente des autres… ({done}/{total})", { done: nAns, total: others.length })}</p>
        </div>
      );
    }
    return (
      <div className="center-col">
        <Question text={question} />
        <input className="input mb" maxLength={120} value={text} placeholder={t("Ta réponse…")} autoFocus
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter" && text.trim()) act({ type: "mgInterroAnswer", text }); }} />
        <button className="btn btn-blue" disabled={busy || !text.trim()} onClick={() => act({ type: "mgInterroAnswer", text })}>{t("Rendre ma copie ✍️")}</button>
      </div>
    );
  }

  /* ---- correction (lanceur) ---- */
  if (!isLauncher) {
    return (
      <div className="center-col">
        <Question text={question} />
        <p className="muted">{t("🧐 {name} corrige les copies…", { name: launcher.name })}</p>
      </div>
    );
  }
  const answered = others.filter((p) => answers[p.id]);
  const pool = answered.length ? answered : others;
  const losers = pool.filter((p) => p.id !== winner);
  const send = (loserId) => act({ type: "mgInterroVerdict", winnerId: winner || null, loserId: loserId || null });
  return (
    <div className="center-col">
      <Question text={question} />
      <AnswerList room={room} answers={answers} />
      {winner == null ? (
        <>
          <p className="muted mt mb">{t("🏆 Qui a la meilleure réponse ?")} <span className="dim">{t("(distribue 3 gorgées)")}</span></p>
          <div className="wrap" style={{ justifyContent: "center" }}>
            {pool.map((p) => (
              <button key={p.id} className="btn btn-gold btn-sm auto" disabled={busy} onClick={() => setWinner(p.id)}>
                <Ava p={p} size={20} /> {p.name}
              </button>
            ))}
          </div>
        </>
      ) : (
        <>
          <p className="muted mt mb">{t("📝 Et la pire réponse ?")} <span className="dim">{t("(boit 3 gorgées)")}</span></p>
          <div className="wrap" style={{ justifyContent: "center" }}>
            {losers.map((p) => (
              <button key={p.id} className="btn btn-gold btn-sm auto" disabled={busy} onClick={() => send(p.id)}>
                <Ava p={p} size={20} /> {p.name}
              </button>
            ))}
          </div>
          {!losers.length && <button className="btn btn-primary mt" disabled={busy} onClick={() => send(null)}>{t("Valider 🏆")}</button>}
          <button className="btn btn-ghost btn-sm mt" onClick={() => setWinner(null)}>{t("← Changer le gagnant")}</button>
        </>
      )}
    </div>
  );
}

function AnswerList({ room, answers }) {
  const rows = room.players.filter((p) => answers[p.id]);
  if (!rows.length) return <p className="dim">{t("Aucune copie pour l'instant…")}</p>;
  return (
    <div className="pb-table" style={{ width: "100%", marginBottom: 4 }}>
      {rows.map((p) => (
        <div className="pb-row" key={p.id} style={{ textAlign: "left" }}>
          <span className="row" style={{ alignItems: "center", gap: 8 }}><Ava p={p} size={20} /> <b style={{ margin: 0 }}>{p.name}</b></span>
          <span className="w" style={{ display: "block", marginTop: 4 }}>{answers[p.id]}</span>
        </div>
      ))}
    </div>
  );
}
