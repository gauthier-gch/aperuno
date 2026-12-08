import React, { useEffect, useRef, useState } from "react";
import { MYID } from "../me.js";
import { createRoom, joinRoom } from "../net/useRoom.js";
import { useAccount, defaultIdentity, rememberName } from "../account.js";
import { Overlay } from "./common.jsx";
import { PhotoPicker, AccountBox } from "./Account.jsx";
import {
  availableGames, defaultPremium, PREMIUM_CARD_SCALES, PREMIUM_GAME_MAX,
  PREMIUM_MAX_MULT, PREMIUM_SIPS_MAX, MODE_INFO, premiumRecos,
} from "../game/constants.js";
import { buildDeck } from "../game/deck.js";
import { SEASONS } from "../game/seasons.js";
import { t, tr, errText } from "../i18n.js";
import { gameName } from "../i18n/labels.js";

/* Une réglette (slider) du mode premium. */
function Scale({ label, ic, value, min = 0, max, onChange, hint }) {
  return (
    <div className="pscale">
      <div className="pscale-head">
        <span className="pscale-lbl">{ic ? ic + " " : ""}{label}</span>
        <span className="pscale-val">{value}{hint || ""}</span>
      </div>
      <input type="range" min={min} max={max} step={1} value={value}
        onChange={(e) => onChange(Number(e.target.value))} />
    </div>
  );
}

/* Reco personnalisée sur la composition premium (dans la modale de confirmation). */
function PremiumReco({ cfg }) {
  const recos = premiumRecos(cfg);
  const total = buildDeck("premium", cfg).length;
  return (
    <div className="reco-box">
      <p className="reco-title">{t("💡 Notre reco sur ta composition")} <span className="dim">{t("({n} cartes)", { n: total })}</span></p>
      {recos.length ? (
        <ul className="reco-list">
          {recos.map((r, i) => <li key={i}>{tr(r)}</li>)}
        </ul>
      ) : (
        <p className="muted">{t("👌 Composition bien équilibrée — bonne partie !")}</p>
      )}
    </div>
  );
}

/* Panneau de composition du paquet (mode premium). */
function PremiumConfig({ cfg, setCfg }) {
  const setGame = (id, v) => setCfg({ ...cfg, games: { ...cfg.games, [id]: v } });
  const total = buildDeck("premium", cfg).length;
  return (
    <div className="panel premium-panel">
      <p className="muted mb-sm">{t("Compose ton paquet 💎")} <span className="dim">{t("(défaut : tous les mini-jeux)")}</span></p>
      {PREMIUM_CARD_SCALES.map((c) => (
        <Scale key={c.key} ic={c.ic} label={t(c.label)} value={cfg[c.key]}
          max={c.classic * PREMIUM_MAX_MULT}
          onChange={(v) => setCfg({ ...cfg, [c.key]: v })} />
      ))}
      <Scale ic="🥃" label={t("Gorgées perdant mini-jeu")} min={1} max={PREMIUM_SIPS_MAX}
        value={cfg.mgSips} onChange={(v) => setCfg({ ...cfg, mgSips: v })} />
      <p className="muted mt mb-sm">{t("Mini-jeux")} <span className="dim">{t("(0 à {max} · 🔥 = jeux Harr)", { max: PREMIUM_GAME_MAX })}</span></p>
      {availableGames().map((g) => (
        <Scale key={g.id} label={gameName(g) + (g.harrOnly ? " 🔥" : "") + (g.seasonal && SEASONS[g.seasonal] ? " " + SEASONS[g.seasonal].emoji : "")} value={cfg.games[g.id]}
          max={PREMIUM_GAME_MAX} onChange={(v) => setGame(g.id, v)} />
      ))}
      <p className="muted center mt">{t("Paquet :")} <b>{total}</b> {t("cartes")}</p>
    </div>
  );
}

/* Prénom + photo du joueur pour CETTE partie : pré-remplis avec le profil
   (compte) ou le dernier prénom saisi (invité), modifiables à chaque partie. */
