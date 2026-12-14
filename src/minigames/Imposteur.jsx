import React, { useState } from "react";
import { MYID, fromMe } from "../me.js";
import { roleLabel, IMPOSTER_MIN } from "../game/engine.js";
import { DesignateLoser, Ava, MgCta } from "../components/common.jsx";
import { t, tn, msg } from "../i18n.js";

/* Rôle affiché (« Undercover » / « Mister White » ne se traduisent pas). */
const roleName = (role) => (role === "imposteur" || role === "white" ? roleLabel(role) : t("Civil"));

export function ImposteurGame({ room, mg, isLauncher, launcher, act, busy, waiting }) {
  const [guess, setGuess] = useState("");
  const [shown, setShown] = useState(false); // mot révélé (local) ?
  const [picked, setPicked] = useState(() => room.players.map((p) => p.id)); // joueurs présents
  const myRole = mg.roles ? mg.roles[MYID] : null;
  const myWord = myRole === "imposteur" ? mg.imposterWord : myRole === "white" ? null : mg.civilWord;
  // Seuls les joueurs présents (avec un rôle) participent.
  const players = room.players.filter((p) => mg.roles && mg.roles[p.id]);
  const active = players.filter((p) => !(mg.eliminated || []).includes(p.id));

  /* pas assez de joueurs */
  if (mg.cantPlay) {
    return (
      <div className="center-col">
        <p className="muted mb">{t("Il faut au moins {n} joueurs pour Undercover.", { n: IMPOSTER_MIN })}</p>
        {isLauncher
          ? <MgCta><button className="btn btn-primary" disabled={busy} onClick={() => act({ type: "mgFinish", text: msg("Undercover annulé (pas assez de joueurs)"), long: false })}>{t("Terminer")}</button></MgCta>
          : waiting}
      </div>
    );
  }

  /* Le lanceur coche les joueurs présents avant le tirage des rôles. */
  if (mg.phase === "select") {
    if (!isLauncher) return <div className="center-col"><p className="muted">{t("{name} sélectionne les joueurs présents…", { name: launcher.name })}</p></div>;
    const toggle = (id) => setPicked((l) => l.includes(id) ? l.filter((x) => x !== id) : [...l, id]);
    const ids = picked.filter((id) => room.players.some((p) => p.id === id));
    return (
      <div className="center-col">
        <p className="b mb">{t("Qui joue ? Décoche les absents :")}</p>
        <div className="col-gap mb" style={{ width: "100%" }}>
          {fromMe(room.players).map((p) => {
            const on = picked.includes(p.id);
            return (
              <button key={p.id} className={"btn btn-sm " + (on ? "btn-gold" : "btn-ghost")} style={{ justifyContent: "flex-start", ...(on ? {} : { opacity: 0.55 }) }} onClick={() => toggle(p.id)}>
                {on ? "✅" : "⬜"} <Ava p={p} size={22} /> {p.name}
              </button>
            );
          })}
        </div>
        {ids.length < IMPOSTER_MIN ? (
          <>
            <p className="muted mb">{t("Il faut au moins {n} joueurs présents pour jouer.", { n: IMPOSTER_MIN })}</p>
            <MgCta><button className="btn btn-primary" disabled={busy} onClick={() => act({ type: "mgFinish", text: msg("Undercover annulé (pas assez de joueurs présents)"), long: false })}>{t("Annuler l'Undercover")}</button></MgCta>
          </>
        ) : (
          <>
            {ids.length === 3 && <p className="muted mb">{t("À 3 joueurs : pas de Mister White.")}</p>}
            <button className="btn btn-primary" disabled={busy} onClick={() => act({ type: "mgImpSetup", playerIds: ids })}>
              {t("Distribuer les mots ({n} joueurs) 🎲", { n: ids.length })}
            </button>
          </>
        )}
      </div>
    );
  }

  /* Composition de la partie, visible par tous. */
  const roleVals = Object.values(mg.roles || {});
  const nImp = roleVals.filter((r) => r === "imposteur").length;
  const nWhite = roleVals.filter((r) => r === "white").length;
  const Composition = () => (
    <p className="muted mb center">
      {t("Dans cette partie :")} <b className="w">{nImp} Undercover</b>
      {" · "}<b className="w">{nWhite ? `${nWhite} Mister White` : t("pas de Mister White")}</b>
    </p>
  );

  /* Mot secret caché derrière un bouton « Révéler mon mot » (chacun le fait
     sur son téléphone, quand personne ne regarde). */
  const MyWordCard = () => {
    if (!myRole) return <div className="panel mb" style={{ width: "100%", textAlign: "center" }}><p className="muted">{t("Tu ne participes pas à cette manche (absent au lancement).")}</p></div>;
    if (!shown) return <button className="btn btn-blue mb" onClick={() => setShown(true)}>{t("👀 Révéler mon mot")}</button>;
    return (
      <div className="panel mb" style={{ width: "100%", textAlign: "center" }}>
        <p className="dim">{t("Ton mot secret")}</p>
        {myRole === "white"
          ? <b className="apr-serif" style={{ fontSize: 20 }}>{t("🕵️ Tu es Mister White — aucun mot, bluffe !")}</b>
          : <b className="apr-serif" style={{ fontSize: 26 }}>{t(myWord)}</b>}
        <div><button className="btn btn-ghost btn-sm auto mt" style={{ margin: "10px auto 0" }} onClick={() => setShown(false)}>{t("🙈 Cacher")}</button></div>
      </div>
    );
  };

  /* fin de manche */
  if (mg.phase === "over") {
    const res = mg.result;
    const title = res === "civils" ? msg("🎉 Les civils gagnent !") : res === "imposteurs" ? msg("😈 L'undercover gagne !") : res === "white" ? msg("🎭 Mister White gagne !") : msg("Fin");
    return (
      <div className="center-col">
        <p className="b mb">{t(title.t)}</p>
        <p className="muted mb">{t("Mot des civils :")} <b className="w">{t(mg.civilWord)}</b> · {t("mot undercover :")} <b className="w">{t(mg.imposterWord)}</b></p>
        <div className="pb-table" style={{ width: "100%" }}>
          {players.map((p) => (
            <div className="pb-row space" key={p.id}>
              <b>{p.name}</b>
              <span className="muted">{roleName(mg.roles[p.id])}{mg.eliminated.includes(p.id) ? " · " + t("éliminé") : ""}</span>
            </div>
          ))}
        </div>
        {isLauncher
          ? <MgCta><button className="btn btn-primary" disabled={busy} onClick={() => act({ type: "mgFinish", text: title, long: false })}>{t("Terminer le tour")}</button></MgCta>
          : waiting}
      </div>
    );
  }

  /* révélation des mots */
  if (mg.phase === "reveal") {
    return (
      <div className="center-col">
        <MyWordCard />
        <Composition />
        <p className="muted mb">{t("Chacun touche « Révéler mon mot » et le regarde en secret. À tour de rôle, décrivez-le sans le dire !")}</p>
        {isLauncher
          ? <button className="btn btn-blue" disabled={busy} onClick={() => act({ type: "mgImpStart" })}>{t("Commencer les tours de parole 🎤")}</button>
          : <p className="muted">{t("En attente que {name} lance…", { name: launcher.name })}</p>}
      </div>
    );
  }

  /* tours de parole : l'ordre est visible par tous, on parle à l'oral sans
     cliquer entre chaque joueur. Le lanceur passe ensuite à l'élimination. */
  if (mg.phase === "play") {
    /* Ordre de parole calculé par le moteur (Mister White ne commence jamais). */
    const order = mg.speakOrder && mg.speakOrder.length
      ? mg.speakOrder.map((id) => room.players.find((p) => p.id === id)).filter(Boolean)
      : active;
    return (
      <div className="center-col">
        <MyWordCard />
        <Composition />
        <p className="b mb">{t("🎤 Tours de parole — manche {n}", { n: mg.round })}</p>
        <p className="muted mb">{t("Chacun décrit son mot à l'oral, dans cet ordre :")}</p>
        <div className="pb-table" style={{ width: "100%" }}>
          {order.map((p, i) => (
            <div className="pb-row space" key={p.id}>
              <b>{i + 1}. {p.name}{p.id === MYID ? " " + t("(toi)") : ""}</b>
              {i === 0 && <span className="muted">{t("commence")}</span>}
            </div>
          ))}
        </div>
        {(mg.eliminated || []).length > 0 && (
          <p className="dim mb">{t("Éliminés : {names}", { names: mg.eliminated.map((id) => (room.players.find((p) => p.id === id) || {}).name).filter(Boolean).join(", ") })}</p>
        )}
        {isLauncher
          ? <MgCta><button className="btn btn-primary" disabled={busy} onClick={() => act({ type: "mgImpToVote" })}>{t("Tout le monde a parlé → heure de l'élimination 🗳️")}</button></MgCta>
          : <p className="muted dim">{t("Quand tout le monde a parlé, {name} lance l'élimination.", { name: launcher.name })}</p>}
      </div>
    );
  }

  /* Mister White tente de deviner */
  if (mg.phase === "whiteguess") {
    if (mg.lastElim && mg.lastElim.id === MYID) {
      return (
        <div className="center-col">
          <b className="apr-serif mb" style={{ fontSize: 22, textAlign: "center" }}>{t("🎭 Devine le mot des civils pour gagner la partie !")}</b>
          <input className="input mb" autoFocus placeholder={t("Le mot des civils…")} value={guess} onChange={(e) => setGuess(e.target.value)} />
          <button className="btn btn-primary" disabled={busy || !guess.trim()} onClick={() => act({ type: "mgImpWhiteGuess", guess, alt: t(mg.civilWord) })}>{t("Proposer")}</button>
        </div>
      );
    }
    return <div className="center-col"><p className="muted">{t("🎭 Mister White tente de deviner le mot des civils…")}</p></div>;
  }

  /* élimination : vote secret de tous les joueurs en jeu */
  if (mg.phase === "elim") {
    const votes = mg.votes || {};
    const nameOf = (id) => (room.players.find((p) => p.id === id) || {}).name || "?";
    const Tally = () => mg.tally && Object.keys(mg.tally).length > 0 ? (
      <div className="pb-table mb" style={{ width: "100%" }}>
        {Object.entries(mg.tally).sort((a, b) => b[1] - a[1]).map(([id, n]) => (
          <div className="pb-row space" key={id}><b>{nameOf(id)}</b><span className="muted">{tn(n, "{n} voix", "{n} voix")}</span></div>
        ))}
      </div>
    ) : null;
    if (!mg.lastElim && mg.tie) {
      const tied = mg.tie.map((id) => room.players.find((p) => p.id === id)).filter(Boolean);
      return (
        <div className="center-col">
          <p className="b mb">{t("⚖️ Égalité entre {names} !", { names: tied.map((p) => p.name).join(", ") })}</p>
          <Tally />
          <p className="muted mb">{isLauncher ? t("Tranchez à l'oral, puis désigne l'éliminé.") : t("Tranchez à l'oral, puis {name} désigne l'éliminé.", { name: launcher.name })}</p>
          {isLauncher && <DesignateLoser players={tied} onPick={(id) => act({ type: "mgImpEliminate", targetId: id })} label={t("Qui est éliminé ?")} />}
        </div>
      );
    }
    if (!mg.lastElim) {
      const voted = active.filter((p) => votes[p.id]).length;
      const amIn = active.some((p) => p.id === MYID);
      return (
        <div className="center-col">
          <p className="b mb">{t("🗳️ Heure de l'élimination — manche {n}", { n: mg.round })}</p>
          <Composition />
          {amIn && !votes[MYID] && (
            <>
              <p className="muted mb">{t("Vote en secret pour le joueur à éliminer :")}</p>
              <div className="col-gap mb" style={{ width: "100%" }}>
                {active.filter((p) => p.id !== MYID).map((p) => (
                  <button key={p.id} className="btn btn-ghost btn-sm" style={{ justifyContent: "flex-start" }} disabled={busy} onClick={() => act({ type: "mgImpVote", targetId: p.id })}>
                    <Ava p={p} size={22} /> {p.name}
                  </button>
                ))}
              </div>
            </>
          )}
          {amIn && votes[MYID] && <p className="muted mb">{t("✅ Vote enregistré.")}</p>}
          {!amIn && <p className="muted mb">{t("Tu ne votes pas (absent ou éliminé).")}</p>}
          <p className="muted mb">{t("{a}/{b} votes", { a: voted, b: active.length })}</p>
          {isLauncher && voted > 0 && voted < active.length && (
            <button className="btn btn-ghost btn-sm" disabled={busy} onClick={() => act({ type: "mgImpTally" })}>{t("⚠️ Un joueur ne vote pas ? Dépouiller maintenant")}</button>
          )}
        </div>
      );
    }
    const elim = room.players.find((p) => p.id === mg.lastElim.id);
    return (
      <div className="center-col">
        <p className="b mb">{t("{name} était {role} — boit 1 gorgée 🍻").split(/(\{name\}|\{role\})/).map((part, i) => (part === "{name}" ? elim.name : part === "{role}" ? <b key={i} className="w">{roleName(mg.lastElim.role)}</b> : part))}</p>
        <Tally />
        {mg.whiteGuessFailed && <p className="muted mb">{t("Mister White n'a pas trouvé le mot.")}</p>}
        {isLauncher
          ? <MgCta><button className="btn btn-primary" disabled={busy} onClick={() => act({ type: "mgImpNextRound" })}>{t("Manche suivante ▶")}</button></MgCta>
          : waiting}
      </div>
    );
  }

  return waiting;
}
