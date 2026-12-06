import React, { useState } from "react";
import { MYID } from "../me.js";
import { Ava, MgCta } from "../components/common.jsx";
import { NY_COUNT, NY_HIDE_BELOW, NY_GRACE } from "../game/seasonal.js";
import { useClock, useRetrySend } from "./hooks.js";
import { t, msg, getLang } from "../i18n.js";

/* Écart affiché : « 0,05 s trop tôt » / « 0,12 s trop tard ». */
function fmtDelta(d) {
  if (d == null) return t("pas appuyé");
  const raw = (Math.abs(d) / 1000).toFixed(2);
  const v = getLang() === "en" ? raw : raw.replace(".", ",");
  if (d === 0) return t("pile ! {s} s", { s: getLang() === "en" ? "0.00" : "0,00" });
  return d < 0 ? t("{s} s trop tôt", { s: v }) : t("{s} s trop tard", { s: v });
}

/* Le compte à rebours (New Year) : décompte synchronisé, chiffres cachés
   sous 5, chacun appuie sur « Bonne année ! » au moment du zéro. L'écart est
   mesuré sur l'horloge du téléphone de chacun (même horloge que l'affichage). */
export function NewYearGame({ room, mg, isLauncher, launcher, act, busy, waiting }) {
  const counting = mg.phase === "count";
  const now = useClock(50, counting);
  const [local, setLocal] = useState(null); // écart mesuré localement (ms)
  const stored = mg.clicks && typeof mg.clicks[MYID] === "number";

  // Mon appui doit arriver dans l'état (gros embouteillage au zéro → on réessaie).
  useRetrySend(counting && local != null && !stored, () => act({ type: "mgNyClick", delta: local }));
  // 5 s après le zéro : fin (le lanceur d'abord, les autres en secours).
  const over = counting && now >= mg.zeroAt + NY_GRACE;
  useRetrySend(over, () => act({ type: "mgNyEnd" }), isLauncher ? 300 : 2500);

  if (mg.phase === "intro") {
    return (
      <div className="center-col">
        <div style={{ fontSize: 56 }}>🎆🥂</div>
        <p className="muted">{t("Un décompte de {sec} va s'afficher chez tout le monde. À partir de 5, les chiffres disparaissent !").split("{sec}").map((part, i) => (i ? [<b key={i} className="w">{t("10 secondes")}</b>, part] : part))}</p>
        <p className="muted">{t("Appuie sur {btn} pile au zéro.").split("{btn}").map((part, i) => (i ? [<b key={i} className="w">{t("« Bonne année ! 🎉 »")}</b>, part] : part))}</p>
        {isLauncher
          ? <button className="btn btn-blue mt" disabled={busy} onClick={() => act({ type: "mgNyStart" })}>{t("Lancer le décompte 🎆")}</button>
          : <p className="muted mt">{t("En attente que {name} lance le décompte…", { name: launcher.name })}</p>}
      </div>
    );
  }

  if (mg.phase === "count") {
    const started = now >= mg.startsAt;
    const sec = Math.max(0, NY_COUNT - Math.floor((now - mg.startsAt) / 1000));
    const show = started && sec >= NY_HIDE_BELOW && now < mg.zeroAt;
    const clicked = stored || local != null;
    const n = Object.keys(mg.clicks || {}).length;
    return (
      <div className="center-col">
        <div className={"ny-count" + (show ? "" : " hidden")} key={show ? sec : "hidden"}>
          {!started ? t("Prêts ?") : show ? sec : "?"}
        </div>
        <p className="muted mb">{!started ? t("Ça commence…") : show ? t("Concentre-toi sur le rythme…") : t("Les chiffres ont disparu… compte dans ta tête !")}</p>
        {clicked
          ? <p className="muted">{t("🎉 C'est noté ! En attente des autres… ({a}/{b})", { a: n, b: room.players.length })}</p>
          : (
            <button className="btn ny-btn" disabled={!started}
              onClick={() => { const d = Date.now() - mg.zeroAt; setLocal(d); act({ type: "mgNyClick", delta: d }); }}>
              {t("Bonne année ! 🎉")}
            </button>
          )}
      </div>
    );
  }

  /* ---- résultats ---- */
  const byId = Object.fromEntries(room.players.map((p) => [p.id, p]));
  const rows = (mg.ranking || []).filter((r) => byId[r.id]);
  const best = rows[0] && rows[0].delta != null ? byId[rows[0].id] : null;
  return (
    <div className="center-col pop">
      <div style={{ fontSize: 52 }}>🎆🎉🥂</div>
      <p className="b mb" style={{ fontSize: 20 }}>{t("Bonne année !")}</p>
      <div className="pb-table" style={{ width: "100%" }}>
        {rows.map((r, i) => {
          const p = byId[r.id];
          return (
            <div className="pb-row space" key={r.id}>
              <span className="row" style={{ alignItems: "center", gap: 8 }}>
                <b style={{ margin: 0 }}>{r.delta == null ? "❌" : i === 0 ? "🏆" : `${i + 1}.`}</b>
                <Ava p={p} size={24} /> <b style={{ margin: 0 }}>{p.name}</b>
              </span>
              <span className="muted" style={{ textAlign: "right" }}>
                {fmtDelta(r.delta)}{r.sips ? <><br /><b className="w">{t("boit {n} 🍻", { n: r.sips })}</b></> : null}
              </span>
            </div>
          );
        })}
      </div>
      {isLauncher
        ? <MgCta><button className="btn btn-primary" disabled={busy} onClick={() => act({
            type: "mgFinish",
            text: best ? msg("Compte à rebours 🎆 : {name} est le plus précis ! Les retardataires boivent 🍻", { name: best.name }) : msg("Compte à rebours 🎆 : personne n'a appuyé, tout le monde boit 🍻"),
          })}>{t("Terminer le tour")}</button></MgCta>
        : waiting}
    </div>
  );
}
