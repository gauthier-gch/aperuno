import React from "react";
import { MYID } from "../me.js";
import { Ava, MgCta } from "../components/common.jsx";
import { t, msg } from "../i18n.js";
import { B, withBold } from "./hooks.js";

/* Cupidon (Love Season) : chacun choisit secrètement un autre joueur ; les
   choix réciproques forment des couples, qui distribuent 3 gorgées chacun. */
export function CupidonGame({ room, mg, isLauncher, act, busy, waiting }) {
  const byId = Object.fromEntries(room.players.map((p) => [p.id, p]));

  if (mg.phase !== "result") {
    const n = Object.keys(mg.votes || {}).length;
    if (mg.votes && mg.votes[MYID]) {
      const target = byId[mg.votes[MYID]];
      return (
        <div className="center-col">
          <div style={{ fontSize: 50 }}>💘</div>
          <p className="muted">{withBold(t("Ta flèche est partie vers {name} 🏹", { name: B("name") }), { name: target ? target.name : "…" })}</p>
          <p className="muted">{t("En attente des autres… ({done}/{total})", { done: n, total: room.players.length })}</p>
        </div>
      );
    }
    return (
      <div className="center-col">
        <div style={{ fontSize: 50 }}>🏹💘</div>
        <p className="muted mb">{withBold(t("Choisis {secret} la personne de ton choix :", { secret: B("secret") }), { secret: t("en secret") })}</p>
        <div className="wrap" style={{ justifyContent: "center" }}>
          {room.players.filter((p) => p.id !== MYID).map((p) => (
            <button key={p.id} className="btn btn-ghost btn-sm auto cupid-btn" disabled={busy}
              onClick={() => act({ type: "mgCupidVote", targetId: p.id })}>
              <Ava p={p} size={22} /> {p.name}
            </button>
          ))}
        </div>
        <p className="dim mt">{t("{done}/{total} ont déjà choisi", { done: n, total: room.players.length })}</p>
      </div>
    );
  }

  const couples = (mg.couples || []).map((c) => [c.a, c.b]).filter(([a, b]) => byId[a] && byId[b]);
  const names = couples.map(([a, b]) => `${byId[a].name} & ${byId[b].name}`).join(", ");
  return (
    <div className="center-col pop">
      {mg.partial && <p className="dim mb">{t("Arrêt anticipé : seuls {done}/{total} joueurs ont choisi.", { done: Object.keys(mg.votes).length, total: room.players.length })}</p>}
      {couples.length ? (
        <>
          <p className="b mb" style={{ fontSize: 18 }}>{couples.length > 1 ? t("💞 Les couples de la soirée") : t("💞 Le couple de la soirée")}</p>
          <div className="col-gap" style={{ width: "100%" }}>
            {couples.map(([a, b]) => (
              <div className="panel cupid-couple" key={a + b}>
                <Ava p={byId[a]} size={44} />
                <span className="cupid-heart">💘</span>
                <Ava p={byId[b]} size={44} />
                <div className="muted" style={{ flexBasis: "100%", textAlign: "center" }}>
                  {withBold(t("{a} & {b} distribuent {sips} chacun", { a: B("a"), b: B("b"), sips: B("sips") }), { a: byId[a].name, b: byId[b].name, sips: t("3 gorgées") })}
                </div>
              </div>
            ))}
          </div>
        </>
      ) : (
        <>
          <div style={{ fontSize: 50 }}>💔</div>
          <p className="b">{t("Aucun coup de foudre réciproque…")}</p>
          <p className="muted mb">{t("Cupidon a raté toutes ses flèches cette fois !")}</p>
        </>
      )}
      {isLauncher
        ? <MgCta><button className="btn btn-primary mt" disabled={busy} onClick={() => act({
            type: "mgFinish",
            text: couples.length ? msg("Cupidon 💘 : {names} distribuent 3 gorgées chacun 🍻", { names }) : msg("Cupidon 💔 : aucun couple cette fois !"),
            long: couples.length > 0,
          })}>{t("Terminer le tour")}</button></MgCta>
        : waiting}
    </div>
  );
}
