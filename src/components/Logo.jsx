import React from "react";
import { isXmasTheme } from "../game/seasons.js";

const LOGO = `${import.meta.env.BASE_URL}logo_aperuno.png`;
export const XMAS = isXmasTheme();

/* Bonnet de Noël « néon », dans le style du logo (trait doré lumineux),
   accroché à la corne droite du verre (décembre). */
export const HAT_SVG = `<svg viewBox="0 0 60 50" aria-hidden="true">
  <defs><linearGradient id="hatg" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#b0163a" stop-opacity=".7"/><stop offset="1" stop-color="#ff5a78" stop-opacity=".45"/></linearGradient></defs>
  <path d="M9 36 C11 20 26 8 46 9 C52 10 55 14 54 19 C47 15 41 17 39 23 C38 28 39 32 41 36 Z" fill="url(#hatg)" stroke="#ffd36b" stroke-width="1.6" stroke-linejoin="round"/>
  <rect x="6" y="34" width="38" height="8" rx="4" fill="rgba(255,244,225,.22)" stroke="#fff3d6" stroke-width="1.5"/>
  <circle cx="54" cy="21" r="4" fill="rgba(255,244,225,.25)" stroke="#fff3d6" stroke-width="1.5"/>
</svg>`;
export function SantaHat({ className = "santa-hat" }) {
  return <span className={className} dangerouslySetInnerHTML={{ __html: HAT_SVG }} />;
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
const FLAKES = Array.from({ length: 11 }, (_, i) => ({
  left: (i * 61 + 7) % 100, delay: -((i * 2.3) % 12), dur: 11 + ((i * 37) % 8), size: 7 + ((i * 13) % 7),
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
