import React, { useEffect, useRef, useState } from "react";
import { MgCta } from "../components/common.jsx";
import { MYID } from "../me.js";
import { t, tn } from "../i18n.js";

/* =========================================================================
   Défi de dé — table « face à face ».
   Chaque téléphone affiche une table : SON joueur en bas, l'adversaire en
   haut (les spectateurs voient le lanceur en bas). Le joueur attrape son dé
   du doigt et le lance d'un glissement vers le haut ; le dé roule, rebondit
   et atterrit sur la table. Le point d'atterrissage est envoyé avec le coup :
   tout le monde voit les deux dés atterrir au même endroit. La valeur reste
   tirée côté transaction (identique partout).
   ========================================================================= */

const PIPS = {
  1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8],
};
/* Orientation du cube qui montre la face v vers le haut (vers l'écran). */
const FACE_ROT = { 1: [0, 0], 6: [0, 180], 2: [0, -90], 5: [0, 90], 3: [-90, 0], 4: [90, 0] };
const FACES = [
  { v: 1, t: "rotateY(0deg)" }, { v: 6, t: "rotateY(180deg)" },
  { v: 2, t: "rotateY(90deg)" }, { v: 5, t: "rotateY(-90deg)" },
  { v: 3, t: "rotateX(90deg)" }, { v: 4, t: "rotateX(-90deg)" },
];
const HOME = { bottom: { x: 0.5, y: 0.8 }, top: { x: 0.5, y: 0.2 } };
const M = 0.12; // marge (le dé ne sort pas de la table)
const easeOut = (x) => 1 - Math.pow(1 - x, 3);
const flip = (p) => ({ x: 1 - p.x, y: 1 - p.y });
/* Ramène une coordonnée dans [M, 1-M] par réflexion (= rebond sur le bord). */
function bounce(v) {
  const lo = M, hi = 1 - M, w = hi - lo;
  let u = (v - lo) % (2 * w);
  if (u < 0) u += 2 * w;
  return lo + (u <= w ? u : 2 * w - u);
}
const norm = (a) => ((a % 360) + 360) % 360;
/* Écarte p de q (deux dés ne se posent pas l'un sur l'autre). */
function apart(p, q, min = 0.22) {
  if (!q) return p;
  let dx = p.x - q.x, dy = p.y - q.y;
  const d = Math.hypot(dx, dy);
  if (d >= min) return p;
  if (d < 1e-3) { dx = 1; dy = 0; } else { dx /= d; dy /= d; }
  const c = (v) => Math.max(M, Math.min(1 - M, v));
  const r = { x: c(q.x + dx * min), y: c(q.y + dy * min) };
  // coincé contre un bord : on part de l'autre côté
  return Math.hypot(r.x - q.x, r.y - q.y) >= min * 0.8 ? r : { x: c(q.x - dx * min), y: c(q.y - dy * min) };
}

function Cube({ rot }) {
  return (
    <div className="dcube" style={{ transform: `rotateZ(${rot.z}deg) rotateX(${rot.x}deg) rotateY(${rot.y}deg)` }}>
      {FACES.map((f) => (
        <div key={f.v} className="dface" style={{ transform: `${f.t} translateZ(var(--dh))` }}>
          {Array.from({ length: 9 }).map((_, i) => (
            <span className="cell" key={i}>{PIPS[f.v].includes(i) ? <span className="pip" /> : null}</span>
          ))}
        </div>
      ))}
    </div>
  );
}

/* Un dé sur la table.
   side : "bottom" | "top" (côté de son lanceur sur CET écran)
   value / land : résultat (land dans le repère du lanceur du dé)
   canThrow : c'est mon dé et je dois le lancer. */
