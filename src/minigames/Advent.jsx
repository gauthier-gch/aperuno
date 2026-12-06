import React, { useState } from "react";
import { MgCta } from "../components/common.jsx";
import { MYID } from "../me.js";
import { t, tr, msg } from "../i18n.js";
import { ADVENT_LAYOUT, adventChallenge, adventText } from "../game/seasonal.js";

/* Calendrier de l'avent (décembre) : une maison de Noël à 24 cases. Chaque
   joueur ouvre une case ; derrière la porte, un défi. Le calendrier (room.advent)
   est tiré une fois par partie et identique pour tous ; les cases déjà ouvertes
   par un joueur restent ouvertes pour lui jusqu'à la fin de la partie. */
export function AdventGame({ room, mg, isLauncher, act, busy, waiting }) {
  const [info, setInfo] = useState(false);
  const adv = room.advent || { cells: [], opened: {} };
  const picks = mg.picks || {};
  const myPick = picks[MYID];
  const myOpened = (adv.opened || {})[MYID] || [];
  const challengeAt = (n) => adventChallenge(adv.cells[n - 1]);
  const full = !myPick && myOpened.length >= ADVENT_LAYOUT.length;

  const mine = myPick ? challengeAt(myPick) : null;
  const nDone = Object.keys(picks).length;
  const others = room.players.filter((p) => p.id !== MYID && picks[p.id]);

  /* ---- récap de fin de tour : qui fait quoi ---- */
  if (mg.phase === "recap") {
    return (
      <div className="center-col">
        <div style={{ fontSize: 44 }}>🎄</div>
        <p className="muted mb">{t("Récap du calendrier : à chacun son défi !")}</p>
        <div className="pb-table" style={{ width: "100%" }}>
          {room.players.map((p) => {
            const n = picks[p.id];
            const c = n ? challengeAt(n) : null;
            return (
              <div className={"pb-row adv-recap-row" + (p.id === MYID ? " me" : "")} key={p.id}>
                <b>{p.name} {n && <span className="dim">{t("· case {n}", { n })}</span>}</b>
                <span className="muted">{c ? <>{c.ic} {tr(adventText(c, room.mode))}</> : t("n'a pas ouvert de case")}</span>
              </div>
            );
          })}
        </div>
        {isLauncher
          ? <MgCta><button className="btn btn-primary" disabled={busy} onClick={() => act({
              type: "mgFinish", text: msg("Calendrier de l'avent 🎄 : à demain pour la prochaine case ! 🎁"), long: false,
            })}>{t("Terminer le tour")}</button></MgCta>
          : waiting}
      </div>
    );
  }

  return (
    <div className="center-col">
      {/* Une fois la case ouverte, le défi passe au-dessus de la maison
          (sinon il serait caché sous le bouton « Terminer » collant). */}
      {full ? (
        <p className="muted">{t("Ton calendrier est terminé : toutes les cases sont ouvertes 🎉")}</p>
      ) : !myPick ? (
        <p className="b">{t("Choisis une case et ouvre-la ! 🎁")}</p>
      ) : mine && (
        <div className="adv-reveal">
          <span className="ic">{mine.ic}</span>
          <p className="dim">{t("Case {n}", { n: myPick })}</p>
          <b>{tr(adventText(mine, room.mode))}</b>
          {mine.info && (
            <>
              <button className="adv-info" aria-label={t("Explication")} onClick={() => setInfo((x) => !x)}>i</button>
              {info && <p className="muted adv-info-txt">{t(mine.info)}</p>}
            </>
          )}
        </div>
      )}

      <AdventHouse
        opened={myOpened} current={myPick} challengeAt={challengeAt}
        disabled={busy || !!myPick || full}
        onOpen={(n) => act({ type: "mgAdventOpen", cell: n })} />

      {others.length > 0 && (
        <div className="adv-others mt">
          {others.map((p) => {
            const c = challengeAt(picks[p.id]);
            return (
              <p key={p.id} className="muted">
                <b className="w">{p.name}</b> · {t("case {n}", { n: picks[p.id] })} : {c ? <>{c.ic} {tr(adventText(c, room.mode))}</> : "…"}
              </p>
            );
          })}
        </div>
      )}

      {isLauncher
        ? <MgCta><button className="btn btn-primary mt" disabled={busy} onClick={() => act({ type: "mgAdventRecap" })}>
            {t("Voir le récap")} <span className="dim">{t("({done}/{total} ouvertes)", { done: nDone, total: room.players.length })}</span></button></MgCta>
        : waiting}
    </div>
  );
}

/* La maison : toit enneigé, guirlande, 24 portes numérotées (ordre mélangé). */
function AdventHouse({ opened, current, challengeAt, disabled, onOpen }) {
  return (
    <div className="adv-house">
      <div className="adv-chimney"><span className="adv-smoke" /></div>
      <div className="adv-roof"><span className="adv-star">⭐</span></div>
      <div className="adv-lights">
        {Array.from({ length: 11 }, (_, i) => <span key={i} style={{ animationDelay: `${(i % 4) * 0.35}s` }} />)}
      </div>
      <div className="adv-wall">
        {ADVENT_LAYOUT.map((n) => {
          const isOpen = opened.includes(n) || current === n;
          const c = isOpen ? challengeAt(n) : null;
          return (
            <button key={n} type="button"
              className={"adv-cell" + (isOpen ? " open" : "") + (current === n ? " now" : "") + (n % 3 === 0 ? " alt" : "")}
              disabled={disabled || isOpen} aria-label={t("Case {n}", { n })}
              onClick={() => onOpen(n)}>
              <span className="adv-back">{c ? c.ic : ""}</span>
              <span className="adv-door"><span>{n}</span></span>
            </button>
          );
        })}
      </div>
      <div className="adv-ground" />
    </div>
  );
}
