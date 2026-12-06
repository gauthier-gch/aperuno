import React, { useState } from "react";
import { t, msg } from "../i18n.js";

export function TimerGame({ mg, g, isLauncher, act, busy, waiting }) {
  const [word, setWord] = useState("");
  if (!isLauncher) return waiting;
  if (g.id === "motinterdit") {
    return (
      <div>
        <input className="input mb" placeholder={t("Mot interdit")} value={word} onChange={(e) => setWord(e.target.value)} />
        <button className="btn btn-blue" disabled={busy || !word.trim()} onClick={() => act({ type: "mgStartTimer", label: msg("Mot interdit : {w}", { w: word.trim() }) })}>
          {t("Lancer le chrono 10 min ⏳")}
        </button>
      </div>
    );
  }
  return (
    <button className="btn btn-blue" disabled={busy} onClick={() => act({ type: "mgStartTimer", label: g.name })}>
      {t("Lancer le chrono 10 min ⏳")}
    </button>
  );
}