function TableDie({ side, value, land, avoid, canThrow, onThrow, tableRef, name }) {
  const home = HOME[side];
  const toView = (p) => (side === "top" ? flip(p) : p);
  const landView = land ? apart(toView(land), avoid) : null;
  const initial = value && landView
    ? { phase: "done", x: landView.x, y: landView.y, rot: { x: FACE_ROT[value][0], y: FACE_ROT[value][1], z: 12 }, s: 1 }
    : { phase: "rest", x: home.x, y: home.y, rot: { x: -18, y: 22, z: side === "top" ? 180 : 0 }, s: 1 };
  const [st, setSt] = useState(initial);
  const stRef = useRef(st);
  const set = (v) => { stRef.current = v; setSt(v); };
  const raf = useRef(0);
  const valueRef = useRef(value);
  valueRef.current = value;
  const drag = useRef(null);
  const sentAt = useRef(0);
  const [hint, setHint] = useState(null);

  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  /* Vol : du point de départ au point d'atterrissage, en tournoyant, avec
     des petits rebonds (le dé « grossit » quand il est en l'air). */
  function fly(from, to, known) {
    cancelAnimationFrame(raf.current);
    const dist = Math.hypot(to.x - from.x, to.y - from.y);
    // Vol avec 2 rebonds (~45 % du temps), puis le dé continue de rouler au
    // sol en ralentissant et ne s'arrête qu'une fois, sur sa face finale.
    const dur = Math.min(2300, 1400 + dist * 1000);
    const turns = 3 + Math.floor(Math.random() * 2);
    const spin = { x: 360 * turns + 90 * Math.floor(Math.random() * 4), y: 360 * (turns - 1) + 90 * Math.floor(Math.random() * 4), z: 140 + Math.random() * 160 };
    let end = known ? { x: FACE_ROT[known][0], y: FACE_ROT[known][1], z: (Math.random() * 40) - 20 } : null;
    const start = stRef.current.rot;
    let retarget = null; // valeur reçue en plein vol : on vise la bonne face sans à-coup
    const t0 = performance.now();
    const step = (now) => {
      const tt = Math.min(1, (now - t0) / dur);
      const k = easeOut(tt);
      const u = tt / 0.45;
      const hop = u < 1 ? 0.45 * Math.abs(Math.sin(Math.PI * 2 * u)) * (1 - u * 0.6) : 0;
      let rot;
      if (retarget) {
        const f = retarget.k1 >= 1 ? 1 : (k - retarget.k1) / (1 - retarget.k1);
        const r1 = retarget.r1;
        rot = { x: r1.x + (end.x - r1.x) * f, y: r1.y + (end.y - r1.y) * f, z: r1.z + (end.z - r1.z) * f };
      } else if (end) {
        rot = { x: end.x - spin.x * (1 - k), y: end.y - spin.y * (1 - k), z: end.z - spin.z * (1 - k) };
      } else {
        rot = { x: start.x + spin.x * k, y: start.y + spin.y * k, z: start.z + spin.z * k };
        const v = valueRef.current;
        if (v && tt < 0.6) {
          // Le dé finit de tourner (au moins ce qu'il lui restait) et
          // s'arrête pile sur la face tirée : pas de second saut à l'arrivée.
          const fwd = (r, a, T) => r + a + norm(T - (r + a));
          end = {
            x: fwd(rot.x, spin.x * (1 - k), FACE_ROT[v][0]),
            y: fwd(rot.y, spin.y * (1 - k), FACE_ROT[v][1]),
            z: rot.z + spin.z * (1 - k),
          };
          retarget = { k1: k, r1: rot };
        }
      }
      const cur = { phase: "fly", x: from.x + (to.x - from.x) * k, y: from.y + (to.y - from.y) * k, rot, s: 1 + hop };
      if (tt < 1) { set(cur); raf.current = requestAnimationFrame(step); return; }
      if (end) { set({ ...cur, phase: "done", s: 1 }); return; }
      waitValue({ ...cur, s: 1 });
    };
    raf.current = requestAnimationFrame(step);
  }
  /* Atterri mais valeur pas encore reçue : le dé tourne sur place, puis se
     pose sur la bonne face dès qu'elle arrive. */
  function waitValue(cur) {
    let last = performance.now();
    const step = (now) => {
      const v = valueRef.current;
      if (v) { settle(stRef.current, v); return; }
      if (Date.now() - sentAt.current > 7000) { // coup perdu : on rend le dé
        set({ phase: "rest", x: home.x, y: home.y, rot: { x: -18, y: 22, z: 0 }, s: 1 });
        return;
      }
      const dt = now - last; last = now;
      const r = stRef.current.rot;
      set({ ...stRef.current, phase: "wait", rot: { x: r.x + dt * 0.5, y: r.y + dt * 0.35, z: r.z + dt * 0.1 } });
      raf.current = requestAnimationFrame(step);
    };
    set({ ...cur, phase: "wait" });
    raf.current = requestAnimationFrame(step);
  }
  function settle(cur, v) {
    const from = cur.rot;
    const to = {
      x: from.x + norm(FACE_ROT[v][0] - from.x),
      y: from.y + norm(FACE_ROT[v][1] - from.y),
      z: from.z,
    };
    const t0 = performance.now();
    const step = (now) => {
      const tt = Math.min(1, (now - t0) / 480);
      const k = easeOut(tt);
      set({ ...cur, phase: tt < 1 ? "settle" : "done", rot: { x: from.x + (to.x - from.x) * k, y: from.y + (to.y - from.y) * k, z: from.z + (to.z - from.z) * k }, s: 1 });
      if (tt < 1) raf.current = requestAnimationFrame(step);
    };
    raf.current = requestAnimationFrame(step);
  }

  // Dé d'un autre joueur : il apparaît depuis son bord et atterrit.
  const prevValue = useRef(value);
  useEffect(() => {
    const was = prevValue.current;
    prevValue.current = value;
    if (!was && value && stRef.current.phase === "rest") {
      const to = landView || { x: 0.3 + Math.random() * 0.4, y: side === "top" ? 0.35 : 0.65 };
      const from = { x: home.x, y: side === "top" ? -0.05 : 1.05 };
      fly(from, to, value);
    }
  }, [value]);

  /* ------- prise en main + lancer au doigt (mon dé uniquement) ------- */
  function rel(e) {
    const r = tableRef.current.getBoundingClientRect();
    return { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height, r };
  }
  function down(e) {
    if (!canThrow || stRef.current.phase !== "rest") return;
    e.preventDefault();
    e.currentTarget.setPointerCapture?.(e.pointerId);
    const p = rel(e);
    drag.current = { samples: [{ x: e.clientX, y: e.clientY, t: performance.now() }], dx: stRef.current.x - p.x, dy: stRef.current.y - p.y };
    setHint(null);
    set({ ...stRef.current, phase: "drag", s: 1.12 });
  }
  function move(e) {
    const d = drag.current;
    if (!d) return;
    const p = rel(e);
    d.samples.push({ x: e.clientX, y: e.clientY, t: performance.now() });
    if (d.samples.length > 8) d.samples.shift();
    const r = stRef.current.rot;
    set({ ...stRef.current, x: Math.max(M, Math.min(1 - M, p.x + d.dx)), y: Math.max(M, Math.min(1 - M, p.y + d.dy)), rot: { ...r, z: r.z + (e.movementX || 0) * 0.6 } });
  }
  function up(e) {
    const d = drag.current;
    drag.current = null;
    if (!d) return;
    const now = performance.now();
    const recent = d.samples.filter((s) => now - s.t < 110);
    const a = recent[0] || d.samples[0], b = d.samples[d.samples.length - 1];
    const dt = Math.max(16, b.t - a.t);
    const r = tableRef.current.getBoundingClientRect();
    const vx = (b.x - a.x) / dt, vy = (b.y - a.y) / dt; // px/ms
    const speed = Math.hypot(vx, vy);
    if (speed < 0.45 || vy > -0.2) {
      // geste trop mou (ou vers soi) : le dé revient à sa place
      setHint("swipe");
      set({ ...stRef.current, phase: "rest", x: home.x, y: home.y, s: 1 });
      return;
    }
    const travel = Math.max(140, Math.min(900, speed * 320)); // px
    const from = { x: stRef.current.x, y: stRef.current.y };
    const to = apart({
      x: bounce(from.x + (vx / speed) * travel / r.width),
      y: bounce(from.y + (vy / speed) * travel / r.height),
    }, avoid);
    sentAt.current = Date.now();
    onThrow(to); // dans mon repère (je suis en bas de mon écran)
    fly(from, to, null);
  }

  const resting = st.phase === "rest";
  return (
    <>
      <div className={"td-shadow" + (st.phase === "fly" ? " air" : "")}
        style={{ left: `${st.x * 100}%`, top: `${st.y * 100}%`, transform: `translate(-50%,-50%) translate(${(st.s - 1) * 30}px,${(st.s - 1) * 40}px) scale(${1 + (st.s - 1) * 0.6})` }} />
      <div className={"td" + (canThrow && resting ? " grab" : "") + (resting && !canThrow && !value ? " idle" : "")}
        style={{ left: `${st.x * 100}%`, top: `${st.y * 100}%`, transform: `translate(-50%,-50%) scale(${st.s})` }}
        onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
        <Cube rot={st.rot} />
      </div>
      {canThrow && resting && (
        <div className="td-hint" style={{ left: `${home.x * 100}%`, top: `${(home.y - 0.15) * 100}%` }}>
          {hint ? t("Glisse vers le haut d'un coup sec pour lancer 🎲") : t("👆 Attrape ton dé et lance-le vers le haut !")}
        </div>
      )}
      {!canThrow && resting && !value && name && (
        <div className={"td-wait " + side}>{t("{name} doit lancer…", { name })}</div>
      )}
    </>
  );
}

