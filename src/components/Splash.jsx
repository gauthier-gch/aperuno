import React, { useEffect, useRef, useState } from "react";
import { Logo, XMAS } from "./Logo.jsx";

/* Écran de chargement à l'ouverture : logo qui tremble légèrement + jauge qui
   se remplit (🍺, ou ❄️ en décembre). Il prend le relais de l'écran de
   démarrage HTML (index.html) en reprenant sa progression, et se retire quand
   l'appli est prête (splashReady) — au plus tard après MAX_MS. */
const MIN_MS = 900, MAX_MS = 7000;
let readyFlag = false;
const listeners = new Set();
export function splashReady() {
  if (readyFlag) return;
  readyFlag = true;
  listeners.forEach((f) => f());
}

export function Splash({ start = 0 }) {
  const [pct, setPct] = useState(start);
  const [out, setOut] = useState(false);
  const [gone, setGone] = useState(false);
  const pctRef = useRef(start);

  useEffect(() => {
    const t0 = performance.now();
    let ready = readyFlag, raf = 0, doneAt = 0;
    const onReady = () => { ready = true; };
    listeners.add(onReady);
    const step = (now) => {
      const el = now - t0;
      let p = pctRef.current;
      if ((ready && el >= MIN_MS) || el >= MAX_MS) {
        p = Math.min(100, p + 4); // on finit vite la jauge
      } else {
        p = p + (90 - p) * 0.035; // approche 90 % sans l'atteindre
      }
      pctRef.current = p; setPct(p);
      if (p >= 100) {
        if (!doneAt) doneAt = now;
        if (now - doneAt > 180) { setOut(true); setTimeout(() => setGone(true), 420); return; }
      }
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => { cancelAnimationFrame(raf); listeners.delete(onReady); };
  }, []);

  if (gone) return null;
  return (
    <div className={"splash" + (out ? " out" : "") + (XMAS ? " xmas" : "")} aria-label="Chargement d'apéruno" role="progressbar" aria-valuenow={Math.round(pct)}>
      <Logo className="splash-logo" size={112} />
      <div className="splash-title">apéruno</div>
      <div className="splash-gauge">
        <div className="splash-fill" style={{ width: `${pct}%` }} />
        <span className="splash-ico" style={{ left: `${pct}%` }}>{XMAS ? "❄️" : "🍺"}</span>
      </div>
      <p className="splash-txt">{XMAS ? "On décore le sapin…" : "On remplit les verres…"}</p>
    </div>
  );
}