function useIdentity() {
  const acc = useAccount();
  const def = defaultIdentity(acc);
  const [name, setNameRaw] = useState(def.name);
  const [photo, setPhotoRaw] = useState(def.photo);
  const edited = useRef(false);
  // Changement de compte (connexion depuis le formulaire…) → on reprend le profil.
  const who = acc.user ? acc.user.uid + (acc.user.guest ? ":guest" : "") : "";
  const lastWho = useRef(who);
  useEffect(() => {
    if (lastWho.current !== who) { lastWho.current = who; edited.current = false; }
    if (!edited.current) { setNameRaw(def.name); setPhotoRaw(def.photo); }
  }, [who, def.name, def.photo]);
  return {
    acc, name, photo,
    setName: (v) => { edited.current = true; setNameRaw(v); },
    setPhoto: (v) => { edited.current = true; setPhotoRaw(v); },
  };
}

function PhotoName({ id, flash, onProfile, onPrivacy }) {
  const { acc, name, setName, photo, setPhoto } = id;
  const guest = !acc.user || acc.user.guest;
  return (
    <>
      <AccountBox hint={{ name: name.trim(), photo }} flash={flash} onProfile={onProfile} onPrivacy={onPrivacy} />
      <div className="row" style={{ alignItems: "center" }}>
        <div style={{ flex: "0 0 auto" }}>
          <PhotoPicker photo={photo} name={name} onChange={setPhoto} />
        </div>
        <input className="input" placeholder={t("Ton prénom")} value={name} maxLength={14}
          onChange={(e) => setName(e.target.value)} />
      </div>
      <p className="muted dim" style={{ marginTop: 6 }}>
        {guest
          ? t("📷 Photo facultative — ton prénom suffit. En l'ajoutant, tu acceptes qu'elle soit visible par les joueurs de ton salon et stockée temporairement (supprimée sous ~12 h). Elle n'est jamais conservée sur ton profil invité.")
          : t("✏️ Prénom et photo modifiables pour cette partie seulement — ton profil par défaut se change dans « Mon profil ».")}
      </p>
    </>
  );
}

