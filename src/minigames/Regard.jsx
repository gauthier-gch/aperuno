import React from "react";
import { MgCta } from "../components/common.jsx";
import { t, msg } from "../i18n.js";

/* Le regard : pas de décompte dans l'appli, le lanceur le fait à voix haute. */
export function RegardGame({ isLauncher, launcher, act, busy, waiting }) {
  return (
    <div className="pop center">
      <div className="apr-logo"><span className="a" style={{ fontSize: 60 }}>👀</span></div>
      <p className="b mb">
        {isLauncher ? t("Fais le décompte à voix haute : 3, 2, 1… top !") : t("{name} fait le décompte à voix haute : 3, 2, 1… top !", { name: launcher.name })}
      </p>
      <p className="muted mb">{t("Les joueurs qui se sont regardés boivent une gorgée !")}</p>
      {isLauncher
        ? <MgCta><button className="btn btn-primary" disabled={busy} onClick={() => act({ type: "mgFinish", text: msg("👀 Les regards croisés boivent 🍻") })}>{t("Terminer le tour")}</button></MgCta>
        : waiting}
    </div>
  );
}
