import React from "react";
import { MYID } from "../me.js";
import { Ava, MgCta } from "../components/common.jsx";
import { t, msg } from "../i18n.js";
import { B, withBold } from "./hooks.js";
import { GALETTE_GIVE, galetteChooser, galetteOrder, galetteSkipper } from "../game/seasonal.js";

/* Galette des rois (Épiphanie) : la galette est coupée en autant de parts que
   de joueurs. Chacun son tour (lanceur d'abord, puis ordre de la table)
   choisit une part sur son téléphone ; le mini-jeu s'arrête dès que la fève
   est trouvée. Le roi / la reine distribue 5 gorgées et garde la couronne
   👑 sur sa photo jusqu'à être détrôné. */

const C = 120;      // centre du dessin (viewBox 240 × 240)
const R = 104;      // rayon de la galette
const PULL = 12;    // une part prise est tirée vers l'extérieur

function polar(r, a) { return [C + r * Math.cos(a), C + r * Math.sin(a)]; }
function sliceGeo(k, n) {
  const a0 = -Math.PI / 2 + (2 * Math.PI * k) / n;
  const a1 = a0 + (2 * Math.PI) / n;
  const mid = (a0 + a1) / 2;
  const [x0, y0] = polar(R, a0);
  const [x1, y1] = polar(R, a1);
  const large = a1 - a0 > Math.PI ? 1 : 0;
  const d = n === 1 ? `M${C - R} ${C}a${R} ${R} 0 1 0 ${2 * R} 0a${R} ${R} 0 1 0 ${-2 * R} 0`
    : `M${C} ${C}L${x0} ${y0}A${R} ${R} 0 ${large} 1 ${x1} ${y1}Z`;
  // Centre visuel de la part (pour l'avatar / la fève), en % du dessin.
  const rc = n <= 2 ? R * 0.5 : R * 0.62;
  const [cx, cy] = polar(rc, mid);
  return { d, mid, cx, cy };
}

function Galette({ mg, byId, canPick, onPick, reveal }) {
  const n = mg.slices;
  const picks = mg.picks || {};
  return (
    <div className="galette-wrap">
      <svg viewBox="0 0 240 240" className="galette-svg" aria-hidden="true">
        <defs>
          <radialGradient id="gal-crust" cx="45%" cy="40%" r="65%">
            <stop offset="0%" stopColor="#f9d67a" />
            <stop offset="60%" stopColor="#e9a93f" />
            <stop offset="100%" stopColor="#b8741f" />
          </radialGradient>
          {Array.from({ length: n }, (_, k) => (
            <clipPath key={k} id={`gal-s${k}`}><path d={sliceGeo(k, n).d} /></clipPath>
          ))}
        </defs>
        {/* assiette */}
        <circle cx={C} cy={C} r={R + 12} fill="#f4f1ea" opacity="0.92" />
        <circle cx={C} cy={C} r={R + 6} fill="none" stroke="#d9d2c2" strokeWidth="1.5" />
        {Array.from({ length: n }, (_, k) => {
          const g = sliceGeo(k, n);
          const taken = picks[k];
          const dx = taken && n > 1 ? Math.cos(g.mid) * PULL : 0;
          const dy = taken && n > 1 ? Math.sin(g.mid) * PULL : 0;
          const clickable = canPick && !taken;
          return (
            <g key={k} transform={`translate(${dx} ${dy})`}
              className={"gal-slice" + (clickable ? " pickable" : "") + (taken ? " taken" : "")}
              onClick={clickable ? () => onPick(k) : undefined}>
              <path d={g.d} fill="url(#gal-crust)" stroke="#7a4a14" strokeWidth="1.6" strokeLinejoin="round" />
              {/* décor « feuilleté » : arcs dorés */}
              <g clipPath={`url(#gal-s${k})`} style={{ pointerEvents: "none" }}>
                {[0.32, 0.52, 0.72, 0.9].map((f) => (
                  <circle key={f} cx={C} cy={C} r={R * f} fill="none" stroke="#a8661c" strokeOpacity="0.45" strokeWidth="1.4" strokeDasharray="10 6" />
                ))}
              </g>
            </g>
          );
        })}
        {/* contour de la galette */}
        <circle cx={C} cy={C} r={R} fill="none" stroke="#7a4a14" strokeOpacity="0.5" strokeWidth="1" style={{ pointerEvents: "none" }} />
      </svg>
      {/* qui a pris quelle part (+ la fève une fois trouvée) */}
      {Array.from({ length: n }, (_, k) => {
        const id = picks[k];
        const showFeve = reveal && k === mg.feve;
        if (!id && !showFeve) return null;
        const g = sliceGeo(k, n);
        const dx = id && n > 1 ? Math.cos(g.mid) * PULL : 0;
        const dy = id && n > 1 ? Math.sin(g.mid) * PULL : 0;
        const p = id && byId[id];
        return (
          <div key={k} className={"gal-tag" + (showFeve ? " feve" : "")}
            style={{ left: `${((g.cx + dx) / 240) * 100}%`, top: `${((g.cy + dy) / 240) * 100}%` }}>
            {p ? <Ava p={p} size={n > 8 ? 22 : 30} /> : null}
            {showFeve ? <span className="gal-feve">🫘</span> : id ? <span className="gal-empty">✗</span> : null}
          </div>
        );
      })}
    </div>
  );
}