export function DiceGame({ room, mg, isLauncher, launcher, others, act, busy, waiting }) {
  const tableRef = useRef(null);
  const opp = mg.oppIdx != null ? room.players[mg.oppIdx] : null;
  const iAmOpp = !!opp && opp.id === MYID;

  /* Égalité : on montre le dernier lancer ~2,5 s, puis les dés reviennent. */
  const [round, setRound] = useState(mg.tie || 0);
  useEffect(() => {
    if ((mg.tie || 0) === round) return;
    const tm = setTimeout(() => setRound(mg.tie || 0), 2600);
    return () => clearTimeout(tm);
  }, [mg.tie]);
  const tieShow = (mg.tie || 0) !== round && mg.lastTie;
  /* Résultat affiché une fois les dés posés (pas pendant qu'ils roulent). */
  const [revealed, setRevealed] = useState(mg.phase === "result");
  useEffect(() => {
    if (mg.phase !== "result" || revealed) return;
    const tm = setTimeout(() => setRevealed(true), 1900);
    return () => clearTimeout(tm);
  }, [mg.phase]);

  if (mg.phase === "intro") {
    if (!isLauncher) return waiting;
    return (
      <>
        <p className="muted mb">{t("{name} défie :", { name: launcher.name })}</p>
        <div className="wrap">
          {others.map(({ p }) => (
            <button key={p.id} className="btn btn-blue btn-sm auto" disabled={busy} onClick={() => act({ type: "mgDicePick", oppId: p.id })}>{p.name}</button>
          ))}
        </div>
      </>
    );
  }

  const d1 = mg.d1 || (tieShow ? mg.lastTie.d : null);
  const d2 = mg.d2 || (tieShow ? mg.lastTie.d : null);
  const l1 = mg.l1 || (tieShow ? mg.lastTie.l1 : null);
  const l2 = mg.l2 || (tieShow ? mg.lastTie.l2 : null);
  const first = mg.first || (tieShow ? mg.lastTie.first : null);
  // Sur mon écran, MON joueur est en bas (spectateurs : le lanceur en bas).
  const launcherSide = iAmOpp ? "top" : "bottom";
  const oppSide = iAmOpp ? "bottom" : "top";
  const rolling = mg.phase === "roll" && !tieShow;
  // Repère de l'écran : un point d'atterrissage vu depuis le côté « top » est retourné.
  const inView = (l, side) => (l ? (side === "top" ? flip(l) : l) : null);
  const throwAs = (land) => act({ type: "mgDiceRoll", land });
  const bottomName = iAmOpp ? opp.name : launcher.name;
  const topName = iAmOpp ? launcher.name : opp && opp.name;

  const loser = mg.phase === "result" ? (mg.d1 < mg.d2 ? launcher : opp) : null;
  // Chaque égalité fait monter la mise de 1 gorgée (ex. 2 égalités puis 5-3 → 2 + 2 = 4).
  const ties = mg.tie || 0;
  const diff = mg.phase === "result" ? Math.abs(mg.d1 - mg.d2) : 0;
  const sips = diff + ties;

  return (
    <div className="center-col">
      <div className="dice-table" ref={tableRef}>
        <div className="dt-name top">{topName}</div>
        <div className="dt-line" />
        <div className="dt-name bottom">{bottomName}</div>
        <TableDie key={"a" + round} side={launcherSide} value={d1} land={l1} tableRef={tableRef}
          avoid={first === 2 ? inView(l2, oppSide) : null}
          name={launcher.name} canThrow={rolling && isLauncher && !mg.d1 && !busy} onThrow={throwAs} />
        {opp && (
          <TableDie key={"b" + round} side={oppSide} value={d2} land={l2} tableRef={tableRef}
            avoid={first === 1 ? inView(l1, launcherSide) : null}
            name={opp.name} canThrow={rolling && iAmOpp && !mg.d2 && !busy} onThrow={throwAs} />
        )}
      </div>
      {tieShow && <p className="b mb">{t("Égalité ({a} – {b}) ! La mise monte : +{n} 🎲 On relance…", { a: mg.lastTie.d, b: mg.lastTie.d, n: ties })}</p>}
      {rolling && ties > 0 && <p className="muted mb">{tn(ties, "Mise : +{n} gorgée d'égalité 🔥", "Mise : +{n} gorgées d'égalités 🔥")}</p>}
      {rolling && !isLauncher && !iAmOpp && <p className="muted">{t("En attente des lancers…")}</p>}
      {mg.phase === "result" && !revealed && <p className="muted">{t("Les dés roulent… 🎲")}</p>}
      {mg.phase === "result" && revealed && (
        <>
          <p className="b mb">{tn(sips, "{name} a le plus bas ({lo} contre {hi}) → boit {n} gorgée 🍻", "{name} a le plus bas ({lo} contre {hi}) → boit {n} gorgées 🍻", { name: loser.name, lo: Math.min(mg.d1, mg.d2), hi: Math.max(mg.d1, mg.d2) })}</p>
          {ties > 0 && <p className="muted mb">{tn(ties, "{diff} d'écart + {n} égalité = {total} 🍻", "{diff} d'écart + {n} égalités = {total} 🍻", { diff, total: sips })}</p>}
          {isLauncher ? (
            <MgCta><button className="btn btn-primary" disabled={busy} onClick={() => act({ type: "mgFinish", loserId: loser.id, sips })}>{t("Terminer le tour")}</button></MgCta>
          ) : waiting}
        </>
      )}
    </div>
  );
}
