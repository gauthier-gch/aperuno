import React, { useState } from "react";
import { MYID, fromMe } from "../me.js";
import { game } from "../game/constants.js";
import { Overlay, DesignateLoser, ManualEscape, PartialEscape, PARTIAL_KINDS, RichText, MgCta, MgFooterCtx } from "../components/common.jsx";
import { SEASONS } from "../game/seasons.js";
import { t, msg } from "../i18n.js";
import { gameName, gameRule } from "../i18n/labels.js";
import { DiceGame } from "./Dice.jsx";
import { VoteGame } from "./Vote.jsx";
import { PetitBacGame } from "./PetitBac.jsx";
import { TimerGame } from "./Timer.jsx";
import { RegardGame } from "./Regard.jsx";
import { PearGame } from "./Pear.jsx";
import { CityGame } from "./City.jsx";
import { RouletteGame } from "./Roulette.jsx";
import { DuelGame } from "./Duel.jsx";
import { DixGame } from "./Dix.jsx";
import { ImposteurGame } from "./Imposteur.jsx";
import { ConnexionGame } from "./Connexion.jsx";
import { PatateGame } from "./Patate.jsx";
import { PiraterieGame } from "./Piraterie.jsx";
import { CategorieGame } from "./Categorie.jsx";
import { NewYearGame } from "./NewYear.jsx";
import { CupidonGame } from "./Cupidon.jsx";
import { FleurGame } from "./Fleur.jsx";
import { EggsGame } from "./Eggs.jsx";
import { SunGame } from "./Sun.jsx";
import { InterroGame } from "./Interro.jsx";
import { TrainGame } from "./Train.jsx";
import { SantaGame } from "./Santa.jsx";
import { BlackFridayGame } from "./BlackFriday.jsx";
import { AdventGame } from "./Advent.jsx";
import { GaletteGame } from "./Galette.jsx";
import { MgHideRuleCtx } from "./hooks.js";

/* Phases pendant lesquelles on peut arrêter un mini-jeu avec les joueurs qui
   ont déjà joué (PARTIAL_KINDS : poire, ville, vote, Cupidon, Secret Santa). */
const PARTIAL_PHASES = { inapp_santa: ["give"], inapp_cupidon: ["vote"] };
const LIVE_KINDS = ["inapp_newyear", "inapp_eggs", "inapp_sun", "inapp_train"];
/* Écrans de résultats : on n'affiche plus la règle, seulement l'image du
   mini-jeu (dés, roue, carte, poire, galette…) et les résultats. Les jeux
   « à bombe » (phase locale) le signalent via useHideRule. */
const RESULT_PHASES = {
  inapp_dice: "result", inapp_vote: "result", inapp_letter: "reveal", inapp_city: "result",
  inapp_pear: "result", inapp_roulette: "result", inapp_dix: "reveal", inapp_imposteur: "over",
  inapp_cupidon: "result", inapp_galette: "result",
};
function isResultScreen(mg) {
  return RESULT_PHASES[mg.kind] === mg.phase;
}
function canPartial(mg) {
  if (!PARTIAL_KINDS.includes(mg.kind)) return false;
  const ph = PARTIAL_PHASES[mg.kind];
  return ph ? ph.includes(mg.phase) : mg.phase !== "result" && mg.phase !== "intro";
}