export function GaletteGame({ room, mg, isLauncher, act, busy, waiting }) {
  const byId = Object.fromEntries(room.players.map((p) => [p.id, p]));
  const order = galetteOrder(mg, room.players);
  const chooser = galetteChooser(mg, room.players);
  const pickedBy = new Set(Object.values(mg.picks || {}));
  const skipped = new Set(mg.skipped || []);

  if (mg.phase !== "result") {
    const mine = chooser === MYID;
    const who = byId[chooser];
    return (
      <div className="center-col">
        <p className={"b mb" + (mine ? " gal-myturn" : "")}>
          {mine ? t("🔪 À toi de choisir ta part !")
            : withBold(t("{name} choisit sa part…", { name: B("name") }), { name: who ? who.name : "…" })}
        </p>
        <Galette mg={mg} byId={byId} canPick={mine && !busy}
          onPick={(k) => act({ type: "mgGalettePick", slice: k })} />
        <div className="wrap gal-order">
          {order.map((id) => {
            const p = byId[id];
            const state = id === chooser ? "now" : pickedBy.has(id) || skipped.has(id) ? "done" : "wait";
            return (
              <span key={id} className={"gal-chip " + state}>
                <Ava p={p} size={20} /> {p.name} {state === "now" ? "👉" : skipped.has(id) ? "⏭️" : state === "done" ? "✗" : ""}
              </span>
            );
          })}
        </div>
        {pickedBy.size > 0 && <p className="dim mt">{t("Pas encore de fève… 🫘")}</p>}
        {/* Joueur absent : le lanceur (ou le suivant, si c'est au lanceur) passe son tour. */}
        {who && galetteSkipper(mg, room.players) === MYID && (
          <button className="btn btn-ghost btn-sm mt" disabled={busy}
            onClick={() => act({ type: "mgGaletteSkip", targetId: chooser })}>
            {t("Passer le tour de {name} ⏭️", { name: who.name })}
          </button>
        )}
      </div>
    );
  }

  /* ---- résultats : la fève est trouvée ---- */
  const king = byId[mg.kingId];
  return (
    <div className="center-col pop">
      {king ? (
        <>
          <div className="gal-winner"><Ava p={king} size={84} /></div>
          <p className="b" style={{ fontSize: 18 }}>{t("{name} a trouvé la fève ! 👑", { name: king.name })}</p>
          <p className="muted mb">{withBold(t("Il/elle distribue {sips} et garde la couronne jusqu'à être détrôné(e).", { sips: B("sips") }), { sips: t("{n} gorgées", { n: GALETTE_GIVE }) })}</p>
        </>
      ) : (
        <p className="b mb">{t("La fève reste introuvable… 🤔")}</p>
      )}
      <Galette mg={mg} byId={byId} reveal />
      {isLauncher
        ? <MgCta><button className="btn btn-primary" disabled={busy} onClick={() => act({
            type: "mgFinish",
            text: king
              ? msg("Galette des rois 👑 : {name} a trouvé la fève et distribue {give} gorgées !", { name: king.name, give: GALETTE_GIVE })
              : msg("Galette des rois terminée 👑"),
          })}>{t("Terminer le tour")}</button></MgCta>
        : waiting}
    </div>
  );
}
