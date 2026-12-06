import React, { useEffect, useState } from "react";
import { ROULETTE } from "../game/constants.js";
import { DesignateLoser, MgCta } from "../components/common.jsx";
import { t, msg, N_ } from "../i18n.js";

const N = ROULETTE.length;
const SEG = 360 / N;
// Libellés courts écrits sur la roue (clés FR, traduites au rendu).
const SHORT = [N_("8 gorgées"), N_("Offre un shot"), N_("+ alcool (toi)"), N_("Cul-sec 🥃"), N_("5 gorgées"), N_("Distrib. 5"), N_("+ alcool (choix)"), N_("Un sec 🥃")];

function polar(angleDeg, r) {
  const a = (angleDeg * Math.PI) / 180;
  return [50 + r * Math.sin(a), 50 - r * Math.cos(a)];
}
function slicePath(i) {
  const [x0, y0] = polar(i * SEG, 48);
  const [x1, y1] = polar((i + 1) * SEG, 48);
  return `M50,50 L${x0.toFixed(2)},${y0.toFixed(2)} A48,48 0 0 1 ${x1.toFixed(2)},${y1.toFixed(2)} Z`;
}

export function RouletteGame({ room, mg, isLauncher, launcher, act, busy, waiting }) {
  const [rot, setRot] = useState(0);
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    if (mg.segment == null || !mg.spinId) return;
    const center = mg.segment * SEG + SEG / 2;
    setRot(360 * 5 * mg.spinId + (360 - center));
    setRevealed(false);
    const tm = setTimeout(() => setRevealed(true), 4300);
    return () => clearTimeout(tm);
  }, [mg.spinId, mg.segment]);

  const seg = mg.segment != null ? ROULETTE[mg.segment] : null;

  return (
    <div className="center-col">
      <div className="wheel-wrap">
        <div className="wheel-pin">🔻</div>
        <svg className="wheel" viewBox="0 0 100 100" style={{ transform: `rotate(${rot}deg)` }}>
          {ROULETTE.map((s, i) => <path key={i} d={slicePath(i)} fill={s.color} stroke="rgba(0,0,0,.25)" strokeWidth="0.4" />)}
          {ROULETTE.map((s, i) => {
            const [tx, ty] = polar(i * SEG + SEG / 2, 30);
            return <text key={"t" + i} x={tx} y={ty} fontSize="3.4" fill="#1a1430" fontWeight="700"
              textAnchor="middle" dominantBaseline="middle"
              transform={`rotate(${i * SEG + SEG / 2} ${tx} ${ty})`}>{t(SHORT[i])}</text>;
          })}
        </svg>
        <div className="wheel-cap" />
      </div>

      {mg.phase !== "result" && (
        isLauncher
          ? <MgCta><button className="btn btn-primary" disabled={busy} onClick={() => act({ type: "mgRouletteSpin" })}>{t("Lancer la roue 🎡")}</button></MgCta>
          : waiting
      )}

      {mg.phase === "result" && !revealed && <p className="b">{t("La roue tourne… 🎡")}</p>}

      {mg.phase === "result" && revealed && (
        <>
          {isLauncher
            ? <p className="b mb">🎯 {t(seg.label)}</p>
            : <p className="b mb">{t("🎯 {name} {action}", { name: launcher.name, action: { t: seg.needsTarget ? seg.them : seg.self } })}</p>}
          {isLauncher && seg.detail && <p className="muted mb">{t(seg.detail)}</p>}
          {!isLauncher ? waiting : seg.needsTarget ? (
            <DesignateLoser players={room.players} label={t("Pour qui ?")}
              onPick={(id) => {
                const target = room.players.find((p) => p.id === id);
                act({ type: "mgFinish", targetId: id, text: seg.offer
                  ? msg("🎡 {name} {action} {target} 🥃", { name: launcher.name, action: { t: seg.offer }, target: target.name })
                  : msg("🎡 {name} {action}", { name: target.name, action: { t: seg.give } }) });
              }} />
          ) : (
            <MgCta><button className="btn btn-primary" disabled={busy}
              onClick={() => act({ type: "mgFinish", text: msg("🎡 {name} {action}", { name: launcher.name, action: { t: seg.self } }) })}>{t("Terminer le tour")}</button></MgCta>
          )}
        </>
      )}
    </div>
  );
}
