import React from "react";
import { DesignateLoser } from "../components/common.jsx";
import { PromptChooser } from "./PromptChooser.jsx";
import { t } from "../i18n.js";

export function CategorieGame({ room, mg, isLauncher, launcher, act, busy }) {
  /* ---- intro : le lanceur choisit la catégorie (suggestion ou la sienne) ---- */
  if (mg.phase === "intro") {
    return <PromptChooser mg={mg} isLauncher={isLauncher} act={act} busy={busy}
      waitLabel={t("{name} choisit la catégorie…", { name: launcher.name })}
      chooseLabel={t("Choisis la catégorie (suggestion ou la tienne) :")}
      placeholder={t("Écris ta propre catégorie…")} startLabel={t("Lancer la catégorie 🗂️")} />;
  }

  /* ---- play : tout le monde voit la catégorie, on joue à l'oral ---- */
  return (
    <div className="center-col">
      <p className="muted mb">{t("Catégorie :")}</p>
      <div className="panel mb" style={{ width: "100%" }}>
        <b className="apr-serif" style={{ fontSize: 24 }}>{t(mg.word)}</b>
      </div>
      <p className="muted mb">{t("À tour de rôle, citez un élément sans répéter. Le premier qui sèche perd !")}</p>
      {isLauncher ? (
        <DesignateLoser players={room.players} onPick={(id) => act({ type: "mgFinish", loserId: id })}
          label={t("Qui a séché ? (il/elle boit)")} />
      ) : (
        <p className="muted">{t("En attente que {name} désigne le perdant…", { name: launcher.name })}</p>
      )}
    </div>
  );
}
