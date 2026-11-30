import React from "react";
import { isXmasTheme } from "../game/seasons.js";

const LOGO = `${import.meta.env.BASE_URL}logo_aperuno.png`;
export const XMAS = isXmasTheme();

/* Petit bonnet de Noël posé sur le coin du logo (décembre). */
export function SantaHat({ className = "santa-hat" }) {
  return (
    <svg className={className} viewBox="0 0 100 80" aria-hidden="true">
      <path d="M16 58 Q22 10 62 10 Q90 13 95 46 Q84 30 73 31 Q78 45 80 58 Z" fill="#e3262f" />
      <path d="M22 50 Q30 22 60 18" stroke="rgba(255,255,255,.25)" strokeWidth="4" fill="none" strokeLinecap="round" />
      <rect x="8" y="52" width="80" height="18" rx="9" fill="#fff" />
      <circle cx="94" cy="48" r="9" fill="#fff" />
    </svg>
  );
}

/* Logo de l'appli (+ bonnet en décembre). */
export function Logo({ className = "", size }) {
  const st = size ? { width: size, height: size } : undefined;
  return (
    <div className={"logo-wrap " + className} style={st}>
      <img className="apr-logo-img" src={LOGO} alt="apéruno" style={st} />
      {XMAS && <SantaHat />}
    </div>
  );
}

/* Neige qui tombe doucement (accueil, décembre). */
const FLAKES = Array.from({ length: 16 }, (_, i) => ({
  left: (i * 61) % 100, delay: -((i * 1.7) % 9), dur: 8 + ((i * 37) % 7), size: 10 + ((i * 13) % 10),
}));
export function Snow() {
  return (
    <div className="snow" aria-hidden="true">
      {FLAKES.map((f, i) => (
        <span key={i} style={{ left: `${f.left}%`, animationDelay: `${f.delay}s`, animationDuration: `${f.dur}s`, fontSize: f.size }}>❄</span>
      ))}
    </div>
  );
}
