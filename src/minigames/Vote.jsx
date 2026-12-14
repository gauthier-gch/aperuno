import React from "react";
import { MYID, fromMe } from "../me.js";
import { Ava, MgCta } from "../components/common.jsx";
import { PromptChooser } from "./PromptChooser.jsx";
import { t } from "../i18n.js";

function Question({ text }) {
  return (
    <div className="panel mb" style={{ width: "100%", textAlign: "center" }}>
      <b className="apr-serif" style={{ fontSize: 20 }}>{t(text)}</b>
    </div>
  );
}

export function VoteGame({ room, mg, isLauncher, launcher, act, busy, waiting }) {
  /* ---- intro : le lanceur choisit la question (suggestion ou la sienne) ---- */
  if (mg.phase === "intro") {
    return <PromptChooser mg={mg} isLauncher={isLauncher} act={act} busy={busy}
      waitLabel={t("{name} choisit la question…", { name: launcher.name })}
      chooseLabel={t("Choisis la question (suggestion ou la tienne) :")}
      placeholder={t("Écris ta propre question…")} startLabel={t("Lancer le vote 🗳️")} />;
  }

  if (mg.phase !== "result") {
    if (mg.votes && mg.votes[MYID]) {
      return (
        <div className="center-col">
          <Question text={mg.word} />
          <p className="muted">{t("✅ Vote enregistré. En attente des autres… ({done}/{total})", { done: Object.keys(mg.votes).length, total: room.players.length })}</p>
        </div>
      );
    }
    return (
      <div>
        <Question text={mg.word} />
        <p className="muted mb">{t("Vote en secret (tu peux voter pour toi) — le plus voté boit :")}</p>
        <div className="wrap">
          {fromMe(room.players).map((p) => (
            <button key={p.id} className="btn btn-ghost btn-sm auto" disabled={busy} onClick={() => act({ type: "mgVote", targetId: p.id })}>
              <Ava p={p} size={20} /> {p.name}{p.id === MYID ? " " + t("(moi)") : ""}
            </button>
          ))}
        </div>
      </div>
    );
  }
  const losers = (mg.loserIds || []).map((id) => room.players.find((p) => p.id === id)).filter(Boolean);
  const names = losers.map((p) => p.name).join(", ");
  const many = losers.length > 1;
  return (
    <div className="pop center">
      {mg.word && <Question text={mg.word} />}
      {mg.partial && <p className="dim mb">{t("Arrêt anticipé : seuls {done}/{total} joueurs ont voté.", { done: Object.keys(mg.votes).length, total: room.players.length })}</p>}
      <p className="b mb">{many ? t("🏆 Égalité ! {names} boivent !", { names }) : t("🏆 {names} boit !", { names })}</p>
      {isLauncher
        ? <MgCta><button className="btn btn-primary" disabled={busy} onClick={() => act({ type: "mgFinish", loserIds: mg.loserIds })}>{t("Terminer le tour")}</button></MgCta>
        : waiting}
    </div>
  );
}
