import React, { useEffect, useRef, useState } from "react";
import { MgCta } from "../components/common.jsx";
import { MYID } from "../me.js";
import { t } from "../i18n.js";
import { B, withBold } from "./hooks.js";

/* Poire : col étroit, gros ventre, dégradé + reflet + joue rosée, tige et
   feuille. Centrée sur (120,150) = le centre de la coupe cible. */
function Pear() {
  const body = "M120 38 C98 38 88 56 86 80 C84 104 78 116 66 134 C50 158 44 184 48 208 C54 242 86 264 120 264 C156 264 188 242 192 206 C196 180 188 156 172 134 C160 116 156 102 154 80 C152 56 142 38 120 38 Z";
  return (
    <svg viewBox="0 0 240 300" width="240" height="300" style={{ position: "absolute", inset: 0 }} aria-hidden="true">
      <defs>
        <radialGradient id="pearBody" cx="40%" cy="55%" r="65%">
          <stop offset="0%" stopColor="#f1f7a0" />
          <stop offset="45%" stopColor="#cfe466" />
          <stop offset="85%" stopColor="#9cc43c" />
          <stop offset="100%" stopColor="#7aa22c" />
        </radialGradient>
        <radialGradient id="pearBlush" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#f08a4b" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#f08a4b" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="pearLeaf" x1="0" y1="1" x2="1" y2="0">
          <stop offset="0%" stopColor="#3f8f2e" />
          <stop offset="100%" stopColor="#7cc24a" />
        </linearGradient>
        <clipPath id="pearClip"><path d={body} /></clipPath>
      </defs>
      <ellipse cx="122" cy="270" rx="64" ry="9" fill="rgba(0,0,0,.28)" />
      <path d={body} fill="url(#pearBody)" />
      <g clipPath="url(#pearClip)">
        <ellipse cx="160" cy="212" rx="40" ry="44" fill="url(#pearBlush)" />
        <path d={body} fill="none" stroke="rgba(70,100,20,.35)" strokeWidth="10" />
        {[[96, 150], [140, 120], [110, 222], [160, 180], [84, 196], [130, 248], [150, 236], [104, 104]].map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r="1.6" fill="#8a6a2a" opacity="0.45" />
        ))}
      </g>
      <path d="M78 176 C76 150 88 128 100 116" fill="none" stroke="#fff" strokeOpacity="0.55" strokeWidth="7" strokeLinecap="round" />
      <ellipse cx="104" cy="70" rx="5" ry="12" fill="#fff" opacity="0.4" transform="rotate(18 104 70)" />
      <path d={body} fill="none" stroke="#6f952a" strokeWidth="2" />
      <path d="M120 42 C120 30 122 22 128 12" fill="none" stroke="#6b4a22" strokeWidth="5" strokeLinecap="round" />
      <path d="M124 26 C132 10 152 4 170 10 C160 26 142 32 124 26 Z" fill="url(#pearLeaf)" stroke="#2f6e22" strokeWidth="1.2" />
      <path d="M126 25 C140 18 154 13 166 11" fill="none" stroke="#2f6e22" strokeWidth="1" opacity="0.7" />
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
  // Effacer = boire une gorgée (message affiché + gorgée comptée).
  const [sipMsg, setSipMsg] = useState(0);
  useEffect(() => {
    if (!sipMsg) return;
    const tm = setTimeout(() => setSipMsg(0), 2600);
    return () => clearTimeout(tm);
  }, [sipMsg]);
  const clear = () => {
    setPts([]); setLocked(false); count.current = 0;
    setSipMsg((n) => n + 1);
    act({ type: "mgPearErase" });
  };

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
        {sipMsg > 0 && !submitted && <div key={sipMsg} className="pear-sip">{t("🍺 Tu as effacé : bois une gorgée !")}</div>}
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
