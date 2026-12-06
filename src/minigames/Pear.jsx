import React, { useRef, useState } from "react";
import { MgCta } from "../components/common.jsx";
import { MYID } from "../me.js";
import { t } from "../i18n.js";
import { B, withBold } from "./hooks.js";

function Pear() {
  return (
    <svg viewBox="0 0 240 300" width="240" height="300" style={{ position: "absolute", inset: 0 }}>
      <path d="M120 40 C118 55 116 70 112 82 C90 96 74 122 74 162 C74 226 96 268 120 268 C144 268 166 226 166 162 C166 122 150 96 128 82 C124 70 122 55 120 40 Z"
        fill="#b6d957" stroke="#8bbf3a" strokeWidth="3" />
      <path d="M120 44 C124 30 134 22 150 22 C146 38 136 46 120 46 Z" fill="#5fa83a" />
      <line x1="120" y1="44" x2="120" y2="20" stroke="#7a5a2a" strokeWidth="4" strokeLinecap="round" />
    </svg>
  );
}

/* Ligne (angle en degrés, écran y vers le bas) passant par le centre. */
function angleLine(angle, len = 60) {
  const a = (angle * Math.PI) / 180;
  const dx = Math.cos(a) * len, dy = Math.sin(a) * len;
  return { x1: 50 - dx, y1: 50 - dy, x2: 50 + dx, y2: 50 + dy };
}

