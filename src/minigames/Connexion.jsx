import React from "react";
import { MgCta } from "../components/common.jsx";
import { sipsFor } from "../game/constants.js";
import { t, tn, msgn } from "../i18n.js";
import { B, withBold } from "./hooks.js";

/* « Connexion » : une catégorie simple est affichée. Le décompte et les mots
   se font à l'oral (rien à saisir). Tous ceux qui ont dit le même mot sont
   « connectés » et boivent — le lanceur termine simplement le jeu. */
export function ConnexionGame({ room, mg, isLauncher, launcher, act, busy }) {
  const sips = sipsFor(room.mode, room.premium);
  return (
    <div className="center-col">
      <p className="muted">{t("Catégorie")}</p>
      <div className="apr-logo"><span className="a" style={{ fontSize: 30 }}>{t(mg.category)}</span></div>
      <p className="muted mt mb">
        {t("Au décompte (à l'oral : 3… 2… 1 !), chacun annonce un mot de cette catégorie.")}{" "}
        {withBold(tn(sips, "Ceux qui ont dit le {same} sont connectés et boivent {n} gorgée 🔗", "Ceux qui ont dit le {same} sont connectés et boivent {n} gorgées 🔗", { same: B("same") }), { same: t("même mot") })}
      </p>

      {isLauncher ? (
        <>
          <button className="btn btn-ghost btn-sm" disabled={busy} onClick={() => act({ type: "mgConnexionReroll" })}>{t("🔁 Changer de catégorie")}</button>
          <MgCta><button className="btn btn-primary mt" disabled={busy} onClick={() => act({
            type: "mgFinish",
            text: msgn(sips, "Connexion 🔗 : les joueurs connectés boivent {n} gorgée 🍻", "Connexion 🔗 : les joueurs connectés boivent {n} gorgées 🍻"),
          })}>{t("Terminer le jeu")}</button></MgCta>
        </>
      ) : (
        <p className="muted mt">{t("En attente que {name} termine…", { name: launcher.name })}</p>
      )}
    </div>
  );
}