export function Minigame({ room, act, busy, leave }) {
  const mg = room.minigame;
  const g = game(mg.gameId);
  const season = g.seasonal ? SEASONS[g.seasonal] : null;
  const launcher = room.players[mg.launcherIdx];
  const isLauncher = launcher && launcher.id === MYID;
  // Ordre de table vu depuis ce téléphone (joueur suivant en premier).
  const others = fromMe(room.players).map((p) => ({ p, i: room.players.indexOf(p) })).filter((x) => x.p.id !== launcher.id);
  const waiting = <div className="center-col"><p className="muted">{t("En attente de {name}…", { name: launcher.name })}</p></div>;
  const [footer, setFooter] = useState(null); // pied de page collant (boutons de fin)
  const [localResult, setLocalResult] = useState(false); // résultats d'un jeu à phase locale
  const shared = { room, mg, g, isLauncher, launcher, others, act, busy, waiting };

  let body = null;
  switch (mg.kind) {
    case "inapp_dice": body = <DiceGame {...shared} />; break;
    case "inapp_vote": body = <VoteGame {...shared} />; break;
    case "inapp_letter": body = <PetitBacGame {...shared} />; break;
    case "inapp_timer": body = <TimerGame {...shared} />; break;
    case "regard": body = <RegardGame {...shared} />; break;
    case "inapp_pear": body = <PearGame {...shared} />; break;
    case "inapp_city": body = <CityGame {...shared} />; break;
    case "inapp_roulette": body = <RouletteGame {...shared} />; break;
    case "inapp_dix": body = <DixGame {...shared} />; break;
    case "inapp_imposteur": body = <ImposteurGame {...shared} />; break;
    case "inapp_connexion": body = <ConnexionGame {...shared} />; break;
    case "inapp_patate": body = <PatateGame {...shared} />; break;
    case "inapp_piraterie": body = <PiraterieGame {...shared} />; break;
    case "inapp_categorie": body = <CategorieGame {...shared} />; break;
    case "inapp_newyear": body = <NewYearGame {...shared} />; break;
    case "inapp_cupidon": body = <CupidonGame {...shared} />; break;
    case "inapp_fleur": body = <FleurGame {...shared} />; break;
    case "inapp_eggs": body = <EggsGame {...shared} />; break;
    case "inapp_sun": body = <SunGame {...shared} />; break;
    case "inapp_interro": body = <InterroGame {...shared} />; break;
    case "inapp_train": body = <TrainGame {...shared} />; break;
    case "inapp_santa": body = <SantaGame {...shared} />; break;
    case "inapp_bf": body = <BlackFridayGame {...shared} />; break;
    case "inapp_advent": body = <AdventGame {...shared} />; break;
    case "inapp_galette": body = <GaletteGame {...shared} />; break;
    default:
      if (g.duel) {
        // duels : choisir l'adversaire PUIS désigner le perdant.
        body = <DuelGame {...shared} />;
      } else if (g.noLoser) {
        // pas de perdant à désigner (cascade, shot russe, enchère) : juste finir.
        body = isLauncher
          ? <MgCta><button className="btn btn-primary" disabled={busy} onClick={() => act({ type: "mgFinish", text: msg("« {game} » terminé 🍻", { game: { t: g.name } }), long: false })}>{t("Terminer le jeu")}</button></MgCta>
          : waiting;
      } else {
        // le lanceur désigne le perdant qui boit.
        body = isLauncher
          ? <DesignateLoser players={room.players} onPick={(id) => act({ type: "mgFinish", loserId: id })} label={g.loserLabel ? t(g.loserLabel) : t("Le perdant boit :")} />
          : waiting;
      }
  }

  return (
    <MgFooterCtx.Provider value={footer}>
    <MgHideRuleCtx.Provider value={setLocalResult}>
    <Overlay className="mg-sheet">
      <div className="space mb">
        {season
          ? <span className="chip season-chip">{season.emoji} {t("Mini-jeu éphémère")}</span>
          : <span className="chip">{t("🎲 Carte jeu")}</span>}
        <button className="btn btn-ghost auto quit-btn" onClick={leave}>{t("Quitter la partie")}</button>
      </div>
      <h3 className="h-title">{gameName(g)}</h3>
      {/* Jeux en temps réel : la règle laisse la place à l'action une fois lancés. */}
      {/* Résultats : seulement l'image et les résultats, plus la règle. */}
      {!(LIVE_KINDS.includes(mg.kind) && mg.phase !== "intro") && !isResultScreen(mg) && !localResult && <RichText className="muted mb" text={gameRule(g, room.mode)} />}
      {body}
      {/* Débloquer un mini-jeu quand quelqu'un (y compris le lanceur) est absent :
          accessible à TOUS, car seul le lanceur a les boutons de fin.
          Inutile pour la patate chaude (un seul téléphone, piloté par le lanceur)
          et la galette pendant le choix des parts (bouton « Passer le tour de … »). */}
      {canPartial(mg) ? (
        <PartialEscape mg={mg} room={room} onStop={() => act({ type: "mgPartialResult" })} />
      ) : mg.kind !== "inapp_patate" && !(mg.kind === "inapp_galette" && mg.phase === "pick") && (
        <ManualEscape
          players={room.players}
          onPick={(id) => act({ type: "mgAbort", loserId: id })}
          onClose={() => act({ type: "mgAbort" })} />
      )}
      <div className="mg-footer" ref={setFooter} />
    </Overlay>
    </MgHideRuleCtx.Provider>
    </MgFooterCtx.Provider>
  );
}