export function PearGame({ room, mg, isLauncher, act, busy, waiting }) {
  const stageRef = useRef(null);
  const [pts, setPts] = useState([]);
  const drawing = useRef(false);
  const count = useRef(0);
  // Une fois le trait tracé, la poire est « verrouillée » : on peut faire défiler
  // la page en la touchant (pour aller valider). Pour refaire un trait → Effacer.
  const [locked, setLocked] = useState(false);
  const submitted = mg.cuts && mg.cuts[MYID] != null;
  const target = mg.targetAngle;

  // Coordonnées relatives à la poire (0..1), mais on peut tracer au-delà :
  // toute la zone de coupe (pleine largeur) capte le trait, et le doigt peut
  // déborder de la poire (borné pour rester raisonnable).
  const clampN = (v) => Math.max(-1, Math.min(2, v));
  function norm(e) {
    const r = stageRef.current.getBoundingClientRect();
    const pt = e.touches ? e.touches[0] : e;
    return { x: clampN((pt.clientX - r.left) / r.width), y: clampN((pt.clientY - r.top) / r.height) };
  }
  const start = (e) => {
    if (submitted || locked || mg.phase === "result" || drawing.current) return;
    if (e.pointerId != null) e.currentTarget.setPointerCapture?.(e.pointerId);
    drawing.current = true; count.current = 1; setPts([norm(e)]);
  };
  const move = (e) => { if (!drawing.current) return; e.preventDefault?.(); count.current += 1; setPts((p) => [...p, norm(e)]); };
  const end = () => {
    if (!drawing.current) return;
    drawing.current = false;
    if (count.current > 1) setLocked(true); else setPts([]);
  };
  const clear = () => { setPts([]); setLocked(false); count.current = 0; };

  function submit() {
    const p1 = pts[0], p2 = pts[pts.length - 1];
    let angle = (Math.atan2(p2.y - p1.y, p2.x - p1.x) * 180) / Math.PI;
    angle = ((angle % 180) + 180) % 180;
    // distance du centre (0.5,0.5) à la droite (p1,p2)
    const len = Math.hypot(p2.x - p1.x, p2.y - p1.y) || 1e-6;
    const area = Math.abs((p2.x - p1.x) * (p1.y - 0.5) - (p1.x - 0.5) * (p2.y - p1.y));
    const offset = area / len;
    act({ type: "mgPearCut", cut: { angle, offset, x1: p1.x, y1: p1.y, x2: p2.x, y2: p2.y } });
  }

  if (mg.phase === "result") {
    const loser = room.players.find((p) => p.id === mg.loserId);
    const tl = angleLine(target);
    return (
      <div className="center-col">
        <div className="pear-stage">
          <Pear />
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", overflow: "visible" }}>
            <line x1={tl.x1} y1={tl.y1} x2={tl.x2} y2={tl.y2} stroke="#fff" strokeWidth="1.4" strokeDasharray="4 3" />
            {room.players.map((p) => {
              const c = mg.cuts[p.id];
              if (!c || c.x1 == null) return null;
              const isL = p.id === mg.loserId;
              return <line key={p.id} x1={c.x1 * 100} y1={c.y1 * 100} x2={c.x2 * 100} y2={c.y2 * 100}
                stroke={isL ? "#ff3b5c" : "#f4c95d"} strokeWidth={isL ? "2" : "1.4"} strokeLinecap="round" />;
            })}
          </svg>
        </div>
        <p className="muted mb"><span style={{ color: "#fff" }}>{t("┈ cible")}</span> · {t("reproduis la direction. Le plus éloigné perd.")}</p>
        {mg.partial && <p className="dim mb">{t("Arrêt anticipé : seuls {done}/{total} joueurs ont coupé.", { done: Object.keys(mg.cuts).length, total: room.players.length })}</p>}
        {loser && <p className="b mb">{t("🍐 {name} s'est le plus écarté → il/elle boit !", { name: loser.name })}</p>}
        <div className="pb-table" style={{ width: "100%" }}>
          {room.players.filter((p) => mg.cuts[p.id])
            .sort((a, b) => (mg.cuts[a.id].score ?? 0) - (mg.cuts[b.id].score ?? 0))
            .map((p, i) => (
              <div className="pb-row space" key={p.id}>
                <b>{i === 0 ? "🏆 " : p.id === mg.loserId ? "❌ " : `${i + 1}. `}{p.name}</b>
                <span className="muted">{t("écart {score}", { score: mg.cuts[p.id].score ?? "?" })}</span>
              </div>
            ))}
        </div>
        {isLauncher
          ? <MgCta><button className="btn btn-primary" disabled={busy} onClick={() => act({ type: "mgFinish", loserId: mg.loserId })}>{t("Terminer le tour")}</button></MgCta>
          : waiting}
      </div>
    );
  }

  const tl = angleLine(target);
  return (
    <div className="center-col">
      <p className="muted mb">{withBold(t("Reproduis la coupe {target} (pointillés) en la traçant au doigt — tu peux déborder de la poire :", { target: B("target") }), { target: t("cible") })}</p>
      <div className="pear-zone" style={{ touchAction: locked || submitted ? "pan-y" : "none" }}
        onPointerDown={start} onPointerMove={move} onPointerUp={end} onPointerCancel={end}
        onTouchStart={start} onTouchMove={move} onTouchEnd={end}>
      <div className="pear-stage" ref={stageRef}>
        <Pear />
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", overflow: "visible" }}>
          <line x1={tl.x1} y1={tl.y1} x2={tl.x2} y2={tl.y2} stroke="#fff" strokeWidth="1.4" strokeDasharray="4 3" opacity="0.8" />
          {!submitted && pts.length > 1 && (
            <polyline points={pts.map((p) => `${p.x * 100},${p.y * 100}`).join(" ")}
              fill="none" stroke="#f4c95d" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          )}
        </svg>
        {/* Trait tracé : Effacer / Valider au milieu de la poire (pas besoin de
            faire défiler jusqu'en bas). */}
        {locked && !submitted && (
          <div className="pear-actions" onPointerDown={(e) => e.stopPropagation()} onTouchStart={(e) => e.stopPropagation()}>
            <button className="btn btn-blue btn-sm" disabled={busy || pts.length < 2} onClick={submit}>{t("Valider 🔪")}</button>
            <button className="btn btn-ghost btn-sm" disabled={busy} onClick={clear}>{t("Effacer")}</button>
          </div>
        )}
      </div>
      </div>
      {submitted
        ? <p className="muted">{t("✅ Coupe validée. En attente des autres… ({done}/{total})", { done: Object.keys(mg.cuts).length, total: room.players.length })}</p>
        : !locked && <p className="dim">{t("Trace ton trait d'un seul geste.")}</p>}
    </div>
  );
}
