import React, { createContext, useContext, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { t, tr, N_ } from "../i18n.js";
import { fromMe } from "../me.js";

export function Shell({ children, timers }) {
  const active = (timers || []).filter((tm) => tm.endsAt > Date.now());
  return (
    <div className="apr-root">
      <div className="apr-app">
        {active.length > 0 && (
          <div className="chrono-bar">
            {active.map((tm) => {
              const left = Math.max(0, tm.endsAt - Date.now());
              const m = Math.floor(left / 60000);
              const s = Math.floor((left % 60000) / 1000);
              return (
                <div className="one" key={tm.id}>
                  <span>⏳ {tm.labelMsg ? tr(tm.labelMsg) : typeof tm.label === "string" ? t(tm.label) : tr(tm.label)}</span>
                  <span className="t">{m}:{String(s).padStart(2, "0")}</span>
                </div>
              );
            })}
          </div>
        )}
        {children}
      </div>
    </div>
  );
}

export function Ava({ p, size = 40, online }) {
  const st = { width: size, height: size, fontSize: size * 0.42 };
  const off = online === false;
  const face = p && p.photo
    ? <img className={"avatar" + (off ? " off" : "")} style={st} src={p.photo} alt="" referrerPolicy="no-referrer" />
    : (
      <div className={"avatar" + (off ? " off" : "")} style={st}>
        {(p && p.name && p.name[0] && p.name[0].toUpperCase()) || "?"}
      </div>
    );
  // Bronzé du « Coup de soleil » : lunettes de soleil jusqu'au prochain coup de soleil.
  // Roi / reine de la « Galette des rois » : couronne jusqu'à être détrôné.
  if (!p || (!p.bronze && !p.king)) return face;
  return (
    <span className="ava-bronze" style={{ width: size, height: size }}>
      {face}
      {p.bronze && <span className="ava-shades" style={{ fontSize: Math.max(12, size * 0.62) }} aria-label={t("lunettes de soleil")}>🕶️</span>}
      {p.king && <span className="ava-crown" style={{ fontSize: Math.max(11, size * 0.5) }} aria-label={t("couronne")}>👑</span>}
    </span>
  );
}

/* Tant qu'au moins une fenêtre est ouverte, la page derrière ne défile plus :
   un glissé (ex. sur la carte de « Place la ville ») fait défiler la fenêtre
   elle-même, pas la table de jeu en arrière-plan (surtout sur iOS). */
let openOverlays = 0;
function lockPageScroll() {
  openOverlays += 1;
  if (openOverlays === 1) {
    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";
  }
  return () => {
    openOverlays -= 1;
    if (openOverlays === 0) {
      document.documentElement.style.overflow = "";
      document.body.style.overflow = "";
    }
  };
}

/* onClose → croix ✕ en haut à droite de la fenêtre. */
export function Overlay({ children, className = "", onClose }) {
  useEffect(lockPageScroll, []);
  return (
    <div className="overlay">
      <div className={`sheet pop ${className}`}>
        {onClose && (
          <button className="sheet-close" aria-label={t("Fermer")} onClick={onClose}>
            <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
              <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" fill="none" />
            </svg>
          </button>
        )}
        {children}
      </div>
    </div>
  );
}

/* Bouton de fin / d'étape d'un mini-jeu, toujours visible en bas de la
   fenêtre. Un `position:sticky` ne peut pas sortir de son parent : niché dans
   le corps du mini-jeu (souvent sous une longue règle), le bouton restait
   hors écran. On le téléporte donc dans un pied de page collant, enfant
   direct de la fenêtre (voir <Minigame>). Hors mini-jeu : rendu sur place. */
export const MgFooterCtx = createContext(undefined);
export function MgCta({ children }) {
  const el = useContext(MgFooterCtx);
  if (el === undefined) return children;
  return el ? createPortal(children, el) : null;
}

/* Échappatoire universelle si un joueur (ou le lanceur lui-même) a quitté la
   pièce et bloque un mini-jeu : n'importe qui peut désigner le perdant ou
   simplement terminer le jeu sans perdant. */
export function ManualEscape({ players, onPick, onClose }) {
  const [open, setOpen] = useState(false);
  if (!open)
    return <button className="btn btn-ghost btn-sm mt" onClick={() => setOpen(true)}>{t("⚠️ Un joueur absent bloque le jeu ?")}</button>;
  return (
    <div className="mt">
      <DesignateLoser players={players} onPick={onPick} label={t("Débloquer — désigner le perdant (il/elle boit) :")} />
      {onClose && <button className="btn btn-ghost btn-sm mt" onClick={onClose}>{t("Terminer sans perdant ⏭️")}</button>}
      <button className="btn btn-ghost btn-sm mt" onClick={() => setOpen(false)}>{t("Annuler")}</button>
    </div>
  );
}

/* Poire / ville / vote : au lieu de désigner un perdant à l'aveugle, on arrête
   la manche et on affiche les résultats de ceux qui ont déjà joué. */
const PARTIAL_TEXT = {
  inapp_pear: ["cuts", N_("{done}/{total} joueurs ont joué. Le perdant sera désigné parmi eux."), N_("Arrêter avec les joueurs qui ont joué ⏭️")],
  inapp_city: ["marks", N_("{done}/{total} joueurs ont joué. Le perdant sera désigné parmi eux."), N_("Arrêter avec les joueurs qui ont joué ⏭️")],
  inapp_vote: ["votes", N_("{done}/{total} joueurs ont voté. Le résultat sera calculé avec leurs votes."), N_("Arrêter avec les votes déjà faits ⏭️")],
  inapp_cupidon: ["votes", N_("{done}/{total} joueurs ont choisi. Les couples seront formés avec leurs choix."), N_("Arrêter avec les choix déjà faits ⏭️")],
  inapp_santa: ["gifts", N_("{done}/{total} joueurs ont emballé un cadeau. Seuls ces cadeaux seront distribués."), N_("Distribuer les cadeaux déjà emballés ⏭️")],
};
export const PARTIAL_KINDS = Object.keys(PARTIAL_TEXT);

export function PartialEscape({ mg, room, onStop }) {
  const [open, setOpen] = useState(false);
  if (!open)
    return <button className="btn btn-ghost btn-sm mt" onClick={() => setOpen(true)}>{t("⚠️ Un joueur absent bloque le jeu ?")}</button>;
  const [field, text, btn] = PARTIAL_TEXT[mg.kind] || PARTIAL_TEXT.inapp_pear;
  const done = Object.keys(mg[field] || {}).length;
  return (
    <div className="mt center-col">
      <p className="muted mb">
        {t(text, { done, total: room.players.length })}
      </p>
      <button className="btn btn-gold btn-sm" disabled={!done} onClick={() => { setOpen(false); onStop(); }}>
        {t(btn)}
      </button>
      <button className="btn btn-ghost btn-sm mt" onClick={() => setOpen(false)}>{t("Annuler")}</button>
    </div>
  );
}

/* Boutons de désignation d'un joueur (perdant / cible). */
export function DesignateLoser({ players, onPick, label, exclude }) {
  return (
    <div>
      <p className="muted mb">{label}</p>
      <div className="wrap">
        {fromMe(players).filter((p) => p.id !== exclude).map((p) => (
          <button key={p.id} className="btn btn-gold btn-sm auto" onClick={() => onPick(p.id)}>
            <Ava p={p} size={20} /> {p.name}
          </button>
        ))}
      </div>
    </div>
  );
}

/* Texte de règle légèrement mis en forme (mini-syntaxe façon Markdown) :
   **gras**, *italique*, __souligné__, saut de ligne avec \n, ligne vide =
   nouveau paragraphe, lignes commençant par « - » = liste à puces. */
function inline(s) {
  return s.split(/(\*\*[^*]+\*\*|__[^_]+__|\*[^*]+\*)/g).map((x, i) => {
    if (x.startsWith("**") && x.endsWith("**") && x.length > 4) return <b key={i} className="w">{x.slice(2, -2)}</b>;
    if (x.startsWith("__") && x.endsWith("__") && x.length > 4) return <u key={i}>{x.slice(2, -2)}</u>;
    if (x.startsWith("*") && x.endsWith("*") && x.length > 2) return <i key={i}>{x.slice(1, -1)}</i>;
    return x;
  });
}

export function RichText({ text, className = "" }) {
  const blocks = [];
  String(text || "").split("\n").forEach((line) => {
    const last = blocks[blocks.length - 1];
    if (/^\s*[-•]\s+/.test(line)) {
      const item = line.replace(/^\s*[-•]\s+/, "");
      if (last && last.type === "ul") last.items.push(item);
      else blocks.push({ type: "ul", items: [item] });
    } else if (!line.trim()) {
      blocks.push({ type: "gap" });
    } else if (last && last.type === "p") {
      last.lines.push(line);
    } else {
      blocks.push({ type: "p", lines: [line] });
    }
  });
  return (
    <div className={"rich " + className}>
      {blocks.map((b, i) => {
        if (b.type === "ul") return <ul key={i}>{b.items.map((it, j) => <li key={j}>{inline(it)}</li>)}</ul>;
        if (b.type === "p") return <p key={i}>{b.lines.map((l, j) => <React.Fragment key={j}>{j > 0 && <br />}{inline(l)}</React.Fragment>)}</p>;
        return null;
      })}
    </div>
  );
}
