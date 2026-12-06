import React, { useState } from "react";
import { t } from "../i18n.js";

/* Étape « intro » commune à la catégorie et au vote secret : le
   lanceur voit une suggestion, peut en demander une autre ou écrire la sienne,
   puis lance le jeu (le texte devient alors visible par tous).
   Libellés déjà traduits par l'appelant : waitLabel (« X choisit… »),
   chooseLabel, placeholder, startLabel. La suggestion (mg.word, clé FR) est
   traduite à l'affichage ; un texte saisi reste tel quel. */
export function PromptChooser({ mg, isLauncher, act, busy, waitLabel, chooseLabel, placeholder, startLabel }) {
  const [own, setOwn] = useState("");
  if (!isLauncher) {
    return <div className="center-col"><p className="muted">{waitLabel}</p></div>;
  }
  const chosen = own.trim() || t(mg.word);
  return (
    <div className="center-col">
      <p className="muted mb">{chooseLabel}</p>
      <div className="panel mb" style={{ width: "100%" }}>
        <b className="apr-serif" style={{ fontSize: 22 }}>{chosen}</b>
      </div>
      <input className="input mb-sm" placeholder={placeholder} value={own} maxLength={140}
        onChange={(e) => setOwn(e.target.value)} />
      <button className="btn btn-ghost btn-sm" disabled={busy} onClick={() => { setOwn(""); act({ type: "mgPromptReroll" }); }}>{t("🔁 Autre suggestion")}</button>
      <button className="btn btn-blue mt" disabled={busy} onClick={() => act({ type: "mgPromptStart", word: own.trim() })}>
        {startLabel}
      </button>
    </div>
  );
}
