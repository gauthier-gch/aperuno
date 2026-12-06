import React, { useCallback, useEffect, useRef, useState } from "react";
import { MgCta } from "../components/common.jsx";
import { MYID } from "../me.js";
import { t } from "../i18n.js";
import { B, withBold } from "./hooks.js";
import { placesOf, project, FRANCE_PATH, CORSICA_PATH, RIVER_PATHS } from "../game/cities.js";

const ZMAX = 5;

/* Traits divisés par le zoom : même épaisseur à l'écran quel que soit le zoom. */
function FranceMap({ z = 1 }) {
  return (
    <svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid meet">
      <path d={FRANCE_PATH} fill="rgba(255,255,255,.08)" stroke="rgba(255,255,255,.45)" strokeWidth={0.6 / z} strokeLinejoin="round" />
      <path d={CORSICA_PATH} fill="rgba(255,255,255,.08)" stroke="rgba(255,255,255,.45)" strokeWidth={0.6 / z} strokeLinejoin="round" />
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        {RIVER_PATHS.map((r) => (
          <path key={r.name} d={r.d} stroke={r.major ? "rgba(110,185,255,.8)" : "rgba(110,185,255,.55)"} strokeWidth={(r.major ? 0.45 : 0.28) / z}>
            <title>{r.name}</title>
          </path>
        ))}
      </g>
    </svg>
  );
}

/* Zoom (pincer / ＋ －) + déplacement de la carte, utilisé pendant le
   placement ET sur les résultats. Le déplacement est borné pour que la carte
   ne sorte jamais du cadre ; le pincement zoome autour des doigts.
   Le cadre est suivi par une ref « callback » : au passage placement →
   résultats, React recrée le cadre ; les écouteurs tactiles doivent alors
   être rebranchés sur le nouveau (sinon le pincement ne marche plus). */
function useMapZoom(viewRef, active, busyRef) {
  const [view, setViewState] = useState({ z: 1, x: 0, y: 0 });
  const [el, setEl] = useState(null);
  const bindView = useCallback((node) => { viewRef.current = node; setEl(node); }, []);
  const ref = useRef(view);
  const mouse = useRef(null);

  function setView(z, x, y) {
    const el = viewRef.current;
    const mx = el ? ((z - 1) * el.clientWidth) / 2 : 0;
    const my = el ? ((z - 1) * el.clientHeight) / 2 : 0;
    const v = { z, x: Math.max(-mx, Math.min(mx, x)), y: Math.max(-my, Math.min(my, y)) };
    ref.current = v; setViewState(v);
  }
  /* Zoom vers z en gardant fixe le point f (coordonnées relatives au centre). */
  function zoomAt(z, f = { x: 0, y: 0 }, from = ref.current) {
    z = Math.max(1, Math.min(ZMAX, z));
    const ux = (f.x - from.x) / from.z, uy = (f.y - from.y) / from.z;
    setView(z, f.x - z * ux, f.y - z * uy);
  }

  /* Gestes tactiles en écouteurs NATIFS non passifs (les handlers React sont
     passifs : leur preventDefault serait ignoré et la page défilerait) :
     - deux doigts : pincer pour zoomer (et déplacer) ;
     - carte zoomée : un doigt déplace la carte, sauf s'il part du 📍 ;
     - carte non zoomée : un doigt fait défiler la page (touch-action:pan-y). */
  useEffect(() => {
    if (!el || !active) return;
    let g = null;
    const rel = (cx, cy) => { const r = el.getBoundingClientRect(); return { x: cx - r.left - r.width / 2, y: cy - r.top - r.height / 2 }; };
    const mid = (t) => rel((t[0].clientX + t[1].clientX) / 2, (t[0].clientY + t[1].clientY) / 2);
    const dist = (t) => Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY) || 1;
    const onePan = (t) => ({ x: t.clientX, y: t.clientY, v: ref.current });
    const start = (e) => {
      const t = e.touches;
      if (t.length >= 2) {
        g = { pinch: dist(t), m: mid(t), v: ref.current };
        e.preventDefault();
      } else if (ref.current.z > 1 && !(busyRef && busyRef.current) && !(e.target.closest && e.target.closest(".pin-hit, .map-zoom-ctrl"))) {
        g = onePan(t[0]);
      } else g = null;
    };
    const move = (e) => {
      if (!g) return;
      e.preventDefault();
      const t = e.touches;
      if (g.pinch) {
        if (t.length < 2) return;
        const z = Math.max(1, Math.min(ZMAX, (g.v.z * dist(t)) / g.pinch));
        const m = mid(t);
        const ux = (g.m.x - g.v.x) / g.v.z, uy = (g.m.y - g.v.y) / g.v.z;
        setView(z, m.x - z * ux, m.y - z * uy);
      } else {
        setView(ref.current.z, g.v.x + t[0].clientX - g.x, g.v.y + t[0].clientY - g.y);
      }
    };
    const end = (e) => {
      if (!g) return;
      if (e.touches.length === 0) g = null;
      else if (g.pinch && e.touches.length === 1 && ref.current.z > 1) g = onePan(e.touches[0]);
      else if (g.pinch) g = null;
    };
    el.addEventListener("touchstart", start, { passive: false });
    el.addEventListener("touchmove", move, { passive: false });
    el.addEventListener("touchend", end);
    el.addEventListener("touchcancel", end);
    return () => {
      el.removeEventListener("touchstart", start);
      el.removeEventListener("touchmove", move);
      el.removeEventListener("touchend", end);
      el.removeEventListener("touchcancel", end);
    };
  }, [el, active]);

  // Souris (ordinateur) : glisser pour déplacer la carte zoomée (hors 📍).
  const mouseHandlers = {
    onPointerDown: (e) => {
      if (e.pointerType !== "mouse" || (busyRef && busyRef.current) || (e.target.closest && e.target.closest(".pin-hit, .map-zoom-ctrl"))) return;
      mouse.current = { x: e.clientX, y: e.clientY, v: ref.current };
    },
    onPointerMove: (e) => {
      const g = mouse.current;
      if (!g || ref.current.z <= 1) return;
      setView(ref.current.z, g.v.x + e.clientX - g.x, g.v.y + e.clientY - g.y);
    },
    onPointerUp: () => { mouse.current = null; },
    onPointerLeave: () => { mouse.current = null; },
  };
  const controls = (
    <div className="map-zoom-ctrl">
      <button type="button" onClick={() => zoomAt(+(view.z + 0.75).toFixed(2))}>＋</button>
      <button type="button" onClick={() => setView(1, 0, 0)}>⟲</button>
      <button type="button" onClick={() => zoomAt(+(view.z - 0.75).toFixed(2))}>－</button>
    </div>
  );
  const reset = () => setView(1, 0, 0);
  return { view, mouseHandlers, controls, bindView, reset };
}