export function CreateForm({ back, onDone, flash, onProfile, onPrivacy }) {
  const id = useIdentity();
  const { name, photo } = id;
  const [mode, setMode] = useState("chill");
  const [premium, setPremium] = useState(defaultPremium);
  const [busy, setBusy] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const [premiumIntro, setPremiumIntro] = useState(false);
  /* En entrant dans l'onglet Premium, on présente le mode (1re modale). */
  function selectMode(m) {
    if (m === "premium" && mode !== "premium") setPremiumIntro(true);
    setMode(m);
  }
  function review() {
    if (!name.trim()) return flash(t("Indique ton prénom 🙂"));
    setConfirm(true);
  }
  async function go() {
    setBusy(true);
    rememberName(name.trim());
    try {
      const code = await createRoom(mode, { id: MYID, name: name.trim(), photo },
        mode === "premium" ? premium : undefined);
      onDone(code);
    } catch (e) { flash(errText(e)); setBusy(false); }
  }
  return (
    <div className="fade">
      <button className="btn btn-ghost btn-sm back" onClick={back}>{t("← Retour")}</button>
      <h2 className="h-title">{t("Créer une partie")}</h2>
      <p className="muted mt mb">{t("Mode")}</p>
      <div className="seg">
        <button className={"chill " + (mode === "chill" ? "on" : "")} onClick={() => selectMode("chill")}>😎 Chill</button>
        <button className={"bar " + (mode === "bar" ? "on" : "")} onClick={() => selectMode("bar")}>🍺 Bar</button>
        <button className={"harr " + (mode === "harr" ? "on" : "")} onClick={() => selectMode("harr")}>🔥 Harr</button>
        <button className={"premium " + (mode === "premium" ? "on" : "")} onClick={() => selectMode("premium")}>💎 Premium</button>
      </div>
      {mode === "premium" && <PremiumConfig cfg={premium} setCfg={setPremium} />}
      <p className="muted mt mb">{t("Ton profil")}</p>
      <PhotoName id={id} flash={flash} onProfile={onProfile} onPrivacy={onPrivacy} />
      <button className="btn btn-primary" style={{ marginTop: 22 }} disabled={busy} onClick={review}>
        {busy ? t("Création…") : t("Créer le salon 🎴")}
      </button>
      <p className="muted dim center" style={{ marginTop: 10 }}>{t("🔞 En continuant, tu confirmes avoir 18 ans et acceptes les CGU et la politique de confidentialité (accessibles sur l'accueil).")}</p>
      {/* 1re modale : présentation du mode Premium à l'entrée dans l'onglet. */}
      {premiumIntro && (
        <Overlay>
          <h3 className="apr-serif" style={{ marginTop: 0, fontSize: 24 }}>{MODE_INFO.premium.emoji} {t("Mode {name}", { name: MODE_INFO.premium.name })}</h3>
          <p className="muted">{t(MODE_INFO.premium.blurb)}</p>
          <p className="muted"><b className="w">{t("⚠️ Attention :")}</b> {t("il est vivement recommandé d'avoir masterisé le jeu avant de l'utiliser.")}</p>
          <button className="btn btn-primary" style={{ marginTop: 20, width: "100%" }} onClick={() => setPremiumIntro(false)}>{t("J'ai compris 💎")}</button>
        </Overlay>
      )}
      {/* 2de modale : au clic sur « Créer le salon », reco sur les volumes choisis (premium) ou rappel du mode. */}
      {confirm && (
        <Overlay>
          {mode === "premium" ? (
            <>
              <h3 className="apr-serif" style={{ marginTop: 0, fontSize: 24 }}>{MODE_INFO.premium.emoji} {t("Ta composition")}</h3>
              <PremiumReco cfg={premium} />
            </>
          ) : (
            <>
              <h3 className="apr-serif" style={{ marginTop: 0, fontSize: 24 }}>{MODE_INFO[mode].emoji} {t("Mode {name}", { name: MODE_INFO[mode].name })}</h3>
              <p className="muted">{t(MODE_INFO[mode].blurb)}</p>
            </>
          )}
          <div className="row" style={{ marginTop: 20 }}>
            <button className="btn btn-ghost" style={{ flex: 1 }} disabled={busy} onClick={() => setConfirm(false)}>{t("← Retour")}</button>
            <button className="btn btn-primary" style={{ flex: 1 }} disabled={busy} onClick={go}>{busy ? t("Création…") : t("Continuer")}</button>
          </div>
        </Overlay>
      )}
    </div>
  );
}

export function JoinForm({ back, onDone, flash, onProfile, onPrivacy }) {
  const id = useIdentity();
  const { name, photo } = id;
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  async function go() {
    if (!name.trim()) return flash(t("Indique ton prénom 🙂"));
    if (code.trim().length !== 4) return flash(t("Le code fait 4 lettres"));
    setBusy(true);
    rememberName(name.trim());
    const C = code.trim().toUpperCase();
    try {
      await joinRoom(C, { id: MYID, name: name.trim(), photo });
      onDone(C);
    } catch (e) { flash(errText(e)); setBusy(false); }
  }
  return (
    <div className="fade">
      <button className="btn btn-ghost btn-sm back" onClick={back}>{t("← Retour")}</button>
      <h2 className="h-title">{t("Rejoindre une partie")}</h2>
      <p className="muted mt mb">{t("Code du salon")}</p>
      <input className="input code-input" placeholder="ABCD" value={code} maxLength={4}
        onChange={(e) => setCode(e.target.value.toUpperCase().replace(/[^A-Z]/g, ""))} />
      <p className="muted mt mb">{t("Ton profil")}</p>
      <PhotoName id={id} flash={flash} onProfile={onProfile} onPrivacy={onPrivacy} />
      <button className="btn btn-blue" style={{ marginTop: 22 }} disabled={busy} onClick={go}>
        {busy ? t("Connexion…") : t("Rejoindre 🔗")}
      </button>
      <p className="muted dim center" style={{ marginTop: 10 }}>{t("🔞 En continuant, tu confirmes avoir 18 ans et acceptes les CGU et la politique de confidentialité (accessibles sur l'accueil).")}</p>
    </div>
  );
}