/* Les marqueurs gardent leur taille à l'écran quel que soit le zoom. */
const unzoom = (z, base) => ({ transform: `${base} scale(${1 / z})` });

export function CityGame({ room, mg, isLauncher, act, busy, waiting }) {
  const stageRef = useRef(null);
  const viewRef = useRef(null);
  const [mark, setMark] = useState(null);
  const placing = useRef(false);
  const downPt = useRef(null);
  const tapCandidate = useRef(false);
  const pointers = useRef(0);
  const before = useRef(null);
  const city = placesOf(mg.places)[mg.cityIdx]; // ville ou station balnéaire (Place la plage)
  const submitted = mg.marks && mg.marks[MYID] != null;
  const { view, mouseHandlers, controls, bindView, reset } = useMapZoom(viewRef, true, placing);
  // Arrivée sur les résultats : carte entière, pour voir tous les marqueurs.
  useEffect(() => { if (mg.phase === "result") reset(); }, [mg.phase]);
  const z = view.z;
  const zoomStyle = { transform: `translate(${view.x}px,${view.y}px) scale(${z})` };

  /* Placement en Pointer Events (unifie souris/tactile). On évite ainsi le
     `click` fantôme émis après un appui long, qui repositionnait le marqueur.
     - sans pin : le doigt pose le 📍 tout de suite et le fait glisser ;
     - glisser en partant du 📍 (zone .pin-hit) le déplace ;
     - glisser ailleurs : défile la page (ou déplace la carte zoomée) ;
     - un simple tap ailleurs (sans glisser) replace le pin ;
     - deux doigts = zoom uniquement : le pin revient où il était. */
  function place(e) {
    const r = stageRef.current.getBoundingClientRect();
    setMark({
      x: Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)),
      y: Math.max(0, Math.min(1, (e.clientY - r.top) / r.height)),
    });
  }
  function pickDown(e) {
    pointers.current += 1;
    if (submitted || mg.phase === "result") return;
    if (pointers.current > 1) {
      // 2e doigt : c'est un pincement → on annule ce que le 1er doigt a fait au pin
      if (placing.current || tapCandidate.current) setMark(before.current);
      tapCandidate.current = false; placing.current = false; downPt.current = null;
      return;
    }
    before.current = mark;
    downPt.current = { x: e.clientX, y: e.clientY };
    const onPin = e.target.closest && e.target.closest(".pin-hit");
    if (mark && !onPin) { tapCandidate.current = true; return; }
    placing.current = true;
    stageRef.current.setPointerCapture?.(e.pointerId);
    if (!mark) place(e);
  }
  function pickMove(e) {
    if (!downPt.current) return;
    // Seuil anti-tremblement : un appui long immobile ne déplace pas le pin,
    // seul un vrai glissement volontaire le repositionne.
    const d = Math.hypot(e.clientX - downPt.current.x, e.clientY - downPt.current.y);
    if (tapCandidate.current) { if (d >= 8) tapCandidate.current = false; return; }
    if (!placing.current || d < 6) return;
    place(e);
  }
  function pickUp(e) {
    pointers.current = Math.max(0, pointers.current - 1);
    if (tapCandidate.current) place(e);
    tapCandidate.current = false; placing.current = false; downPt.current = null;
  }
  function pickCancel() {
    pointers.current = Math.max(0, pointers.current - 1);
    tapCandidate.current = false; placing.current = false; downPt.current = null;
  }

  const viewport = (children, stageProps = {}) => (
    <div className="map-viewport map-square" ref={bindView} style={{ touchAction: z > 1 ? "none" : "pan-y" }} {...mouseHandlers}>
      <div className="map-zoom" style={zoomStyle}>
        <div className="map-stage" ref={stageRef} {...stageProps}>
          <FranceMap z={z} />
          {children}
        </div>
      </div>
      {controls}
    </div>
  );

  /* --------- résultats : zoom + liste triée --------- */
  if (mg.phase === "result") {
    const real = project(city);
    const ranked = [...room.players]
      .filter((p) => mg.marks[p.id])
      .sort((a, b) => (mg.marks[a.id].km ?? 1e9) - (mg.marks[b.id].km ?? 1e9));
    const mk = unzoom(z, "translate(-50%,-100%)");

    return (
      <div className="center-col">
        <p className="muted mb">{t("📍 {city} était ici :", { city: city.name })}</p>
        {mg.partial && <p className="dim mb">{t("Arrêt anticipé : seuls {done}/{total} joueurs ont placé leur marqueur.", { done: ranked.length, total: room.players.length })}</p>}
        {viewport(<>
          <div className="marker" style={{ left: `${real.x * 100}%`, top: `${real.y * 100}%`, ...mk }}>📍<small>{city.name}</small></div>
          {ranked.map((p) => {
            const m = mg.marks[p.id];
            return <div key={p.id} className="marker" style={{ left: `${m.x * 100}%`, top: `${m.y * 100}%`, opacity: p.id === mg.loserId ? 1 : 0.8, ...mk }}>
              {p.id === mg.loserId ? "❌" : "•"}<small>{p.name}</small></div>;
          })}
        </>)}
        <p className="dim mb">{t("Pince à deux doigts pour zoomer, puis glisse pour déplacer la carte.")}</p>
        <div className="pb-table" style={{ width: "100%" }}>
          {ranked.map((p, i) => (
            <div className="pb-row space" key={p.id}>
              <b>{i === 0 ? "🏆 " : p.id === mg.loserId ? "❌ " : `${i + 1}. `}{p.name}</b>
              <span className="muted">{mg.marks[p.id].km} km</span>
            </div>
          ))}
        </div>
        {isLauncher
          ? <MgCta><button className="btn btn-primary" disabled={busy} onClick={() => act({ type: "mgFinish", loserId: mg.loserId })}>{t("Terminer le tour")}</button></MgCta>
          : waiting}
      </div>
    );
  }

  /* --------- placement --------- */
  const shown = submitted ? mg.marks[MYID] : mark;
  return (
    <div className="center-col">
      <p className="muted mb">{withBold(t("Place {city} sur la carte :", { city: B("city") }), { city: city.name })}</p>
      {viewport(<>
        {shown && (
          <div className="marker" style={{ left: `${shown.x * 100}%`, top: `${shown.y * 100}%`, ...unzoom(z, "translate(-50%,-100%)") }}>📍</div>
        )}
        {mark && !submitted && <div className="pin-hit" style={{ left: `${mark.x * 100}%`, top: `${mark.y * 100}%`, ...unzoom(z, "translate(-50%,-70%)") }} />}
      </>, { style: { touchAction: mark || submitted ? "pan-y" : "none" }, onPointerDown: pickDown, onPointerMove: pickMove, onPointerUp: pickUp, onPointerCancel: pickCancel })}
      <p className="dim mb">
        {submitted ? t("Pince pour zoomer sur la carte.")
          : mark ? t("Glisse le 📍 pour l'ajuster, ou touche ailleurs pour le replacer. Pince à deux doigts pour zoomer.")
          : t("Pose ton 📍 du doigt — pince à deux doigts pour zoomer.")}
      </p>
      {submitted
        ? <p className="muted">{t("✅ Marqueur posé. En attente des autres… ({done}/{total})", { done: Object.keys(mg.marks).length, total: room.players.length })}</p>
        : <button className="btn btn-blue" disabled={busy || !mark} onClick={() => act({ type: "mgCityMark", x: mark.x, y: mark.y })}>{t("Valider ma position")}</button>}
    </div>
  );
}
